import fs from 'node:fs';
import path from 'node:path';

export const ROOT_DIR = process.cwd();
export const REGISTRY_DIR = path.join(ROOT_DIR, 'src', 'registry');
export const TEMPLATES_DIR = path.join(REGISTRY_DIR, 'templates');
export const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
export const MASTER_REGISTRY_PATH = path.join(PUBLIC_DIR, 'r', 'registry.json');
export const BOT_PREVIEWS_DIR = path.join(PUBLIC_DIR, 'bot-previews');
export const BOT_MANIFEST_PATH = path.join(PUBLIC_DIR, 'bot-drafts.json');
export const DOWNLOADS_DIR = path.join(PUBLIC_DIR, 'downloads');
export const OUT_DIR = path.join(ROOT_DIR, 'out');
export const SITE_URL = 'https://pixel-kit.pages.dev';

let loaded = false;

function parseEnvFile(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

export function loadEnv(): void {
  if (loaded) return;
  parseEnvFile(path.join(ROOT_DIR, '.env'));
  parseEnvFile(path.join(ROOT_DIR, '.env.local'));
  loaded = true;
}

export function getEnvConfig() {
  loadEnv();
  return {
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
    geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
    githubToken: (process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '').trim(),
    githubRepo: process.env.GITHUB_REPO?.trim() || 'siiyad/Pixel-Kit',
  };
}

export function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

export function assertInsideRoot(targetPath: string): string {
  const resolved = path.resolve(targetPath);
  const rootResolved = path.resolve(ROOT_DIR);
  const prefix = rootResolved.endsWith(path.sep) ? rootResolved : rootResolved + path.sep;
  if (resolved !== rootResolved && !resolved.startsWith(prefix)) {
    throw new Error(`Refusing path outside repository root: ${targetPath}`);
  }
  return resolved;
}

export function parseCliArgs(argv: string[]): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const stripped = token.slice(2);
    const eq = stripped.indexOf('=');
    if (eq !== -1) {
      out[stripped.slice(0, eq)] = stripped.slice(eq + 1);
      continue;
    }
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      out[stripped] = next;
      i++;
    } else {
      out[stripped] = true;
    }
  }
  return out;
}
