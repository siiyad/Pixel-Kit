#!/usr/bin/env node
/**
 * Splits any standalone website in websites/<slug>/ into its own Git branch
 * using `git subtree split`, ready to push to a dedicated standalone repository.
 *
 * Usage:
 *   node scripts/split-website-repo.mjs <slug>
 *   node scripts/split-website-repo.mjs obsidian-ai
 *   node scripts/split-website-repo.mjs --all
 *
 * Then push the branch to a standalone GitHub repo:
 *   git push https://github.com/<owner>/pixel-kit-<slug>.git site/<slug>:main
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const WEBSITES_DIR = path.join(process.cwd(), 'websites');
const arg = process.argv[2];

if (!arg) {
  console.error('Usage: node scripts/split-website-repo.mjs <slug | --all>');
  process.exit(1);
}

const available = fs
  .readdirSync(WEBSITES_DIR)
  .filter((d) => fs.statSync(path.join(WEBSITES_DIR, d)).isDirectory() && fs.existsSync(path.join(WEBSITES_DIR, d, 'website.json')))
  .sort();

const targets = arg === '--all' ? available : [arg];

for (const slug of targets) {
  if (!available.includes(slug)) {
    console.error(`Unknown website slug "${slug}". Available: ${available.join(', ')}`);
    process.exit(1);
  }
  const branch = `site/${slug}`;
  const prefix = `websites/${slug}`;
  console.log(`\n[split] Splitting ${prefix} -> branch ${branch} ...`);
  try {
    execSync(`git subtree split --prefix=${prefix} -b ${branch}`, { stdio: 'inherit' });
    console.log(`[split] Ready! Push to its own repo with:`);
    console.log(`        git push git@github.com:<owner>/pixel-kit-${slug}.git ${branch}:main`);
  } catch (err) {
    console.error(`[split] Failed for ${slug}:`, err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
