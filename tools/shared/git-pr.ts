import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { BOT_MANIFEST_PATH, ensureDir, getEnvConfig, ROOT_DIR } from './env';
import type { BotDraftEntry, BotManifest } from './types';

function assertSafeBranch(branch: string): void {
  if (!/^bot\/(component|template)-[a-z0-9-]+$/.test(branch)) {
    throw new Error(`Unsafe bot branch name: "${branch}"`);
  }
}

function runGit(args: string[]): string {
  return execFileSync('git', args, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

export function readBotManifest(): BotManifest {
  if (!fs.existsSync(BOT_MANIFEST_PATH)) {
    return { version: 1, updatedAt: new Date().toISOString(), drafts: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(BOT_MANIFEST_PATH, 'utf8')) as BotManifest;
  } catch {
    return { version: 1, updatedAt: new Date().toISOString(), drafts: [] };
  }
}

export function upsertBotManifestEntry(entry: BotDraftEntry): void {
  ensureDir(path.dirname(BOT_MANIFEST_PATH));
  const manifest = readBotManifest();
  const idx = manifest.drafts.findIndex((d) => d.id === entry.id);
  if (idx >= 0) {
    manifest.drafts[idx] = entry;
  } else {
    manifest.drafts.unshift(entry);
  }
  manifest.updatedAt = new Date().toISOString();
  fs.writeFileSync(BOT_MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

export interface PublishDraftOptions {
  branch: string;
  commitMessage: string;
  prTitle: string;
  prBody: string;
  filesToStage: string[];
  noPush?: boolean;
  noPr?: boolean;
}

export interface PublishDraftResult {
  branch: string;
  pushed: boolean;
  prUrl?: string;
  prNumber?: number;
  note: string;
}

export async function publishBranchAndDraftPr(opts: PublishDraftOptions): Promise<PublishDraftResult> {
  assertSafeBranch(opts.branch);
  const { githubToken, githubRepo } = getEnvConfig();

  if (opts.noPush) {
    return {
      branch: opts.branch,
      pushed: false,
      note: 'Skipped git branch push and Draft PR (--no-push). Manifest updated for /admin review.',
    };
  }

  if (!githubToken) {
    return {
      branch: opts.branch,
      pushed: false,
      note: 'GITHUB_TOKEN not set; skipped push and Draft PR creation. Manifest updated for /admin review.',
    };
  }

  const originalBranch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
  let switchedBranch = false;

  try {
    // Check remote base branch exists
    const baseBranch = 'main';
    try {
      runGit(['rev-parse', '--verify', opts.branch]);
      runGit(['checkout', opts.branch]);
    } catch {
      runGit(['checkout', '-b', opts.branch]);
    }
    switchedBranch = true;

    const existingFiles = opts.filesToStage.filter((rel) => fs.existsSync(path.join(ROOT_DIR, rel)));
    if (existingFiles.length === 0) {
      throw new Error('No verified files found to stage for commit.');
    }

    runGit(['add', '--', ...existingFiles]);
    const staged = runGit(['diff', '--cached', '--name-only']);
    if (!staged) {
      return {
        branch: opts.branch,
        pushed: false,
        note: 'No file changes to commit.',
      };
    }

    runGit(['commit', '-m', opts.commitMessage]);

    // Push via HTTPS remote URL with token passed via http extraheader (never logged or saved in .git/config)
    const authHeader = Buffer.from(`x-access-token:${githubToken}`).toString('base64');
    runGit([
      '-c',
      `http.https://github.com/.extraheader=AUTHORIZATION: basic ${authHeader}`,
      'push',
      '--force-with-lease',
      `https://github.com/${githubRepo}.git`,
      `${opts.branch}:refs/heads/${opts.branch}`,
    ]);

    if (opts.noPr) {
      return {
        branch: opts.branch,
        pushed: true,
        note: 'Branch pushed (--no-pr skipped Draft PR creation).',
      };
    }

    // Create or fetch existing Draft Pull Request via GitHub REST API
    const apiBase = `https://api.github.com/repos/${githubRepo}`;
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${githubToken}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'pixel-kit-bot',
      'Content-Type': 'application/json',
    };

    const existingRes = await fetch(
      `${apiBase}/pulls?state=open&head=${encodeURIComponent(`${githubRepo.split('/')[0]}:${opts.branch}`)}`,
      { headers }
    );
    if (existingRes.ok) {
      const existing = (await existingRes.json()) as Array<{ html_url: string; number: number }>;
      if (existing.length > 0) {
        return {
          branch: opts.branch,
          pushed: true,
          prUrl: existing[0].html_url,
          prNumber: existing[0].number,
          note: `Updated existing Draft PR #${existing[0].number}.`,
        };
      }
    }

    const prRes = await fetch(`${apiBase}/pulls`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: opts.prTitle,
        head: opts.branch,
        base: baseBranch,
        body: opts.prBody,
        draft: true,
      }),
    });

    if (!prRes.ok) {
      const errText = await prRes.text();
      throw new Error(`GitHub PR creation failed (${prRes.status}): ${errText.slice(0, 300)}`);
    }

    const prData = (await prRes.json()) as { html_url: string; number: number };
    return {
      branch: opts.branch,
      pushed: true,
      prUrl: prData.html_url,
      prNumber: prData.number,
      note: `Opened Draft PR #${prData.number}.`,
    };
  } finally {
    if (switchedBranch && originalBranch && originalBranch !== 'HEAD' && originalBranch !== opts.branch) {
      try {
        runGit(['checkout', originalBranch]);
      } catch {
        // leave current branch safely
      }
    }
  }
}
