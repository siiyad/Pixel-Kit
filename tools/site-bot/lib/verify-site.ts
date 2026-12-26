import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import {
  assertInsideRoot,
  BOT_PREVIEWS_DIR,
  ensureDir,
  ROOT_DIR,
  TEMPLATES_DIR,
} from '../../shared/env';
import { scoreScreenshotsWithVision } from '../../shared/gemini';
import { startStaticPreviewServer } from '../../shared/server';
import type {
  GeneratedSiteBundle,
  SiteVerificationResult,
  ViewportCheckResult,
} from '../../shared/types';

function runNodeScript(relativeScript: string, args: string[] = []): { ok: boolean; output: string } {
  try {
    const output = execFileSync(process.execPath, [path.join(ROOT_DIR, relativeScript), ...args], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    });
    return { ok: true, output };
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string; message?: string };
    return {
      ok: false,
      output: [e.stdout, e.stderr, e.message].filter(Boolean).join('\n').slice(-2500),
    };
  }
}

export function writeSiteFiles(bundle: GeneratedSiteBundle): { dir: string; files: string[] } {
  const dir = assertInsideRoot(path.join(TEMPLATES_DIR, bundle.slug));
  const sectionsDir = assertInsideRoot(path.join(dir, 'sections'));
  ensureDir(sectionsDir);

  const written: string[] = [];
  for (const sec of bundle.sections) {
    const target = assertInsideRoot(path.join(dir, sec.file));
    ensureDir(path.dirname(target));
    fs.writeFileSync(target, sec.code, 'utf8');
    written.push(path.relative(ROOT_DIR, target).replace(/\\/g, '/'));
  }

  const templatePagePath = assertInsideRoot(path.join(dir, 'TemplatePage.tsx'));
  fs.writeFileSync(templatePagePath, bundle.templatePageCode, 'utf8');
  written.push(path.relative(ROOT_DIR, templatePagePath).replace(/\\/g, '/'));

  const xrayJson = {
    slug: bundle.slug,
    name: bundle.name,
    componentsUsed: bundle.componentsUsed,
    generatedAt: bundle.createdAt,
    sections: bundle.sections.map((s) => ({
      id: s.id,
      label: s.label,
      file: s.file,
      summary: s.summary,
      componentsUsed: s.componentsUsed,
      code: s.code,
    })),
  };
  const xrayPath = assertInsideRoot(path.join(dir, 'xray.json'));
  fs.writeFileSync(xrayPath, JSON.stringify(xrayJson, null, 2) + '\n', 'utf8');
  written.push(path.relative(ROOT_DIR, xrayPath).replace(/\\/g, '/'));

  const metaJson = {
    slug: bundle.slug,
    name: bundle.name,
    tagline: bundle.tagline,
    category: bundle.category,
    description: bundle.description,
    accent: bundle.accent,
    palette: bundle.palette,
    fonts: bundle.fonts,
    componentsUsed: bundle.componentsUsed,
    generator: bundle.generator,
    createdAt: bundle.createdAt,
    sections: bundle.sections.map((s) => ({
      id: s.id,
      label: s.label,
      file: s.file,
      summary: s.summary,
    })),
  };
  const metaPath = assertInsideRoot(path.join(dir, 'meta.json'));
  fs.writeFileSync(metaPath, JSON.stringify(metaJson, null, 2) + '\n', 'utf8');
  written.push(path.relative(ROOT_DIR, metaPath).replace(/\\/g, '/'));

  const promptPath = assertInsideRoot(path.join(dir, 'prompt.md'));
  fs.writeFileSync(promptPath, bundle.promptMd, 'utf8');
  written.push(path.relative(ROOT_DIR, promptPath).replace(/\\/g, '/'));

  return { dir, files: written };
}

export async function verifySite(bundle: GeneratedSiteBundle): Promise<SiteVerificationResult> {
  const errors: string[] = [];
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  ensureDir(BOT_PREVIEWS_DIR);
  const desktopShot = path.join(BOT_PREVIEWS_DIR, `template-${bundle.slug}-desktop.png`);
  const mobileShot = path.join(BOT_PREVIEWS_DIR, `template-${bundle.slug}-mobile.png`);

  console.log(`[verify-site] Running build-registry.mjs for template "${bundle.slug}"...`);
  const regRes = runNodeScript('scripts/build-registry.mjs');
  if (!regRes.ok) errors.push(`prebuild failed:\n${regRes.output}`);

  if (errors.length === 0) {
    console.log(`[verify-site] Running tsc --noEmit...`);
    const tscRes = runNodeScript('node_modules/typescript/bin/tsc', ['--noEmit']);
    if (!tscRes.ok) errors.push(`TypeScript check failed:\n${tscRes.output}`);
  }

  if (errors.length === 0) {
    console.log(`[verify-site] Running Next.js static build...`);
    const buildRes = runNodeScript('node_modules/next/dist/bin/next', ['build']);
    if (!buildRes.ok) {
      errors.push(`Next.js build failed:\n${buildRes.output}`);
    } else {
      runNodeScript('scripts/fix-rsc-export.mjs');
    }
  }

  const defaultViewport = (vp: 'desktop' | 'mobile', width: number, height: number, screenshotPath: string): ViewportCheckResult => ({
    viewport: vp,
    width,
    height,
    scrollWidth: 0,
    innerWidth: width,
    hasOverflow: false,
    screenshotPath,
  });

  if (errors.length > 0) {
    return {
      ok: false,
      consoleErrors,
      pageErrors,
      desktop: defaultViewport('desktop', 1440, 900, desktopShot),
      mobile: defaultViewport('mobile', 390, 844, mobileShot),
      critique: {
        score: 0,
        passed: false,
        summary: 'Skipped Playwright verification because compile/build failed.',
        issues: errors,
        fixInstructions: 'Fix compile/build errors reported above.',
        evaluatedBy: 'skipped-no-api-key',
      },
      errors,
    };
  }

  const server = await startStaticPreviewServer();
  let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null;
  let desktop = defaultViewport('desktop', 1440, 900, desktopShot);
  let mobile = defaultViewport('mobile', 390, 844, mobileShot);

  try {
    browser = await chromium.launch({
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-webgl',
        '--enable-webgl2',
        '--ignore-gpu-blocklist',
        '--enable-unsafe-swiftshader',
      ],
    });

    const routeUrl = `${server.url}/preview/templates/${bundle.slug}`;

    // Desktop 1440x900
    const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const dPage = await dCtx.newPage();
    dPage.on('console', (msg) => {
      if (msg.type() === 'error' && !/favicon\.ico/i.test(msg.text())) consoleErrors.push(`[desktop] ${msg.text()}`);
    });
    dPage.on('pageerror', (err) => pageErrors.push(`[desktop] ${err.message}`));

    console.log(`[verify-site] Rendering Desktop (1440x900): ${routeUrl}`);
    await dPage.goto(routeUrl, { waitUntil: 'networkidle', timeout: 45000 });
    await dPage.waitForTimeout(450);
    // Jump instantaneously across sections so every whileInView reveal completes before fullPage screenshot
    await dPage.evaluate(async () => {
      const h = document.body.scrollHeight;
      for (let y = 0; y <= h; y += 500) {
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        await new Promise((r) => setTimeout(r, 180));
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
    await dPage.waitForTimeout(550);

    const dOverflow = await dPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    desktop = {
      viewport: 'desktop',
      width: 1440,
      height: 900,
      scrollWidth: dOverflow.scrollWidth,
      innerWidth: dOverflow.innerWidth,
      hasOverflow: dOverflow.scrollWidth > dOverflow.innerWidth,
      screenshotPath: desktopShot,
    };
    await dPage.screenshot({ path: desktopShot, fullPage: true, animations: 'allow' });
    await dCtx.close();

    // Mobile 390x844
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const mPage = await mCtx.newPage();
    mPage.on('console', (msg) => {
      if (msg.type() === 'error' && !/favicon\.ico/i.test(msg.text())) consoleErrors.push(`[mobile] ${msg.text()}`);
    });
    mPage.on('pageerror', (err) => pageErrors.push(`[mobile] ${err.message}`));

    console.log(`[verify-site] Rendering Mobile (390x844): ${routeUrl}`);
    await mPage.goto(routeUrl, { waitUntil: 'networkidle', timeout: 45000 });
    await mPage.waitForTimeout(450);
    await mPage.evaluate(async () => {
      const h = document.body.scrollHeight;
      for (let y = 0; y <= h; y += 450) {
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        await new Promise((r) => setTimeout(r, 180));
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
    await mPage.waitForTimeout(550);

    const mOverflow = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    mobile = {
      viewport: 'mobile',
      width: 390,
      height: 844,
      scrollWidth: mOverflow.scrollWidth,
      innerWidth: mOverflow.innerWidth,
      hasOverflow: mOverflow.scrollWidth > mOverflow.innerWidth,
      screenshotPath: mobileShot,
    };
    await mPage.screenshot({ path: mobileShot, fullPage: true, animations: 'allow' });
    await mCtx.close();

    console.log(
      `[verify-site] Overflow check: desktop=${desktop.scrollWidth}/${desktop.innerWidth} (${desktop.hasOverflow ? 'OVERFLOW' : 'OK'}), mobile=${mobile.scrollWidth}/${mobile.innerWidth} (${mobile.hasOverflow ? 'OVERFLOW' : 'OK'})`
    );

    if (consoleErrors.length > 0) errors.push(`Console errors: ${consoleErrors.join(' | ')}`);
    if (pageErrors.length > 0) errors.push(`Page errors: ${pageErrors.join(' | ')}`);
    if (desktop.hasOverflow) {
      errors.push(`Desktop horizontal overflow detected: scrollWidth=${desktop.scrollWidth} > innerWidth=${desktop.innerWidth}`);
    }
    if (mobile.hasOverflow) {
      errors.push(`Mobile horizontal overflow detected: scrollWidth=${mobile.scrollWidth} > innerWidth=${mobile.innerWidth}`);
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err));
  } finally {
    await browser?.close();
    await server.close();
  }

  const critique = await scoreScreenshotsWithVision(
    'template',
    bundle.name,
    [desktopShot, mobileShot],
    `Style: ${bundle.category}. Components: ${bundle.componentsUsed.join(', ')}. Desktop overflow: ${desktop.hasOverflow}, Mobile overflow: ${mobile.hasOverflow}.`
  );

  return {
    ok: errors.length === 0 && critique.passed,
    consoleErrors,
    pageErrors,
    desktop,
    mobile,
    critique,
    errors,
  };
}
