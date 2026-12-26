import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { MASTER_REGISTRY_PATH, REGISTRY_DIR } from '../../shared/env';
import {
  toKebabCase,
  toPascalCase,
  type CategorySlug,
  type DesignBlueprint,
} from '../../shared/types';

function assertSafePublicUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`Unsupported reference URL protocol "${parsed.protocol}". Only http/https allowed.`);
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    throw new Error(`Refusing private/local reference host "${host}".`);
  }
  return parsed;
}

interface RegistryCandidate {
  name: string;
  slug: string;
  category: CategorySlug;
  defaults: Record<string, string | number | boolean>;
  createdAt?: string;
}

function loadVerifiedRegistryComponents(): RegistryCandidate[] {
  const seenNames = new Set<string>();
  const out: RegistryCandidate[] = [];

  if (fs.existsSync(MASTER_REGISTRY_PATH)) {
    try {
      const master = JSON.parse(fs.readFileSync(MASTER_REGISTRY_PATH, 'utf8')) as {
        items?: Array<{ name?: string }>;
      };
      for (const item of master.items || []) {
        if (!item.name) continue;
        seenNames.add(item.name.replace(/-(TS-TW|TS-CSS|JS-TW|JS-CSS)$/, ''));
      }
    } catch {
      // fall through
    }
  }

  const cats: CategorySlug[] = ['backgrounds', 'text-animations', 'components', 'animations', 'micro'];
  for (const cat of cats) {
    const dir = path.join(REGISTRY_DIR, cat);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      const metaPath = path.join(dir, entry, 'meta.json');
      if (!fs.existsSync(metaPath)) continue;
      if (seenNames.size > 0 && !seenNames.has(entry)) continue;
      try {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as {
          name: string;
          slug: string;
          category: CategorySlug;
          defaults?: Record<string, string | number | boolean>;
          source?: { createdAt?: string };
        };
        out.push({
          name: meta.name,
          slug: meta.slug,
          category: meta.category,
          defaults: meta.defaults || {},
          createdAt: meta.source?.createdAt,
        });
      } catch {
        // skip unreadable meta
      }
    }
  }
  return out;
}

export function selectRegistryComponents(
  preferredBackground?: string
): DesignBlueprint['selectedComponents'] {
  const all = loadVerifiedRegistryComponents();
  const picks: DesignBlueprint['selectedComponents'] = [];

  const backgrounds = all.filter((c) => c.category === 'backgrounds');
  let bg = preferredBackground
    ? backgrounds.find(
        (c) =>
          c.name.toLowerCase() === preferredBackground.toLowerCase() ||
          c.slug.toLowerCase() === preferredBackground.toLowerCase()
      )
    : undefined;
  if (!bg) {
    // Prefer newest generated background (e.g., VelvetAurora), otherwise Aurora/Silk
    bg =
      backgrounds
        .filter((b) => b.createdAt)
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))[0] ||
      backgrounds.find((b) => b.name === 'Aurora') ||
      backgrounds[0];
  }
  if (bg) picks.push({ ...bg, role: 'background' });

  const text = all.find((c) => c.name === 'SplitText') || all.find((c) => c.category === 'text-animations');
  if (text) picks.push({ ...text, role: 'text' });

  const bento =
    all.find((c) => c.name === 'MagicBento') ||
    all.find((c) => c.category === 'components') ||
    all.find((c) => c.name === 'SpotlightCard');
  if (bento) picks.push({ ...bento, role: 'interactive' });

  const anim = all.find((c) => c.name === 'SpotlightCard') || all.find((c) => c.category === 'animations');
  if (anim && !picks.some((p) => p.name === anim.name)) picks.push({ ...anim, role: 'animation' });

  const micro = all.find((c) => c.name === 'CopyCommandPill') || all.find((c) => c.category === 'micro');
  if (micro && !picks.some((p) => p.name === micro.name)) picks.push({ ...micro, role: 'micro' });

  return picks.slice(0, 5);
}

function rgbToHex(rgb: string): string | null {
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!m) return null;
  const toHex = (n: string) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
  return `#${toHex(m[1])}${toHex(m[2])}${toHex(m[3])}`;
}

function derivePaletteFromStyle(style: string): DesignBlueprint['palette'] {
  const lower = style.toLowerCase();
  if (/mono|devtools|terminal|slate|graphite|minimal/.test(lower)) {
    return {
      background: '#09090b',
      surface: '#111114',
      surfaceAlt: '#18181c',
      border: 'rgba(255,255,255,0.10)',
      textPrimary: '#fafafa',
      textMuted: '#a1a1aa',
      accent: '#e4e4e7',
      accentSecondary: '#38bdf8',
    };
  }
  if (/emerald|bio|climate|fintech|green/.test(lower)) {
    return {
      background: '#040a08',
      surface: '#0a1411',
      surfaceAlt: '#10201b',
      border: 'rgba(255,255,255,0.10)',
      textPrimary: '#f2fbf8',
      textMuted: '#9ab8ae',
      accent: '#10b981',
      accentSecondary: '#34d399',
    };
  }
  if (/amber|editorial|warm|luxury|copper/.test(lower)) {
    return {
      background: '#0c0907',
      surface: '#16110d',
      surfaceAlt: '#1f1812',
      border: 'rgba(255,255,255,0.10)',
      textPrimary: '#faf6f0',
      textMuted: '#b8a898',
      accent: '#f59e0b',
      accentSecondary: '#fb923c',
    };
  }
  return {
    background: '#060010',
    surface: '#0d0919',
    surfaceAlt: '#150f29',
    border: 'rgba(255,255,255,0.10)',
    textPrimary: '#ffffff',
    textMuted: '#a19cb8',
    accent: '#8b5cf6',
    accentSecondary: '#38bdf8',
  };
}

export async function extractDesignBlueprint(params: {
  slug: string;
  style: string;
  referenceUrl?: string;
  preferredBackground?: string;
}): Promise<DesignBlueprint> {
  const slug = toKebabCase(params.slug);
  const title = toPascalCase(slug).replace(/([a-z0-9])([A-Z])/g, '$1 $2');
  const palette = derivePaletteFromStyle(params.style);
  const fonts = {
    display: 'Plus Jakarta Sans',
    body: 'Inter',
    mono: 'JetBrains Mono',
  };
  let sectionHeights = [72, 760, 140, 620, 560, 540, 240];
  let maxContentWidth = 1152;
  let borderRadius = 20;
  let columns = 3;

  if (params.referenceUrl) {
    const safeUrl = assertSafePublicUrl(params.referenceUrl);
    console.log(`[extract-blueprint] Inspecting high-level layout metrics from ${safeUrl.origin}...`);
    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(safeUrl.toString(), { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForTimeout(600);

      // Extract ONLY high-level structural metrics (palette hexes, fonts, heights, columns) — never copy source/images/copy.
      const metrics = await page.evaluate(() => {
        const bodyStyle = window.getComputedStyle(document.body);
        const h1 = document.querySelector('h1');
        const h1Style = h1 ? window.getComputedStyle(h1) : bodyStyle;
        const sections = Array.from(document.querySelectorAll('section, header, footer')).slice(0, 10);
        const heights = sections.map((el) => Math.round(el.getBoundingClientRect().height)).filter((h) => h > 40);
        const gridCols = Array.from(document.querySelectorAll('[style*="grid"], main div'))
          .map((el) => window.getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length)
          .filter((n) => n >= 2 && n <= 4);
        const colors: string[] = [bodyStyle.backgroundColor, bodyStyle.color];
        for (const el of Array.from(document.querySelectorAll('h1, a, button')).slice(0, 12)) {
          const cs = window.getComputedStyle(el);
          colors.push(cs.backgroundColor, cs.color);
        }
        const radiusVal = parseInt(h1Style.borderRadius || '20', 10);
        return {
          bodyBg: bodyStyle.backgroundColor,
          bodyColor: bodyStyle.color,
          displayFont: h1Style.fontFamily.split(',')[0].replace(/['"]/g, '').trim(),
          bodyFont: bodyStyle.fontFamily.split(',')[0].replace(/['"]/g, '').trim(),
          heights,
          maxCols: gridCols.length ? Math.max(...gridCols) : 3,
          colors,
          radius: Number.isFinite(radiusVal) && radiusVal > 0 ? Math.min(32, radiusVal) : 20,
        };
      });

      const parsedBg = rgbToHex(metrics.bodyBg);
      if (parsedBg && parsedBg !== '#000000') {
        palette.background = parsedBg;
      }
      if (metrics.displayFont) fonts.display = metrics.displayFont;
      if (metrics.bodyFont) fonts.body = metrics.bodyFont;
      if (metrics.heights.length >= 3) sectionHeights = metrics.heights;
      columns = metrics.maxCols;
      borderRadius = metrics.radius;
      maxContentWidth = 1200;
    } catch (err) {
      console.warn(
        `[extract-blueprint] Could not reach reference URL (${err instanceof Error ? err.message : String(err)}); falling back to style tokens.`
      );
    } finally {
      await browser.close();
    }
  }

  const selectedComponents = selectRegistryComponents(params.preferredBackground);
  console.log(
    `[extract-blueprint] Selected ${selectedComponents.length} Pixel-Kit registry component(s): ${selectedComponents.map((c) => `${c.name} (${c.role})`).join(', ')}`
  );

  const brandName = title || 'Vektor';
  return {
    slug,
    title,
    style: params.style,
    referenceUrl: params.referenceUrl,
    palette,
    fonts,
    spacing: {
      sectionPaddingY: 88,
      maxContentWidth,
      borderRadius,
      columns,
    },
    sectionHeights,
    selectedComponents,
    brandCopy: {
      brandName,
      tagline: `${params.style} landing template composed with Pixel-Kit shaders and modular X-Ray sections.`,
      heroBadge: 'Composable Infrastructure · Static Edge Ready',
      heroHeadline: 'Ship resilient interfaces at global edge speed.',
      heroSubcopy:
        'A high-precision product surface built with modular sections, GPU-friendly WebGL shaders, and zero-runtime bloat.',
      primaryCta: 'Start Building',
      secondaryCta: 'Explore Docs',
      domain: `hello@${slug}.example`,
    },
  };
}
