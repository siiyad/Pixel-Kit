'use client';

import {
  ArrowLeft,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  FolderGit2,
  GitBranch,
  Monitor,
  ScanEye,
  Search,
  Smartphone,
  Star,
  Tablet,
  Terminal,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GENERATED_REGISTRY_ORDER } from '@/generated/registry-index';
import type { TemplateSpec } from '@/lib/catalog';
import { CopyButton } from './CopyButton';
import { usePrefs, type PackageManager } from './PreferencesProvider';
import { useFavoriteWebsites } from './useFavorites';

type Viewport = 'desktop' | 'tablet' | 'mobile';
type ActiveTab = 'preview' | 'code' | 'git';
type ShellKind = 'bash' | 'powershell';

function cliPrefix(pm: PackageManager): string {
  if (pm === 'pnpm') return 'pnpm dlx';
  if (pm === 'yarn') return 'yarn dlx';
  if (pm === 'bun') return 'bunx --bun';
  return 'npx';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function TemplateDetailClient({ template }: { template: TemplateSpec }) {
  const { pm, setPm } = usePrefs();
  const { has, toggle } = useFavoriteWebsites();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [tab, setTab] = useState<ActiveTab>('preview');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [xray, setXray] = useState(false);
  const [shell, setShell] = useState<ShellKind>('bash');
  const [selectedId, setSelectedId] = useState(template.sections[1]?.id ?? template.sections[0].id);

  const [filesMap, setFilesMap] = useState<Record<string, string> | null>(null);
  const [filesError, setFilesError] = useState(false);
  const [activeFile, setActiveFile] = useState('src/app/page.tsx');
  const [fileFilter, setFileFilter] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/websites/${template.slug}/files.json`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('missing'))))
      .then((data: Record<string, string>) => {
        if (!active) return;
        setFilesMap(data);
        const paths = Object.keys(data).sort();
        if (!data['src/app/page.tsx'] && paths.length > 0) {
          setActiveFile(paths[0]);
        }
      })
      .catch(() => {
        if (active) setFilesError(true);
      });
    return () => {
      active = false;
    };
  }, [template.slug]);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data && typeof e.data === 'object' && e.data.type === 'pk-xray-select') {
        setSelectedId(String(e.data.sectionId));
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const selectedSection = useMemo(
    () => template.sections.find((s) => s.id === selectedId) ?? template.sections[0],
    [template.sections, selectedId]
  );

  const sectionCode = useMemo(() => {
    if (selectedSection.file && filesMap?.[selectedSection.file]) return filesMap[selectedSection.file];
    if (selectedSection.code) return selectedSection.code;
    return `// Loading source for ${selectedSection.file || selectedSection.label}...`;
  }, [filesMap, selectedSection]);

  const filePaths = useMemo(() => {
    if (!filesMap) return [];
    const q = fileFilter.trim().toLowerCase();
    return Object.keys(filesMap).sort().filter((p) => !q || p.toLowerCase().includes(q));
  }, [filesMap, fileFilter]);

  const activeFileContent = filesMap?.[activeFile] ?? '';
  const saved = has(template.slug);

  const degitCmd = template.cloneCommands
    ? `${cliPrefix(pm)} ${template.cloneCommands.degit.replace(/^npx\s+/, '')}`
    : `${cliPrefix(pm)} degit siiyad/Pixel-Kit/websites/${template.slug} ${template.slug}`;

  const gitSparseCmd =
    shell === 'powershell'
      ? template.cloneCommands?.gitSparsePowerShell ||
        `git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git ${template.slug}; Set-Location ${template.slug}; git sparse-checkout set --no-cone /websites/${template.slug}; git checkout`
      : template.cloneCommands?.gitSparseBash ||
        `git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git ${template.slug} && cd ${template.slug} && git sparse-checkout set --no-cone /websites/${template.slug} && git checkout`;

  const curlZipCmd =
    template.cloneCommands?.curlZip ||
    `curl -L https://pixel-kit.pages.dev/downloads/${template.slug}.zip -o ${template.slug}.zip && unzip ${template.slug}.zip -d ${template.slug}`;

  const splitRepoCmd = `node scripts/split-website-repo.mjs ${template.slug}`;
  const sectionPrompt = `Recreate the "${selectedSection.label}" section from the Pixel-Kit "${template.name}" website.\nSummary: ${selectedSection.summary}\nPalette accent: ${template.accent}.`;

  const toggleXray = () => {
    const next = !xray;
    setXray(next);
    iframeRef.current?.contentWindow?.postMessage({ type: 'pk-xray-toggle', enabled: next }, '*');
  };

  const focusSection = (id: string) => {
    setSelectedId(id);
    iframeRef.current?.contentWindow?.postMessage({ type: 'pk-xray-focus', sectionId: id }, '*');
  };

  const downloadSingleFile = () => {
    if (!activeFileContent) return;
    const blob = new Blob([activeFileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.split('/').pop() || 'file.txt';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const frameWidth = viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 pb-24 pt-24 lg:px-7">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--inset-divider)] pb-6">
        <div className="max-w-2xl space-y-2">
          <Link href="/templates" className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            <ArrowLeft className="h-3.5 w-3.5" /> Websites
          </Link>
          <h1 className="font-[var(--font-sans)] text-[clamp(32px,3.4vw,44px)] font-medium leading-[1.06] tracking-[-0.042em] text-[var(--text-primary)]">
            {template.name}
          </h1>
          <p className="text-[14.5px] text-[var(--text-muted)]">{template.description}</p>
          {(template.componentsUsed || []).length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[12px] text-[var(--text-dimmed)]">Uses:</span>
              {(template.componentsUsed || []).map((compName) => {
                const entry = GENERATED_REGISTRY_ORDER.find((r) => r.name === compName);
                return entry ? (
                  <Link
                    key={compName}
                    href={`/docs/${entry.category}/${entry.slug}`}
                    className="rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]"
                  >
                    {compName}
                  </Link>
                ) : (
                  <span key={compName} className="rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                    {compName}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggle(template.slug)}
            className="rb-btn-ghost h-9 px-3.5 text-[12.5px]"
          >
            <Star className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
            {saved ? 'Saved' : 'Save'}
          </button>
          <a href={`/preview/templates/${template.slug}`} target="_blank" rel="noreferrer" className="rb-btn-ghost h-9 px-3.5 text-[12.5px]">
            <ExternalLink className="h-3.5 w-3.5" /> Full Preview
          </a>
          <a href={`/downloads/${template.slug}.zip`} download className="rb-btn-primary h-9 px-4 text-[12.5px]">
            <Download className="h-3.5 w-3.5" /> Download .zip
            {template.zipSizeBytes ? ` (${formatBytes(template.zipSizeBytes)})` : ''}
          </a>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Website workbench tabs"
          className="inline-flex h-9 items-center gap-0.5 rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)]"
        >
          {[
            { id: 'preview', label: 'Live Preview & X-Ray', icon: Eye },
            { id: 'code', label: `Source Explorer${template.fileCount ? ` (${template.fileCount})` : ''}`, icon: Code2 },
            { id: 'git', label: 'Download via Git', icon: GitBranch },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id as ActiveTab)}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-medium transition ${
                  active
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--shell-border)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 rounded-[10px] bg-[var(--bg-card)] px-3 py-1.5 ring-1 ring-[var(--inset-border)] xl:inline-flex">
          <Terminal className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          <code className="max-w-[340px] truncate font-mono text-[11px] text-[var(--text-primary)]">{degitCmd}</code>
          <CopyButton text={degitCmd} label="Copy" />
        </div>
      </div>

      {/* TAB 1: PREVIEW & X-RAY */}
      {tab === 'preview' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex h-9 items-center gap-0.5 rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)]">
              {[
                { id: 'desktop', label: 'Desktop', icon: Monitor },
                { id: 'tablet', label: 'Tablet', icon: Tablet },
                { id: 'mobile', label: 'Mobile', icon: Smartphone },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id as Viewport)}
                  className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-medium transition ${
                    viewport === id ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleXray}
              className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-3.5 text-[12px] font-medium transition ${
                xray
                  ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <ScanEye className="h-3.5 w-3.5" />
              {xray ? 'X-Ray Active' : 'Enable X-Ray Section Copy'}
            </button>
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
            <div className="rb-card flex justify-center overflow-hidden p-2">
              <iframe
                ref={iframeRef}
                title={`${template.name} preview`}
                src={`/preview/templates/${template.slug}`}
                style={{ width: frameWidth }}
                className="h-[640px] rounded-[16px] border border-[var(--inset-border)] bg-[#0b0b0c] transition-[width] duration-300"
              />
            </div>

            <aside className="rb-card flex h-fit flex-col gap-3.5 p-4">
              <div>
                <h2 className="text-[15px] font-medium text-[var(--text-primary)]">X-Ray Sections</h2>
                <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">Select any section to copy its real TSX source.</p>
              </div>
              <div className="space-y-1">
                {template.sections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => focusSection(sec.id)}
                    className={`w-full cursor-pointer rounded-[10px] px-3 py-2 text-left text-[12px] transition ${
                      sec.id === selectedId
                        ? 'bg-[var(--bg-body)] text-[var(--text-primary)] ring-1 ring-[var(--shell-border-strong)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-medium text-[var(--text-primary)]">
                      <span>{sec.label}</span>
                      {sec.file && <span className="font-mono text-[10px] text-[var(--text-dimmed)]">{sec.file.split('/').pop()}</span>}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{sec.summary}</div>
                  </button>
                ))}
              </div>

              <div className="rb-inset overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--inset-divider)] px-3 py-2">
                  <span className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                    {selectedSection.file || selectedSection.label}
                  </span>
                  <CopyButton text={sectionCode} label="Copy" />
                </div>
                <pre className="max-h-56 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-[var(--code-value)]">
                  <code>{sectionCode}</code>
                </pre>
              </div>
              <CopyButton text={sectionPrompt} label="Copy Section AI Prompt" className="w-full justify-center py-2" />
            </aside>
          </div>
        </div>
      )}

      {/* TAB 2: SOURCE CODE EXPLORER */}
      {tab === 'code' && (
        <div className="grid gap-3.5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="rb-card flex h-[640px] flex-col p-3">
            <div className="relative mb-2.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-dimmed)]" />
              <input
                type="search"
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                placeholder="Filter files..."
                className="h-9 w-full rounded-[10px] bg-[var(--bg-body)] pl-8 pr-3 font-mono text-[11.5px] text-[var(--text-primary)] placeholder-[var(--text-dimmed)] ring-1 ring-[var(--inset-border)] outline-none"
              />
            </div>

            <div className="flex-1 space-y-0.5 overflow-y-auto pr-1">
              {filesError ? (
                <div className="p-3 text-[12px] text-[var(--text-muted)]">Source bundle unavailable.</div>
              ) : !filesMap ? (
                <div className="p-3 text-[12px] text-[var(--text-muted)]">Loading repository files...</div>
              ) : (
                filePaths.map((fp) => {
                  const active = fp === activeFile;
                  return (
                    <button
                      key={fp}
                      type="button"
                      onClick={() => setActiveFile(fp)}
                      className={`flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left font-mono text-[11px] transition ${
                        active
                          ? 'bg-[var(--bg-body)] text-[var(--text-primary)]'
                          : 'text-[var(--text-muted)] hover:bg-white/[0.03] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{fp}</span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="rb-card flex h-[640px] flex-col overflow-hidden p-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <div className="min-w-0">
                <div className="truncate font-mono text-[12px] font-medium text-[var(--text-primary)]">{activeFile}</div>
                <div className="font-mono text-[10.5px] text-[var(--text-dimmed)]">
                  {activeFileContent ? `${activeFileContent.split('\n').length} lines · ${formatBytes(activeFileContent.length)}` : 'Select a file'}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={downloadSingleFile}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--inset-border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <Download className="h-3.5 w-3.5 text-[var(--text-muted)]" /> File
                </button>
                <CopyButton text={activeFileContent} label="Copy File" />
              </div>
            </div>
            <pre className="rb-inset flex-1 overflow-auto p-5 font-mono text-[12.5px] leading-relaxed text-[var(--code-value)]">
              <code>{activeFileContent || (filesError ? '// Unable to load files.json' : '// Loading...')}</code>
            </pre>
          </section>
        </div>
      )}

      {/* TAB 3: DOWNLOAD VIA GIT */}
      {tab === 'git' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rb-card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Terminal className="h-4.5 w-4.5 text-[var(--text-primary)]" />
                <div>
                  <h2 className="text-[15px] font-medium text-[var(--text-primary)]">1. Quick Clone with degit</h2>
                  <p className="text-[12px] text-[var(--text-muted)]">Downloads only this website folder without git history</p>
                </div>
              </div>
              <div className="inline-flex rounded-[8px] bg-[var(--bg-body)] p-0.5 text-[11px] ring-1 ring-[var(--inset-border)]">
                {(['npm', 'pnpm', 'yarn', 'bun'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPm(item)}
                    className={`cursor-pointer rounded-[6px] px-2 py-0.5 font-mono ${
                      pm === item ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">
                {degitCmd}
              </code>
              <CopyButton text={degitCmd} className="shrink-0" />
            </div>
            <div className="rounded-[12px] bg-[var(--bg-body)]/60 px-4 py-2.5 font-mono text-[11.5px] text-[var(--text-muted)]">
              cd {template.slug} &amp;&amp; {pm === 'npm' ? 'npm install && npm run dev' : `${pm} install && ${pm} dev`}
            </div>
          </section>

          <section className="rb-card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <GitBranch className="h-4.5 w-4.5 text-[var(--text-primary)]" />
                <div>
                  <h2 className="text-[15px] font-medium text-[var(--text-primary)]">2. Native Git Sparse Checkout</h2>
                  <p className="text-[12px] text-[var(--text-muted)]">Fetches only /{template.gitPath || `websites/${template.slug}`}</p>
                </div>
              </div>
              <div className="inline-flex rounded-[8px] bg-[var(--bg-body)] p-0.5 text-[11px] ring-1 ring-[var(--inset-border)]">
                {(['bash', 'powershell'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setShell(item)}
                    className={`cursor-pointer rounded-[6px] px-2.5 py-0.5 font-mono ${
                      shell === item ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item === 'bash' ? 'Bash' : 'PowerShell'}
                  </button>
                ))}
              </div>
            </div>
            <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">
                {gitSparseCmd}
              </code>
              <CopyButton text={gitSparseCmd} className="shrink-0" />
            </div>
          </section>

          <section className="rb-card space-y-4 p-6">
            <div className="flex items-center gap-2.5">
              <Download className="h-4.5 w-4.5 text-[var(--text-primary)]" />
              <div>
                <h2 className="text-[15px] font-medium text-[var(--text-primary)]">3. Standalone ZIP Bundle</h2>
                <p className="text-[12px] text-[var(--text-muted)]">Complete runnable project ({template.fileCount || '—'} files)</p>
              </div>
            </div>
            <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">
                {curlZipCmd}
              </code>
              <CopyButton text={curlZipCmd} className="shrink-0" />
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`/downloads/${template.slug}.zip`} download className="rb-btn-primary h-9 px-4 text-[12.5px]">
                <Download className="h-3.5 w-3.5" /> Download {template.slug}.zip
              </a>
              {template.cloneCommands?.gitBranchUrl && (
                <a href={template.cloneCommands.gitBranchUrl} target="_blank" rel="noreferrer" className="rb-btn-ghost h-9 px-4 text-[12.5px]">
                  <ExternalLink className="h-3.5 w-3.5" /> View on GitHub
                </a>
              )}
            </div>
          </section>

          <section className="rb-card space-y-4 p-6">
            <div className="flex items-center gap-2.5">
              <FolderGit2 className="h-4.5 w-4.5 text-[var(--text-primary)]" />
              <div>
                <h2 className="text-[15px] font-medium text-[var(--text-primary)]">4. Standalone Git Repo Sync</h2>
                <p className="text-[12px] text-[var(--text-muted)]">Split this website into its own repository anytime</p>
              </div>
            </div>
            <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">
                {template.cloneCommands?.gitStandalone || splitRepoCmd}
              </code>
              <CopyButton text={template.cloneCommands?.gitStandalone || splitRepoCmd} className="shrink-0" />
            </div>
            <p className="text-[12px] leading-relaxed text-[var(--text-muted)]">
              Uses <code className="font-mono text-[var(--code-name)]">git subtree split --prefix=websites/{template.slug} -b site/{template.slug}</code> to prepare a dedicated pushable branch.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
