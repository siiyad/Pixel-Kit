import fs from 'node:fs';
import path from 'node:path';
import { ZipArchive } from 'archiver';
import { DOWNLOADS_DIR, ensureDir, ROOT_DIR, SITE_URL } from '../../shared/env';
import { publishBranchAndDraftPr, upsertBotManifestEntry } from '../../shared/git-pr';
import type {
  BotDraftEntry,
  GeneratedSiteBundle,
  SiteVerificationResult,
} from '../../shared/types';

export async function createTemplateZip(bundle: GeneratedSiteBundle): Promise<{ zipPath: string; bytes: number }> {
  ensureDir(DOWNLOADS_DIR);
  const zipPath = path.join(DOWNLOADS_DIR, `${bundle.slug}.zip`);

  const pkgJson = JSON.stringify(
    {
      name: `pixel-kit-${bundle.slug}`,
      version: '1.0.0',
      private: true,
      scripts: { dev: 'next dev', build: 'next build', start: 'next start' },
      dependencies: {
        next: '^16.5.3',
        react: '^19.3.1',
        'react-dom': '^19.3.1',
        motion: '^15.0.3',
        ogl: '^1.0.11',
        gsap: '^3.15.1',
        '@gsap/react': '^2.1.2',
        'lucide-react': '^1.96.0',
      },
      devDependencies: {
        tailwindcss: '^4.3.5',
        '@tailwindcss/postcss': '^4.3.5',
        typescript: '^6.0.3',
        '@types/react': '^19.3.4',
        '@types/react-dom': '^19.3.0',
      },
    },
    null,
    2
  );

  const componentsJson = JSON.stringify(
    {
      $schema: 'https://ui.shadcn.com/schema.json',
      registries: { '@pixel-kit': `${SITE_URL}/r/{name}.json` },
    },
    null,
    2
  );

  const readme = `# ${bundle.name} (${bundle.category})

Standalone starter website template exported by Pixel-Kit \`site-bot\`.

## Quick Start
\`\`\`bash
npm install
${bundle.componentsUsed.map((c) => `npx shadcn@latest add @pixel-kit/${c}-TS-TW`).join('\n')}
npm run dev
\`\`\`

## Embedded Pixel-Kit Components
${bundle.componentsUsed.map((c) => `- ${c} (\`${SITE_URL}/r/${c}-TS-TW.json\`)`).join('\n')}

## X-Ray Sections
${bundle.sections.map((s) => `- \`${s.file}\` — ${s.summary}`).join('\n')}
`;

  const xrayJson = JSON.stringify(
    {
      slug: bundle.slug,
      name: bundle.name,
      componentsUsed: bundle.componentsUsed,
      sections: bundle.sections.map((s) => ({
        id: s.id,
        label: s.label,
        file: s.file,
        summary: s.summary,
        componentsUsed: s.componentsUsed,
      })),
    },
    null,
    2
  );

  const globalsCss = `@import "tailwindcss";

html, body {
  background: ${bundle.palette.background};
  color: ${bundle.palette.textPrimary};
  overflow-x: clip;
}
`;

  const layoutTsx = `import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: ${JSON.stringify(bundle.name)},
  description: ${JSON.stringify(bundle.tagline)},
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`;

  const appPageTsx = `import TemplatePage from '../TemplatePage';

export default function HomePage() {
  return <TemplatePage />;
}
`;

  const tsconfigJson = JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        lib: ['dom', 'dom.iterable', 'esnext'],
        strict: true,
        noEmit: true,
        module: 'esnext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        paths: { '@/*': ['./*'] },
      },
      include: ['**/*.ts', '**/*.tsx'],
    },
    null,
    2
  );

  await new Promise<void>((resolve, reject) => {
    const output = fs.createWriteStream(zipPath);
    const archive = new ZipArchive({ zlib: { level: 9 } });

    output.on('close', () => resolve());
    output.on('error', reject);
    archive.on('error', reject);

    archive.pipe(output);
    archive.append(pkgJson + '\n', { name: 'package.json' });
    archive.append(componentsJson + '\n', { name: 'components.json' });
    archive.append(readme, { name: 'README.md' });
    archive.append(bundle.promptMd, { name: 'PROMPT.md' });
    archive.append(xrayJson + '\n', { name: 'xray.json' });
    archive.append(tsconfigJson + '\n', { name: 'tsconfig.json' });
    archive.append("export default { output: 'export', images: { unoptimized: true } };\n", { name: 'next.config.ts' });
    archive.append("export default { plugins: { '@tailwindcss/postcss': {} } };\n", { name: 'postcss.config.mjs' });
    archive.append(globalsCss, { name: 'app/globals.css' });
    archive.append(layoutTsx, { name: 'app/layout.tsx' });
    archive.append(appPageTsx, { name: 'app/page.tsx' });
    archive.append(bundle.templatePageCode, { name: 'TemplatePage.tsx' });

    for (const sec of bundle.sections) {
      archive.append(sec.code, { name: sec.file });
    }

    void archive.finalize();
  });

  const stats = fs.statSync(zipPath);
  return { zipPath, bytes: stats.size };
}

export async function packageAndPublishSite(params: {
  bundle: GeneratedSiteBundle;
  writtenFiles: string[];
  verification: SiteVerificationResult;
  noPush?: boolean;
  noPr?: boolean;
}): Promise<{ entry: BotDraftEntry; zipPath: string; zipBytes: number }> {
  const { bundle, writtenFiles, verification, noPush, noPr } = params;
  const { zipPath, bytes: zipBytes } = await createTemplateZip(bundle);
  console.log(`[package-site] Built starter ZIP: ${path.relative(ROOT_DIR, zipPath)} (${zipBytes} bytes)`);

  const branch = `bot/template-${bundle.slug}`;
  const relDesktop = path.relative(ROOT_DIR, verification.desktop.screenshotPath).replace(/\\/g, '/');
  const relMobile = path.relative(ROOT_DIR, verification.mobile.screenshotPath).replace(/\\/g, '/');
  const relZip = path.relative(ROOT_DIR, zipPath).replace(/\\/g, '/');

  const scoreDisplay =
    verification.critique.evaluatedBy === 'gemini-vision'
      ? `${verification.critique.score}/10 (Gemini Vision)`
      : 'Unscored (GEMINI_API_KEY not set)';

  const prBody = `## Automated Website Template Draft: \`${bundle.name}\`

- **Style:** ${bundle.category}
- **Generator:** \`${bundle.generator}\`
- **Craft Score:** **${scoreDisplay}**
- **Preview Route:** \`/preview/templates/${bundle.slug}\`
- **X-Ray Detail Route:** \`/templates/${bundle.slug}\`
- **Starter Bundle:** \`/downloads/${bundle.slug}.zip\` (${zipBytes} bytes)
- **Embedded Pixel-Kit Components:** ${bundle.componentsUsed.map((c) => `\`${c}\``).join(', ')}

### Responsive Verification Gate
| Viewport | Dimensions | \`scrollWidth / innerWidth\` | Result |
| --- | --- | --- | --- |
| Desktop | 1440×900 | ${verification.desktop.scrollWidth} / ${verification.desktop.innerWidth} | ${verification.desktop.hasOverflow ? 'OVERFLOW' : 'PASS'} |
| Mobile | 390×844 | ${verification.mobile.scrollWidth} / ${verification.mobile.innerWidth} | ${verification.mobile.hasOverflow ? 'OVERFLOW' : 'PASS'} |
| Console / Page Errors | — | ${verification.consoleErrors.length + verification.pageErrors.length} | ${verification.consoleErrors.length + verification.pageErrors.length === 0 ? 'PASS' : 'FAIL'} |

### Screenshots
- Desktop: \`${relDesktop}\`
- Mobile: \`${relMobile}\`

${verification.critique.summary ? `> Vision Critique: ${verification.critique.summary}` : ''}
`;

  const entry: BotDraftEntry = {
    id: `template-${bundle.slug}`,
    kind: 'template',
    name: bundle.name,
    slug: bundle.slug,
    category: bundle.category,
    branch,
    previewUrl: `/preview/templates/${bundle.slug}`,
    downloadUrl: `/downloads/${bundle.slug}.zip`,
    craftScore: verification.critique.evaluatedBy === 'gemini-vision' ? verification.critique.score : null,
    craftEvaluator: verification.critique.evaluatedBy,
    generator: bundle.generator,
    verified: verification.ok,
    status: 'local-manifest',
    screenshots: [`/${relDesktop.replace(/^public\//, '')}`, `/${relMobile.replace(/^public\//, '')}`],
    metrics: {
      desktopOverflow: verification.desktop.hasOverflow,
      mobileOverflow: verification.mobile.hasOverflow,
      desktopScrollWidth: verification.desktop.scrollWidth,
      mobileScrollWidth: verification.mobile.scrollWidth,
      consoleErrors: verification.consoleErrors.length,
      zipBytes,
    },
    createdAt: new Date().toISOString(),
    summary: bundle.description,
  };

  upsertBotManifestEntry(entry);

  const pub = await publishBranchAndDraftPr({
    branch,
    commitMessage: `feat(templates): add ${bundle.name} (${bundle.slug}) via site-bot`,
    prTitle: `[site-bot] Add template ${bundle.name}`,
    prBody,
    filesToStage: [
      ...writtenFiles,
      relZip,
      relDesktop,
      relMobile,
      'public/bot-drafts.json',
      'public/llms.txt',
      'public/search-index.json',
    ],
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

  console.log(`[package-site] ${pub.note}`);
  return { entry, zipPath, zipBytes };
}
