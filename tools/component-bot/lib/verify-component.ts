import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import {
  assertInsideRoot,
  BOT_PREVIEWS_DIR,
  ensureDir,
  REGISTRY_DIR,
  ROOT_DIR,
} from '../../shared/env';
import { scoreScreenshotsWithVision } from '../../shared/gemini';
import { computePngVariance, diffPngFiles } from '../../shared/png-diff';
import { startStaticPreviewServer } from '../../shared/server';
import type {
  ComponentVerificationResult,
  GeneratedComponentBundle,
  MotionDiffMetrics,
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

export function writeComponentFiles(bundle: GeneratedComponentBundle): { dir: string; files: string[] } {
  const { name, category } = bundle.meta;
  const dir = assertInsideRoot(path.join(REGISTRY_DIR, category, name));
  ensureDir(dir);

  const fileMap: Record<string, string> = {
    'TS-TW.tsx': bundle.tsTw,
    'JS-TW.jsx': bundle.jsTw,
    'TS-CSS.tsx': bundle.tsCss,
    'JS-CSS.jsx': bundle.jsCss,
    [`${name}.css`]: bundle.css,
    'meta.json': JSON.stringify(bundle.meta, null, 2) + '\n',
    'demo.tsx': bundle.demo,
    'prompt.md': bundle.promptMd,
  };

  const written: string[] = [];
  for (const [filename, content] of Object.entries(fileMap)) {
    const target = assertInsideRoot(path.join(dir, filename));
    fs.writeFileSync(target, content, 'utf8');
    written.push(path.relative(ROOT_DIR, target).replace(/\\/g, '/'));
  }
  return { dir, files: written };
}

export async function verifyComponent(bundle: GeneratedComponentBundle): Promise<ComponentVerificationResult> {
  const { name, slug, category, description } = bundle.meta;
  const errors: string[] = [];
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  ensureDir(BOT_PREVIEWS_DIR);
  const t100Path = path.join(BOT_PREVIEWS_DIR, `component-${slug}-t100.png`);
  const t900Path = path.join(BOT_PREVIEWS_DIR, `component-${slug}-t900.png`);
  const hoverPath = path.join(BOT_PREVIEWS_DIR, `component-${slug}-hover.png`);

  // 1. Run prebuild (registry generation + src/generated/index)
  console.log(`[verify-component] Running build-registry.mjs for ${name}...`);
  const regRes = runNodeScript('scripts/build-registry.mjs');
  if (!regRes.ok) {
    errors.push(`prebuild failed:\n${regRes.output}`);
  }

  // 2. Run strict TypeScript check (tsc --noEmit)
  if (errors.length === 0) {
    console.log(`[verify-component] Running tsc --noEmit...`);
    const tscRes = runNodeScript('node_modules/typescript/bin/tsc', ['--noEmit']);
    if (!tscRes.ok) {
      errors.push(`TypeScript check failed:\n${tscRes.output}`);
    }
  }

  // 3. Build static export so /docs/<category>/<slug> reflects the exact Cloudflare Pages bundle
  if (errors.length === 0) {
    console.log(`[verify-component] Running Next.js static build...`);
    const buildRes = runNodeScript('node_modules/next/dist/bin/next', ['build']);
    if (!buildRes.ok) {
      errors.push(`Next.js build failed:\n${buildRes.output}`);
    } else {
      runNodeScript('scripts/fix-rsc-export.mjs');
    }
  }

  if (errors.length > 0) {
    return {
      ok: false,
      consoleErrors,
      pageErrors,
      motion: null,
      screenshots: { t100: t100Path, t900: t900Path, hover: hoverPath },
      critique: {
        score: 0,
        passed: false,
        summary: 'Skipped Playwright verification because compile/build failed.',
        issues: errors,
        fixInstructions: 'Fix all TypeScript or build errors reported above.',
        evaluatedBy: 'skipped-no-api-key',
      },
      errors,
    };
  }

  // 4. Start ephemeral preview server + Playwright visual/motion verification
  const server = await startStaticPreviewServer();
  let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null;
  let motion: MotionDiffMetrics | null = null;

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
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore harmless favicon 404s if any
        if (!/favicon\.ico/i.test(text)) consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const routeUrl = `${server.url}/docs/${category}/${slug}`;
    console.log(`[verify-component] Opening ${routeUrl} in headless Chromium...`);
    await page.goto(routeUrl, { waitUntil: 'networkidle', timeout: 45000 });

    // Locate the live preview stage container (rounded-3xl stage holding RegistryPreview)
    const stage = page.locator('.pk-stage-grid').first();
    await stage.waitFor({ state: 'visible', timeout: 15000 });
    await stage.scrollIntoViewIfNeeded();

    const box = await stage.boundingBox();
    if (!box || box.width < 200 || box.height < 200) {
      throw new Error(`Preview stage bounding box too small or missing: ${JSON.stringify(box)}`);
    }

    // t=100ms capture
    await page.waitForTimeout(100);
    await stage.screenshot({ path: t100Path, animations: 'allow' });

    // t=900ms capture (800ms elapsed)
    await page.waitForTimeout(800);
    await stage.screenshot({ path: t900Path, animations: 'allow' });

    // Synthetic hover sweep across stage for interactive response proof
    const startX = box.x + box.width * 0.22;
    const endX = box.x + box.width * 0.82;
    const startY = box.y + box.height * 0.3;
    const endY = box.y + box.height * 0.72;
    await page.mouse.move(startX, startY);
    await page.waitForTimeout(120);
    await page.mouse.move((startX + endX) / 2, (startY + endY) / 2, { steps: 10 });
    await page.waitForTimeout(180);
    await page.mouse.move(endX, endY, { steps: 12 });
    await page.waitForTimeout(300);
    await stage.screenshot({ path: hoverPath, animations: 'allow' });

    const variance = computePngVariance(t900Path);
    const diffTime = diffPngFiles(t100Path, t900Path, 6);
    const diffHover = diffPngFiles(t900Path, hoverPath, 6);
    const animated = diffTime.diffPercent > 0.05 || diffHover.diffPercent > 0.05;

    motion = {
      t100VsT900DiffPercent: diffTime.diffPercent,
      t900VsHoverDiffPercent: diffHover.diffPercent,
      t100VsT900ChangedPixels: diffTime.changedPixels,
      t900VsHoverChangedPixels: diffHover.changedPixels,
      totalPixels: diffTime.totalPixels,
      stageWidth: Math.round(box.width),
      stageHeight: Math.round(box.height),
      nonBlankVariance: Number(variance.toFixed(2)),
      animated,
    };

    console.log(
      `[verify-component] Motion proof: variance=${motion.nonBlankVariance}, t100->t900=${motion.t100VsT900DiffPercent}%, t900->hover=${motion.t900VsHoverDiffPercent}%, animated=${motion.animated}`
    );

    if (consoleErrors.length > 0) errors.push(`Console errors: ${consoleErrors.join(' | ')}`);
    if (pageErrors.length > 0) errors.push(`Page errors: ${pageErrors.join(' | ')}`);
    if (motion.nonBlankVariance < 1.5) errors.push(`Preview stage looks blank/flat (luma variance ${motion.nonBlankVariance}).`);
    if (!motion.animated) {
      errors.push(
        `No animation or hover reaction detected (t100->t900=${motion.t100VsT900DiffPercent}%, t900->hover=${motion.t900VsHoverDiffPercent}%).`
      );
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err));
  } finally {
    await browser?.close();
    await server.close();
  }

  // 5. Gemini Vision craft scoring (1-10)
  const critique = await scoreScreenshotsWithVision(
    'component',
    name,
    [t100Path, t900Path, hoverPath],
    `Category: ${category}. Description: ${description}. Motion metrics: ${JSON.stringify(motion)}.`
  );

  const ok = errors.length === 0 && critique.passed;
  return {
    ok,
    consoleErrors,
    pageErrors,
    motion,
    screenshots: { t100: t100Path, t900: t900Path, hover: hoverPath },
    critique,
    errors,
  };
}
