'use client';

import {
  CheckCircle2,
  ExternalLink,
  GitPullRequest,
  Lock,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface DraftRecord {
  id: string;
  kind: 'component' | 'template';
  name: string;
  slug: string;
  category: string;
  branch: string;
  previewUrl: string;
  craftScore: number | null;
  craftEvaluator: 'gemini-vision' | 'skipped-no-api-key';
  generator: 'gemini' | 'local-procedural';
  verified: boolean;
  status: 'draft' | 'pr-opened' | 'local-manifest';
  prUrl?: string;
  prNumber?: number;
  screenshots: string[];
  metrics: Record<string, string | number | boolean>;
  license?: string;
  downloadUrl?: string;
  createdAt: string;
  summary: string;
  isDraftPr?: boolean;
  source: 'local-manifest' | 'github-pr';
  nodeId?: string;
}

interface GithubPrItem {
  number: number;
  node_id: string;
  title: string;
  body: string | null;
  draft: boolean;
  html_url: string;
  created_at: string;
  head: { ref: string };
}

function parseScoreFromBody(body: string | null): number | null {
  if (!body) return null;
  const match = body.match(/(\d{1,2})\s*\/\s*10/);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) && n >= 1 && n <= 10 ? n : null;
}

function parsePreviewFromBody(body: string | null, branch: string): string {
  const m = body?.match(/`(\/(?:docs|preview\/templates)\/[^`]+)`/);
  if (m) return m[1];
  if (branch.startsWith('bot/template-')) {
    return `/preview/templates/${branch.replace('bot/template-', '')}`;
  }
  return `/docs`;
}

export function AdminReviewClient({
  enabled,
  defaultRepo,
}: {
  enabled: boolean;
  defaultRepo: string;
}) {
  const [drafts, setDrafts] = useState<DraftRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [repo, setRepo] = useState(defaultRepo);
  // Session-only token in React memory; never written to localStorage or bundled
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [mergingId, setMergingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDrafts = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    const merged: DraftRecord[] = [];
    const seenBranches = new Set<string>();

    // 1. Load local bot-drafts.json manifest (always works offline/locally)
    try {
      const localRes = await fetch('/bot-drafts.json', { cache: 'no-store' });
      if (localRes.ok) {
        const data = (await localRes.json()) as { drafts?: Omit<DraftRecord, 'source'>[] };
        for (const item of data.drafts || []) {
          merged.push({ ...item, source: 'local-manifest' });
          seenBranches.add(item.branch);
        }
      }
    } catch {
      // no local manifest yet
    }

    // 2. Load open bot/* PRs from GitHub REST API
    if (repo && /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(repo.trim())) {
      try {
        const headers: Record<string, string> = {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        };
        if (token.trim()) headers.Authorization = `Bearer ${token.trim()}`;

        const prRes = await fetch(
          `https://api.github.com/repos/${repo.trim()}/pulls?state=open&per_page=50`,
          { headers }
        );
        if (prRes.ok) {
          const prs = (await prRes.json()) as GithubPrItem[];
          for (const pr of prs) {
            if (!pr.head.ref.startsWith('bot/')) continue;
            const existing = merged.find((d) => d.branch === pr.head.ref);
            const score = parseScoreFromBody(pr.body);
            if (existing) {
              existing.prUrl = pr.html_url;
              existing.prNumber = pr.number;
              existing.isDraftPr = pr.draft;
              existing.nodeId = pr.node_id;
              if (existing.craftScore === null && score !== null) {
                existing.craftScore = score;
                existing.craftEvaluator = 'gemini-vision';
              }
            } else if (!seenBranches.has(pr.head.ref)) {
              const isTemplate = pr.head.ref.startsWith('bot/template-');
              merged.push({
                id: `pr-${pr.number}`,
                kind: isTemplate ? 'template' : 'component',
                name: pr.title,
                slug: pr.head.ref.replace(/^bot\/(component|template)-/, ''),
                category: isTemplate ? 'Template' : 'Component',
                branch: pr.head.ref,
                previewUrl: parsePreviewFromBody(pr.body, pr.head.ref),
                craftScore: score,
                craftEvaluator: score !== null ? 'gemini-vision' : 'skipped-no-api-key',
                generator: 'gemini',
                verified: true,
                status: 'pr-opened',
                prUrl: pr.html_url,
                prNumber: pr.number,
                isDraftPr: pr.draft,
                nodeId: pr.node_id,
                screenshots: [],
                metrics: {},
                createdAt: pr.created_at,
                summary: `Open GitHub ${pr.draft ? 'Draft ' : ''}PR #${pr.number} on ${pr.head.ref}`,
                source: 'github-pr',
              });
            }
          }
        }
      } catch (err) {
        setError(`Could not reach GitHub API: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    setDrafts(merged);
    setSelectedId((prev) => prev || merged[0]?.id || null);
    setLoading(false);
  }, [enabled, repo, token]);

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setTimeout(() => {
      void loadDrafts();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [enabled, loadDrafts]);

  const handleApproveAndMerge = async (item: DraftRecord) => {
    if (!item.prNumber) {
      setNotice('This draft is only in your local manifest. Push its branch & open a PR with GITHUB_TOKEN first.');
      return;
    }
    if (!token.trim()) {
      setError('Enter a session-only GitHub token with repo write scope to mark ready and merge this PR.');
      return;
    }

    setMergingId(item.id);
    setError(null);
    setNotice(null);

    try {
      const headers = {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token.trim()}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      };

      // Convert Draft PR to Ready for Review if needed
      if (item.isDraftPr && item.nodeId) {
        const readyRes = await fetch('https://api.github.com/graphql', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            query: `mutation($id: ID!) { markPullRequestReadyForReview(input: { pullRequestId: $id }) { pullRequest { id } } }`,
            variables: { id: item.nodeId },
          }),
        });
        if (!readyRes.ok) {
          throw new Error(`Failed to mark draft PR ready (${readyRes.status}).`);
        }
      }

      // Squash merge PR into main (triggers Cloudflare Pages auto-deploy)
      const mergeRes = await fetch(
        `https://api.github.com/repos/${repo.trim()}/pulls/${item.prNumber}/merge`,
        {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            merge_method: 'squash',
            commit_title: `merge: ${item.name} (#${item.prNumber})`,
          }),
        }
      );

      if (!mergeRes.ok) {
        const txt = await mergeRes.text();
        throw new Error(`Merge failed (${mergeRes.status}): ${txt.slice(0, 200)}`);
      }

      setNotice(`Merged PR #${item.prNumber}! Cloudflare Pages will auto-deploy main.`);
      await loadDrafts();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setMergingId(null);
    }
  };

  if (!enabled) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
        <div className="pk-glass flex flex-col items-center gap-4 rounded-3xl p-10">
          <Lock className="h-8 w-8 text-[#a78bfa]" />
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
            Private Review Queue Disabled
          </h1>
          <p className="text-sm leading-relaxed text-[#a19cb8]">
            This route is gated in public production builds. Run locally with <code className="font-mono text-[#c4b5fd]">npm run dev</code> or deploy behind Cloudflare Zero Trust with <code className="font-mono text-[#c4b5fd]">NEXT_PUBLIC_ENABLE_ADMIN=true</code>.
          </p>
        </div>
      </div>
    );
  }

  const selected = drafts.find((d) => d.id === selectedId) ?? drafts[0] ?? null;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 pb-24 pt-28 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white">
            Bot Draft Review Queue
          </h1>
          <p className="text-sm text-[#a19cb8]">
            Inspect pending <code className="font-mono text-[#c4b5fd]">bot/*</code> drafts, Playwright motion/overflow captures, craft scores, and merge directly to main.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            aria-label="GitHub repository"
            value={repo}
            onChange={(e) => setRepo(e.target.value)}
            placeholder="owner/repo"
            className="w-44 rounded-xl border border-white/12 bg-[#0b0716] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#8b5cf6]"
          />
          <input
            type="password"
            aria-label="Session GitHub token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Session token (optional)"
            className="w-48 rounded-xl border border-white/12 bg-[#0b0716] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#8b5cf6]"
          />
          <button
            type="button"
            onClick={() => void loadDrafts()}
            disabled={loading}
            className="pk-btn-ghost !px-3.5 !py-2 !text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </header>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {drafts.length === 0 ? (
        <div className="pk-glass rounded-3xl p-12 text-center">
          <Sparkles className="mx-auto mb-3 h-7 w-7 text-[#a78bfa]" />
          <h2 className="text-lg font-semibold text-white">No pending drafts found</h2>
          <p className="mt-2 text-sm text-[#a19cb8]">
            Run <code className="font-mono text-[#c4b5fd]">npm run bot:component</code> or <code className="font-mono text-[#c4b5fd]">npm run bot:site</code> to generate your first review-ready draft.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
          {/* Left queue */}
          <aside className="space-y-2.5">
            {drafts.map((item) => {
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-[#8b5cf6] bg-[#8b5cf6]/16'
                      : 'border-white/10 bg-[#0d0919]/80 hover:border-white/22'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-white">{item.name}</span>
                    <span className="shrink-0 rounded-full border border-white/12 bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#c4b5fd]">
                      {item.craftScore !== null ? `${item.craftScore}/10` : 'unscored'}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#a19cb8]">
                    <span>{item.kind}</span>
                    <span>·</span>
                    <span>{item.generator}</span>
                    <span>·</span>
                    <span>{item.verified ? 'verified' : 'needs-fix'}</span>
                  </div>
                  <div className="mt-2 truncate font-mono text-[10px] text-[#8d86aa]">{item.branch}</div>
                </button>
              );
            })}
          </aside>

          {/* Right inspector */}
          {selected && (
            <section className="pk-glass space-y-5 rounded-3xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#a78bfa]">
                    <span>{selected.kind}</span>
                    <span>·</span>
                    <span>{selected.branch}</span>
                    {selected.license && (
                      <>
                        <span>·</span>
                        <span className="text-emerald-300">{selected.license}</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                    {selected.name}
                  </h2>
                  <p className="max-w-2xl text-sm text-[#a19cb8]">{selected.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={selected.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pk-btn-ghost !px-3.5 !py-2 !text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Open Preview
                  </a>
                  {selected.prUrl && (
                    <a
                      href={selected.prUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pk-btn-ghost !px-3.5 !py-2 !text-xs"
                    >
                      <GitPullRequest className="h-3.5 w-3.5" /> PR #{selected.prNumber}
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={mergingId === selected.id}
                    onClick={() => void handleApproveAndMerge(selected)}
                    className="pk-btn-accent !px-4 !py-2 !text-xs disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {mergingId === selected.id ? 'Merging...' : 'Approve & Merge'}
                  </button>
                </div>
              </div>

              {/* Metrics strip */}
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-[#080412] p-3.5">
                  <div className="text-[11px] text-[#8d86aa]">Craft Score</div>
                  <div className="mt-1 font-mono text-lg font-semibold text-white">
                    {selected.craftScore !== null ? `${selected.craftScore} / 10` : 'N/A'}
                  </div>
                </div>
                {Object.entries(selected.metrics).slice(0, 3).map(([k, v]) => (
                  <div key={k} className="rounded-2xl border border-white/10 bg-[#080412] p-3.5">
                    <div className="truncate text-[11px] text-[#8d86aa]">{k}</div>
                    <div className="mt-1 font-mono text-sm font-semibold text-white">{String(v)}</div>
                  </div>
                ))}
              </div>

              {/* Side-by-side Live Preview + Playwright Screenshots */}
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-2">
                  <div className="font-mono text-xs text-[#a19cb8]">Live Preview ({selected.previewUrl})</div>
                  <iframe
                    title={`${selected.name} live preview`}
                    src={selected.previewUrl}
                    className="h-[420px] w-full rounded-2xl border border-white/12 bg-[#060010]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-xs text-[#a19cb8]">Playwright Verification Captures</div>
                  {selected.screenshots.length > 0 ? (
                    <div className="grid max-h-[420px] gap-3 overflow-y-auto pr-1">
                      {selected.screenshots.map((src) => (
                        <figure key={src} className="overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
                          <img src={src} alt={`${selected.name} capture ${src}`} className="w-full object-cover" />
                          <figcaption className="border-t border-white/10 px-3 py-1.5 font-mono text-[10px] text-[#8d86aa]">
                            {src}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <div className="flex h-[420px] items-center justify-center rounded-2xl border border-white/10 bg-[#080412] text-xs text-[#8d86aa]">
                      No local screenshot captures attached to this PR.
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
