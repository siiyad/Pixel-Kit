import { verifyGithubLicense } from '../component-bot/lib/license-guard';
import { parseCliArgs } from '../shared/env';
import { toKebabCase } from '../shared/types';
import { extractDesignBlueprint } from './lib/extract-blueprint';
import { generateSiteSectionBySection } from './lib/generate-site';
import { packageAndPublishSite } from './lib/package-site';
import { verifySite, writeSiteFiles } from './lib/verify-site';

async function main(): Promise<void> {
  const args = parseCliArgs(process.argv.slice(2));
  const mode = String(args.mode || 'create');
  const offline = Boolean(args.offline);
  const noPush = Boolean(args['no-push']);
  const noPr = Boolean(args['no-pr']);
  const dryRun = Boolean(args['dry-run']);
  const maxRetries = Number.isFinite(Number(args['max-retries']))
    ? Math.max(0, Math.min(2, Number(args['max-retries'])))
    : 2;

  let slug = args.name ? toKebabCase(String(args.name)) : '';
  let style = String(args.style || 'Monochrome DevTools SaaS').trim();
  const refUrl = args.ref ? String(args.ref).trim() : undefined;
  const preferredBg = args.bg ? String(args.bg).trim() : undefined;

  if (mode === 'mit-import') {
    const repo = String(args.repo || '').trim();
    if (!repo) {
      throw new Error('--mode mit-import requires --repo <owner/repo>.');
    }
    const lic = await verifyGithubLicense(repo);
    if (!lic.allowed) {
      console.error(`[license-guard] HARD REJECT ${lic.repo}: ${lic.reason}`);
      process.exit(1);
    }
    console.log(`[license-guard] ALLOWED ${lic.repo} (${lic.spdxId}): ${lic.reason}`);
    if (!slug) slug = toKebabCase(repo.split('/')[1] || 'mit-template');
    if (!args.style) style = `Open-Source Inspired (${lic.spdxId})`;
  }

  if (!slug) {
    throw new Error('site-bot requires --name "<slug>" (or --mode mit-import --repo <owner/repo>).');
  }

  console.log(`\n=== site-bot :: ${slug} [style="${style}"] ===`);
  const blueprint = await extractDesignBlueprint({
    slug,
    style,
    referenceUrl: refUrl,
    preferredBackground: preferredBg,
  });

  if (dryRun) {
    console.log('[dry-run] Blueprint:', JSON.stringify(blueprint, null, 2));
    return;
  }

  let critiqueFeedback: string | undefined;
  let lastBundle = null;
  let lastFiles: string[] = [];
  let lastVerification = null;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    console.log(`[site-bot] Section-by-section build attempt ${attempt}/${maxRetries + 1}...`);
    const bundle = await generateSiteSectionBySection({
      blueprint,
      critiqueFeedback,
      offline,
    });
    const { files } = writeSiteFiles(bundle);
    const verification = await verifySite(bundle);

    lastBundle = bundle;
    lastFiles = files;
    lastVerification = verification;

    if (verification.ok) {
      console.log(
        `[site-bot] PASS on attempt ${attempt}!` +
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
    console.warn(`[site-bot] Attempt ${attempt} did not pass gate:\n- ${critiqueFeedback}`);
  }

  if (!lastBundle || !lastVerification) {
    console.error(`[site-bot] Failed before verification for ${slug}.`);
    process.exit(1);
  }

  const { entry, zipBytes } = await packageAndPublishSite({
    bundle: lastBundle,
    writtenFiles: lastFiles,
    verification: lastVerification,
    noPush,
    noPr,
  });

  console.log(
    `[site-bot] Packaged "${entry.id}" -> preview ${entry.previewUrl}, zip ${entry.downloadUrl} (${zipBytes} bytes), status=${entry.status}`
  );
  if (!lastVerification.ok) process.exit(1);
}

main().catch((err) => {
  console.error(`[site-bot] Fatal: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
