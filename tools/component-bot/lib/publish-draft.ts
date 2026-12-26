import path from 'node:path';
import { ROOT_DIR, SITE_URL } from '../../shared/env';
import { publishBranchAndDraftPr, upsertBotManifestEntry } from '../../shared/git-pr';
import type {
  BotDraftEntry,
  ComponentVerificationResult,
  GeneratedComponentBundle,
} from '../../shared/types';

export async function publishComponentDraft(params: {
  bundle: GeneratedComponentBundle;
  writtenFiles: string[];
  verification: ComponentVerificationResult;
  noPush?: boolean;
  noPr?: boolean;
}): Promise<BotDraftEntry> {
  const { bundle, writtenFiles, verification, noPush, noPr } = params;
  const { name, slug, category, description, source } = bundle.meta;
  const branch = `bot/component-${slug}`;

  const relShots = [
    verification.screenshots.t100,
    verification.screenshots.t900,
    verification.screenshots.hover,
  ].map((p) => path.relative(ROOT_DIR, p).replace(/\\/g, '/'));

  const publicShots = relShots.map((p) => `/${p.replace(/^public\//, '')}`);
  const scoreDisplay =
    verification.critique.evaluatedBy === 'gemini-vision'
      ? `${verification.critique.score}/10 (Gemini Vision)`
      : 'Unscored (GEMINI_API_KEY not set)';

  const prBody = `## Automated Component Draft: \`${name}\`

- **Category:** \`${category}\`
- **Generator:** \`${source?.generator || 'gemini'}\`
- **License Check:** ${source?.license ? `Verified \`${source.license}\` (${source.repo})` : 'Original concept'}
- **Craft Score:** **${scoreDisplay}**
- **Preview Route:** \`/docs/${category}/${slug}\` (live after merge: ${SITE_URL}/docs/${category}/${slug})

### Verification Gate
| Check | Result |
| --- | --- |
| Registry Build & \`tsc --noEmit\` | ${verification.errors.length === 0 ? 'PASS' : 'FAIL'} |
| Console / Page Errors | ${verification.consoleErrors.length + verification.pageErrors.length} |
| Stage Variance (Non-Blank) | ${verification.motion?.nonBlankVariance ?? 'N/A'} |
| Motion Diff (\`t=100ms → t=900ms\`) | ${verification.motion?.t100VsT900DiffPercent ?? 'N/A'}% |
| Hover Diff (\`t=900ms → hover\`) | ${verification.motion?.t900VsHoverDiffPercent ?? 'N/A'}% |

### Preview Screenshots
- \`${relShots[0]}\` (t=100ms)
- \`${relShots[1]}\` (t=900ms)
- \`${relShots[2]}\` (after hover sweep)

### Summary
${description}

${verification.critique.summary ? `> Vision Critique: ${verification.critique.summary}` : ''}
`;

  const entry: BotDraftEntry = {
    id: `component-${slug}`,
    kind: 'component',
    name,
    slug,
    category,
    branch,
    previewUrl: `/docs/${category}/${slug}`,
    craftScore: verification.critique.evaluatedBy === 'gemini-vision' ? verification.critique.score : null,
    craftEvaluator: verification.critique.evaluatedBy,
    generator: source?.generator || 'gemini',
    verified: verification.ok,
    status: 'local-manifest',
    screenshots: publicShots,
    metrics: {
      t100VsT900DiffPercent: verification.motion?.t100VsT900DiffPercent ?? 0,
      t900VsHoverDiffPercent: verification.motion?.t900VsHoverDiffPercent ?? 0,
      nonBlankVariance: verification.motion?.nonBlankVariance ?? 0,
      consoleErrors: verification.consoleErrors.length,
    },
    license: source?.license,
    createdAt: new Date().toISOString(),
    summary: description,
  };

  upsertBotManifestEntry(entry);

  const filesToStage = [
    ...writtenFiles,
    ...relShots,
    'public/bot-drafts.json',
    'public/r/registry.json',
    'public/llms.txt',
    'public/search-index.json',
  ];

  const pub = await publishBranchAndDraftPr({
    branch,
    commitMessage: `feat(registry): add ${name} (${category}) via component-bot`,
    prTitle: `[component-bot] Add ${name} (${category})`,
    prBody,
    filesToStage,
    noPush,
    noPr,
  });

  if (pub.prUrl) {
    entry.status = 'pr-opened';
    entry.prUrl = pub.prUrl;
    entry.prNumber = pub.prNumber;
    upsertBotManifestEntry(entry);
  } else if (pub.pushed) {
    entry.status = 'draft';
    upsertBotManifestEntry(entry);
  }

  console.log(`[publish-draft] ${pub.note}`);
  return entry;
}
