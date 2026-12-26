import fs from 'node:fs';
import path from 'node:path';
import { getEnvConfig, MASTER_REGISTRY_PATH, REGISTRY_DIR } from '../../shared/env';
import {
  normalizeCategory,
  toKebabCase,
  toPascalCase,
  type CategorySlug,
  type LicenseCheckResult,
} from '../../shared/types';

export const ALLOWED_SPDX_LICENSES = new Set(['MIT', 'Apache-2.0', 'BSD-3-Clause', 'ISC']);

const FORBIDDEN_LICENSE_PATTERNS: { label: string; regex: RegExp }[] = [
  { label: 'Commons Clause', regex: /commons\s+clause/i },
  { label: 'AGPL', regex: /\baffero\b|\bagpl\b/i },
  { label: 'GPL', regex: /\bgnu\s+general\s+public\s+license\b|\bgpl[- ]?(?:v?[23]|only|later)\b/i },
  { label: 'LGPL', regex: /\blgpl\b|\blesser\s+general\s+public\s+license\b/i },
  { label: 'SSPL', regex: /\bsspl\b|\bserver\s+side\s+public\s+license\b/i },
  { label: 'BUSL / BSL', regex: /\bbusiness\s+source\s+license\b|\bbusl\b/i },
  { label: 'Non-Commercial', regex: /\bnon[- ]?commercial\b|\bcc[- ]by[- ]nc\b/i },
  { label: 'Proprietary / All Rights Reserved', regex: /\ball\s+rights\s+reserved\b/i },
];

function validateRepoFormat(repo: string): string {
  const clean = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
  if (!/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(clean)) {
    throw new Error(`Invalid GitHub repository identifier: "${repo}". Expected "owner/repo".`);
  }
  return clean;
}

function githubHeaders(): Record<string, string> {
  const { githubToken } = getEnvConfig();
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'pixel-kit-bot',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (githubToken) {
    headers.Authorization = `Bearer ${githubToken}`;
  }
  return headers;
}

export function scanTextForForbiddenLicense(text: string): string | null {
  for (const { label, regex } of FORBIDDEN_LICENSE_PATTERNS) {
    if (regex.test(text)) return label;
  }
  return null;
}

export async function verifyGithubLicense(
  repoInput: string,
  filePath?: string
): Promise<LicenseCheckResult & { fileContent?: string }> {
  const repo = validateRepoFormat(repoInput);
  const headers = githubHeaders();
  const apiBase = `https://api.github.com/repos/${repo}`;

  // 1. Repository metadata license check
  const repoRes = await fetch(apiBase, { headers });
  if (!repoRes.ok) {
    return {
      allowed: false,
      repo,
      spdxId: null,
      reason: `GitHub API returned ${repoRes.status} when inspecting ${repo}.`,
      sourcePath: filePath,
    };
  }
  const repoMeta = (await repoRes.json()) as {
    license?: { spdx_id?: string | null; key?: string | null; name?: string | null } | null;
    default_branch?: string;
  };

  const spdxId = repoMeta.license?.spdx_id?.trim() || null;
  if (!spdxId || spdxId === 'NOASSERTION' || !ALLOWED_SPDX_LICENSES.has(spdxId)) {
    return {
      allowed: false,
      repo,
      spdxId,
      reason: `License "${spdxId || 'missing'}" is not in the strict permissive allowlist (${Array.from(ALLOWED_SPDX_LICENSES).join(', ')}).`,
      sourcePath: filePath,
    };
  }

  // 2. Inspect actual LICENSE file text for hidden Commons Clause / GPL / copyleft riders
  const licRes = await fetch(`${apiBase}/license`, { headers });
  if (!licRes.ok) {
    return {
      allowed: false,
      repo,
      spdxId,
      reason: `Could not fetch LICENSE file text (${licRes.status}); hard-rejecting to guarantee compliance.`,
      sourcePath: filePath,
    };
  }
  const licJson = (await licRes.json()) as { content?: string; encoding?: string };
  const licText =
    licJson.content && licJson.encoding === 'base64'
      ? Buffer.from(licJson.content.replace(/\s/g, ''), 'base64').toString('utf8')
      : '';

  if (!licText.trim()) {
    return {
      allowed: false,
      repo,
      spdxId,
      reason: 'LICENSE file text was empty; hard-rejecting.',
      sourcePath: filePath,
    };
  }

  const forbiddenInLicense = scanTextForForbiddenLicense(licText);
  if (forbiddenInLicense) {
    return {
      allowed: false,
      repo,
      spdxId,
      reason: `Hard-rejected: LICENSE contains forbidden term "${forbiddenInLicense}".`,
      sourcePath: filePath,
    };
  }

  // 3. Optionally fetch target file and scan header comments too
  let fileContent: string | undefined;
  if (filePath) {
    const cleanPath = filePath.replace(/^\/+/, '');
    if (cleanPath.includes('..')) {
      throw new Error(`Unsafe repository file path: "${filePath}"`);
    }
    const branch = repoMeta.default_branch || 'main';
    const rawUrl = `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(branch)}/${cleanPath}`;
    const fileRes = await fetch(rawUrl, { headers: { 'User-Agent': 'pixel-kit-bot' } });
    if (!fileRes.ok) {
      return {
        allowed: false,
        repo,
        spdxId,
        reason: `Could not fetch source file "${cleanPath}" (${fileRes.status}).`,
        sourcePath: cleanPath,
      };
    }
    fileContent = await fileRes.text();
    const headerSample = fileContent.slice(0, 2000);
    const forbiddenInFile = scanTextForForbiddenLicense(headerSample);
    if (forbiddenInFile) {
      return {
        allowed: false,
        repo,
        spdxId,
        reason: `Hard-rejected: target file header contains "${forbiddenInFile}".`,
        sourcePath: cleanPath,
      };
    }
  }

  return {
    allowed: true,
    repo,
    spdxId,
    reason: `Verified permissive license (${spdxId}) with no restricted riders.`,
    sourcePath: filePath,
    fileContent,
  };
}

export function getExistingRegistryIdentifiers(): Set<string> {
  const seen = new Set<string>();

  if (fs.existsSync(MASTER_REGISTRY_PATH)) {
    try {
      const master = JSON.parse(fs.readFileSync(MASTER_REGISTRY_PATH, 'utf8')) as {
        items?: Array<{ name?: string; title?: string }>;
      };
      for (const item of master.items || []) {
        if (!item.name) continue;
        const base = item.name.replace(/-(TS-TW|TS-CSS|JS-TW|JS-CSS)$/, '');
        seen.add(base.toLowerCase());
        seen.add(toKebabCase(base));
      }
    } catch {
      // fall through to dir scan
    }
  }

  const cats: CategorySlug[] = ['text-animations', 'animations', 'components', 'micro', 'backgrounds'];
  for (const cat of cats) {
    const dir = path.join(REGISTRY_DIR, cat);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      if (!fs.statSync(full).isDirectory()) continue;
      seen.add(entry.toLowerCase());
      seen.add(toKebabCase(entry));
    }
  }

  return seen;
}

export function isDuplicateComponent(nameOrSlug: string): boolean {
  const existing = getExistingRegistryIdentifiers();
  const pascal = toPascalCase(nameOrSlug).toLowerCase();
  const kebab = toKebabCase(nameOrSlug);
  return existing.has(pascal) || existing.has(kebab) || existing.has(nameOrSlug.trim().toLowerCase());
}

export interface DiscoverCandidate {
  name: string;
  slug: string;
  category: CategorySlug;
  concept: string;
  mode: 'create' | 'mit';
  repo?: string;
}

const CURATED_CANDIDATES: Omit<DiscoverCandidate, 'mode'>[] = [
  {
    name: 'VelvetAurora',
    slug: 'velvet-aurora',
    category: 'backgrounds',
    concept: 'OGL WebGL2 domain-warped silk aurora ribbons with specular iridescence, micro film-grain, and mouse-reactive currents.',
  },
  {
    name: 'PrismWaves',
    slug: 'prism-waves',
    category: 'backgrounds',
    concept: 'OGL WebGL2 chromatic prism interference waves with pointer refraction and soft dark-glass vignetting.',
  },
  {
    name: 'KineticSplit',
    slug: 'kinetic-split',
    category: 'text-animations',
    concept: 'GSAP useGSAP per-character elastic reveal with subtle skew settling and scroll-triggered replay.',
  },
  {
    name: 'WaveText',
    slug: 'wave-text',
    category: 'text-animations',
    concept: 'Per-character motion spring vertical wave driven by pointer proximity across headline typography.',
  },
  {
    name: 'LiquidPillNav',
    slug: 'liquid-pill-nav',
    category: 'components',
    concept: 'Floating navigation rail with motion layoutId magnetic droplet indicator and keyboard focus ring.',
  },
  {
    name: 'CursorSpotlightGrid',
    slug: 'cursor-spotlight-grid',
    category: 'animations',
    concept: 'Interactive hairline grid card matrix tracking pointer coordinates with spring-smoothed radial border glow.',
  },
  {
    name: 'HoldToConfirm',
    slug: 'hold-to-confirm',
    category: 'micro',
    concept: 'Tactile press-and-hold confirmation button with radial SVG progress fill and spring completion bounce.',
  },
];

export async function discoverCandidates(limit: number, categoryFilter?: string): Promise<DiscoverCandidate[]> {
  const existing = getExistingRegistryIdentifiers();
  const targetCat = categoryFilter ? normalizeCategory(categoryFilter) : null;
  const picks: DiscoverCandidate[] = [];

  for (const item of CURATED_CANDIDATES) {
    if (picks.length >= limit) break;
    if (targetCat && item.category !== targetCat) continue;
    if (existing.has(item.name.toLowerCase()) || existing.has(item.slug)) continue;
    picks.push({ ...item, mode: 'create' });
  }

  // Opportunistically query GitHub search for trending MIT React shader/motion repos if room remains
  if (picks.length < limit) {
    try {
      const q = encodeURIComponent('react animation component license:mit stars:>200');
      const res = await fetch(`https://api.github.com/search/repositories?q=${q}&sort=updated&per_page=10`, {
        headers: githubHeaders(),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          items?: Array<{ full_name: string; name: string; description?: string; license?: { spdx_id?: string } }>;
        };
        for (const repo of data.items || []) {
          if (picks.length >= limit) break;
          if (!repo.license?.spdx_id || !ALLOWED_SPDX_LICENSES.has(repo.license.spdx_id)) continue;
          const pascal = toPascalCase(repo.name.replace(/react[-_]?/i, '') || 'MotionBlock');
          const slug = toKebabCase(pascal);
          if (!pascal || existing.has(pascal.toLowerCase()) || existing.has(slug)) continue;
          if (picks.some((p) => p.slug === slug)) continue;
          picks.push({
            name: pascal,
            slug,
            category: targetCat || 'animations',
            concept: `Original Pixel-Kit concept inspired by trends in ${repo.full_name}: ${repo.description || 'animated React interaction'}.`,
            mode: 'create',
            repo: repo.full_name,
          });
        }
      }
    } catch {
      // keep curated picks when offline or rate-limited
    }
  }

  return picks.slice(0, limit);
}
