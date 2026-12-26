import { parseCliArgs } from '../shared/env';
import {
  normalizeCategory,
  toKebabCase,
  toPascalCase,
  type CategorySlug,
} from '../shared/types';
import { generateComponent } from './lib/generate-component';
import {
  discoverCandidates,
  isDuplicateComponent,
  verifyGithubLicense,
} from './lib/license-guard';
import { publishComponentDraft } from './lib/publish-draft';
import { verifyComponent, writeComponentFiles } from './lib/verify-component';

interface JobSpec {
  mode: 'mit' | 'create' | 'discover';
  name: string;
  category: CategorySlug;
  concept: string;
  repo?: string;
  sourcePath?: string;
  license?: string;
  referenceSource?: string;
}

function inferNameFromConcept(concept: string): string {
  const words = concept
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^(with|for|the|and|that|into|using|from|real|shader|component|animated)$/i.test(w))
    .slice(0, 2);
  return toPascalCase(words.join(' ') || 'NovaShader');
}

async function runSingleJob(
  job: JobSpec,
  opts: { offline: boolean; noPush: boolean; noPr: boolean; dryRun: boolean; maxRetries: number }
): Promise<boolean> {
  const slug = toKebabCase(job.name);
  console.log(`\n=== component-bot :: ${job.name} (${job.category}) [mode=${job.mode}] ===`);

  if (isDuplicateComponent(job.name) || isDuplicateComponent(slug)) {
    console.log(`[license-guard] SKIP duplicate: "${job.name}" already exists in registry.`);
    return true;
  }

  if (opts.dryRun) {
    console.log(`[dry-run] Would generate, verify, and draft PR for ${job.name} (${job.category}).`);
    return true;
  }

  let critiqueFeedback: string | undefined;
  let lastBundle = null;
  let lastFiles: string[] = [];
  let lastVerification = null;

  for (let attempt = 1; attempt <= opts.maxRetries + 1; attempt++) {
    console.log(`[component-bot] Generation attempt ${attempt}/${opts.maxRetries + 1}...`);
    const bundle = await generateComponent({
      ...job,
      critiqueFeedback,
      offline: opts.offline,
    });
    const { files } = writeComponentFiles(bundle);
    const verification = await verifyComponent(bundle);

    lastBundle = bundle;
    lastFiles = files;
    lastVerification = verification;

    if (verification.ok) {
      console.log(
        `[component-bot] PASS on attempt ${attempt}!` +
          (verification.critique.evaluatedBy === 'gemini-vision'
            ? ` Gemini Vision score: ${verification.critique.score}/10.`
            : ' (Vision scoring skipped — no GEMINI_API_KEY.)')
      );
      break;
    }

    const feedbackParts = [
      ...verification.errors,
      ...verification.critique.issues,
      verification.critique.fixInstructions,
    ].filter(Boolean);
    critiqueFeedback = feedbackParts.join('\n- ');
    console.warn(`[component-bot] Attempt ${attempt} did not pass gate:\n- ${critiqueFeedback}`);
  }

  if (!lastBundle || !lastVerification) {
    console.error(`[component-bot] Failed before verification for ${job.name}.`);
    return false;
  }

  const entry = await publishComponentDraft({
    bundle: lastBundle,
    writtenFiles: lastFiles,
    verification: lastVerification,
    noPush: opts.noPush,
    noPr: opts.noPr,
  });

  console.log(`[component-bot] Saved draft "${entry.id}" -> preview ${entry.previewUrl} (status=${entry.status})`);
  return lastVerification.ok;
}

async function main(): Promise<void> {
  const args = parseCliArgs(process.argv.slice(2));
  const mode = String(args.mode || 'create') as 'mit' | 'create' | 'discover';
  const offline = Boolean(args.offline);
  const noPush = Boolean(args['no-push']);
  const noPr = Boolean(args['no-pr']);
  const dryRun = Boolean(args['dry-run']);
  const maxRetries = Number.isFinite(Number(args['max-retries']))
    ? Math.max(0, Math.min(2, Number(args['max-retries'])))
    : 2;

  const opts = { offline, noPush, noPr, dryRun, maxRetries };

  if (mode === 'mit') {
    const repo = String(args.repo || '').trim();
    const sourcePath = args.path ? String(args.path).trim() : undefined;
    if (!repo) {
      throw new Error('MIT mode requires --repo <owner/repo> [--path <file>].');
    }
    const lic = await verifyGithubLicense(repo, sourcePath);
    if (!lic.allowed) {
      console.error(`[license-guard] HARD REJECT ${lic.repo}: ${lic.reason}`);
      process.exit(1);
    }
    console.log(`[license-guard] ALLOWED ${lic.repo} (${lic.spdxId}): ${lic.reason}`);
    const category = normalizeCategory(String(args.category || 'Animations'));
    const rawName = String(
      args.name || (sourcePath ? sourcePath.split('/').pop()?.replace(/\.(tsx|jsx|ts|js)$/i, '') : '') || repo.split('/')[1]
    );
    const ok = await runSingleJob(
      {
        mode: 'mit',
        name: toPascalCase(rawName),
        category,
        concept: String(args.concept || `Clean Pixel-Kit re-implementation inspired by ${repo}${sourcePath ? `/${sourcePath}` : ''}`),
        repo: lic.repo,
        sourcePath: lic.sourcePath,
        license: lic.spdxId || 'MIT',
        referenceSource: lic.fileContent,
      },
      opts
    );
    if (!ok) process.exit(1);
    return;
  }

  if (mode === 'discover') {
    const limit = Math.max(1, Math.min(10, Number(args.limit || 3)));
    const candidates = await discoverCandidates(limit, args.category ? String(args.category) : undefined);
    if (candidates.length === 0) {
      console.log('[component-bot] No new non-duplicate candidates found.');
      return;
    }
    console.log(`[component-bot] Discovered ${candidates.length} candidate(s): ${candidates.map((c) => c.name).join(', ')}`);
    let allOk = true;
    for (const c of candidates) {
      const ok = await runSingleJob(
        {
          mode: 'discover',
          name: c.name,
          category: c.category,
          concept: c.concept,
          repo: c.repo,
        },
        opts
      );
      if (!ok) allOk = false;
    }
    if (!allOk) process.exit(1);
    return;
  }

  // mode === 'create'
  const category = normalizeCategory(String(args.category || 'Backgrounds'));
  const concept = String(args.concept || '').trim();
  if (!concept) {
    throw new Error('Create mode requires --concept "<description or reference URL>".');
  }
  const name = toPascalCase(String(args.name || inferNameFromConcept(concept)));
  const ok = await runSingleJob({ mode: 'create', name, category, concept }, opts);
  if (!ok) process.exit(1);
}

main().catch((err) => {
  console.error(`[component-bot] Fatal: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
