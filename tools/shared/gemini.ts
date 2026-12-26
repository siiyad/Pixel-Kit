import fs from 'node:fs';
import { GoogleGenAI, type Part } from '@google/genai';
import { getEnvConfig } from './env';
import type { VisionCritiqueResult } from './types';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function hasGeminiKey(): boolean {
  return Boolean(getEnvConfig().geminiApiKey);
}

function getClient(): { client: GoogleGenAI; model: string } {
  const { geminiApiKey, geminiModel } = getEnvConfig();
  if (!geminiApiKey) {
    throw new Error(
      'GEMINI_API_KEY is missing. Add GEMINI_API_KEY to .env (or pass --offline to run local procedural generation without Gemini).'
    );
  }
  return { client: new GoogleGenAI({ apiKey: geminiApiKey }), model: geminiModel };
}

export function fileToImagePart(filePath: string, mimeType = 'image/png'): Part {
  const data = fs.readFileSync(filePath).toString('base64');
  return {
    inlineData: {
      data,
      mimeType,
    },
  };
}

export async function generateJsonWithGemini<T>(
  prompt: string,
  systemInstruction: string,
  opts?: { images?: Part[]; maxAttempts?: number; temperature?: number }
): Promise<T> {
  const { client, model } = getClient();
  const maxAttempts = opts?.maxAttempts ?? 3;
  const contents: (string | Part)[] = [...(opts?.images ?? []), prompt];

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          temperature: opts?.temperature ?? 0.65,
        },
      });
      const text = response.text?.trim();
      if (!text) throw new Error('Gemini returned an empty response.');
      const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      return JSON.parse(cleaned) as T;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const retryable = /429|503|500|rate|overloaded|timeout|fetch failed/i.test(msg);
      if (!retryable || attempt === maxAttempts) break;
      await sleep(1200 * attempt * attempt);
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export async function scoreScreenshotsWithVision(
  kind: 'component' | 'template',
  name: string,
  screenshotPaths: string[],
  contextSummary: string
): Promise<VisionCritiqueResult> {
  if (!hasGeminiKey()) {
    return {
      score: 0,
      passed: true,
      summary: 'Skipped Gemini Vision scoring because GEMINI_API_KEY is not set in environment/.env.',
      issues: [],
      fixInstructions: '',
      evaluatedBy: 'skipped-no-api-key',
    };
  }

  const images = screenshotPaths
    .filter((p) => fs.existsSync(p))
    .map((p) => fileToImagePart(p, 'image/png'));

  const systemInstruction = `You are a Principal Creative Frontend & Motion Art Director auditing UI quality for Pixel-Kit (a React Bits-grade animated component & website template library).
Return STRICT JSON with keys:
- "score": integer 1 to 10 (10 = museum-grade shader/motion craft, crisp hierarchy, zero clipping/overflow, harmonious palette; < 8 means needs another refinement pass)
- "summary": concise 1-2 sentence assessment
- "issues": array of concrete visual, contrast, spacing, or motion flaws observed
- "fixInstructions": actionable code-level instructions to fix every issue`;

  const prompt =
    kind === 'component'
      ? `Inspect these 3 Playwright screenshots of animated React component "${name}" captured at t=100ms, t=900ms, and after pointer hover sweep.
Context: ${contextSummary}
Evaluate: visual richness, depth/lighting/anti-muddy gradients, framing inside the stage, legibility, and clear visual progression across t=100ms -> t=900ms -> hover.`
      : `Inspect these 2 full-page Playwright screenshots of website template "${name}" captured at Desktop (1440x900) and Mobile (390x844).
Context: ${contextSummary}
Evaluate: typography hierarchy, vertical spacing rhythm, WCAG AA contrast, visual polish of SVG diagrams/UI mocks, responsive stacking on mobile, and absence of awkward clipping or empty gaps.`;

  const result = await generateJsonWithGemini<{
    score: number;
    summary: string;
    issues?: string[];
    fixInstructions?: string;
  }>(prompt, systemInstruction, { images, temperature: 0.25 });

  const clampedScore = Math.max(1, Math.min(10, Math.round(Number(result.score) || 1)));
  return {
    score: clampedScore,
    passed: clampedScore >= 8,
    summary: String(result.summary || ''),
    issues: Array.isArray(result.issues) ? result.issues.map(String) : [],
    fixInstructions: String(result.fixInstructions || ''),
    evaluatedBy: 'gemini-vision',
  };
}
