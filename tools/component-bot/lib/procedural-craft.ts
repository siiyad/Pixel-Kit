import type {
  CategorySlug,
  ComponentMeta,
  GeneratedComponentBundle,
} from '../../shared/types';
import { toKebabCase, toPascalCase } from '../../shared/types';

function buildOglSilkAuroraBundle(
  name: string,
  slug: string,
  concept: string,
  mode: 'mit' | 'create' | 'discover',
  repo?: string,
  sourcePath?: string,
  license?: string
): GeneratedComponentBundle {
  const cssClass = `pk-${slug}`;

  const vertexShader = `attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

  const fragmentShader = `precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uSpeed;
uniform float uScale;
uniform float uNoise;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = rot * p * 2.04 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 uv = (vUv - 0.5) * aspect * uScale;
  vec2 m = (uMouse - 0.5) * aspect;
  float t = uTime * uSpeed * 0.34;

  // Smooth pinch-free cursor deflection field
  vec2 delta = uv - m * 0.72;
  float distMouse = length(delta);
  vec2 push = (delta / (distMouse + 0.48)) * (0.24 * exp(-distMouse * 1.45));

  // Subtle low-amplitude domain warp for flowing liquid silk folds
  float w1 = fbm(uv * 0.95 + vec2(t * 0.45, -t * 0.25));
  float w2 = fbm(uv * 0.85 + vec2(-t * 0.32, t * 0.38) + 2.7);
  vec2 flow = uv + (vec2(w1, w2) - 0.5) * 0.62 + push;

  // Diagonal silk pleats rotated smoothly across the stage
  mat2 diag = mat2(0.84, -0.54, 0.54, 0.84);
  vec2 p = diag * flow;

  float foldA = 0.5 + 0.5 * sin(p.x * 2.8 + sin(p.y * 1.7 + t * 1.2) * 1.15 + t * 0.9);
  float foldB = 0.5 + 0.5 * sin(p.x * 4.1 - cos(p.y * 2.1 - t * 0.85) * 0.95 - t * 0.65);
  float sheen = pow(foldA, 2.2) * 0.68 + pow(foldB, 3.0) * 0.42;

  // Sweeping polar aurora curtain across mid-frame
  float curtainCenter = 0.14 * sin(uv.x * 1.8 + t * 1.1) + 0.08 * cos(uv.x * 3.1 - t * 0.7);
  float aurora = exp(-pow((uv.y - curtainCenter) * 2.1, 2.0)) * (0.45 + 0.55 * pow(foldA, 1.4));
  float crest = smoothstep(0.45, 0.98, foldA * 0.65 + foldB * 0.35) * aurora;
  float halo = exp(-distMouse * 2.2) * 0.28;

  vec3 base = vec3(0.024, 0.006, 0.058);
  vec3 col = base;
  col += uColorA * (sheen * 0.72 + 0.12);
  col = mix(col, uColorB, clamp(aurora * 0.74, 0.0, 0.88));
  col += uColorC * (crest * 0.62 + halo * 0.55);

  // Soft filmic tone-mapping to keep highlights silky with zero harsh clipping
  col = col / (1.0 + col * 0.38);

  // Edge vignette for legible foreground typography
  float vig = smoothstep(1.48, 0.22, length((vUv - 0.5) * vec2(1.12, 1.04)));
  col *= mix(0.42, 1.05, vig);

  // Micro film grain to eliminate 8-bit gradient banding
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * uNoise * 0.1;
  col = clamp(col + grain, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}`;

  const tsTw = `'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface ${name}Props {
  colorA?: string;
  colorB?: string;
  colorC?: string;
  speed?: number;
  scale?: number;
  noiseIntensity?: number;
  interactive?: boolean;
  className?: string;
}

const VERTEX_SHADER = \`${vertexShader}\`;

const FRAGMENT_SHADER = \`${fragmentShader}\`;

function parseHexToColor(hex: string, fallback: string): Color {
  try {
    return new Color(hex);
  } catch {
    return new Color(fallback);
  }
}

export function ${name}({
  colorA = '#4c1d95',
  colorB = '#7c3aed',
  colorC = '#38bdf8',
  speed = 1.0,
  scale = 1.35,
  noiseIntensity = 0.18,
  interactive = true,
  className = '',
}: ${name}Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new Renderer({
      alpha: false,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      webgl: 2,
    });
    const gl = renderer.gl;
    gl.clearColor(0.024, 0.004, 0.062, 1);

    const canvas = gl.canvas;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [Math.max(container.clientWidth, 1), Math.max(container.clientHeight, 1)] },
        uMouse: { value: [0.5, 0.5] },
        uSpeed: { value: speed },
        uScale: { value: scale },
        uNoise: { value: noiseIntensity },
        uColorA: { value: parseHexToColor(colorA, '#4c1d95') },
        uColorB: { value: parseHexToColor(colorB, '#7c3aed') },
        uColorC: { value: parseHexToColor(colorC, '#38bdf8') },
      },
    });
    const mesh = new Mesh(gl, { geometry, program });

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };

    const handleResize = () => {
      const w = Math.max(container.clientWidth || window.innerWidth, 1);
      const h = Math.max(container.clientHeight || 400, 1);
      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(w, h);
      program.uniforms.uResolution.value = [w, h];
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouseTarget.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      mouseTarget.y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    };

    const handlePointerLeave = () => {
      mouseTarget.x = 0.5;
      mouseTarget.y = 0.5;
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.08;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.08;
      program.uniforms.uTime.value = (now - start) * 0.001;
      program.uniforms.uMouse.value = [mouseCurrent.x, mouseCurrent.y];
      renderer.render({ scene: mesh });
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(start);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      program.remove();
      geometry.remove();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [colorA, colorB, colorC, speed, scale, noiseIntensity, interactive]);

  return (
    <div
      ref={containerRef}
      className={\`relative h-full w-full overflow-hidden \${className}\`}
      aria-hidden="true"
    />
  );
}

export default ${name};
`;

  const jsTw = `'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

const VERTEX_SHADER = \`${vertexShader}\`;

const FRAGMENT_SHADER = \`${fragmentShader}\`;

function parseHexToColor(hex, fallback) {
  try {
    return new Color(hex);
  } catch {
    return new Color(fallback);
  }
}

export function ${name}({
  colorA = '#4c1d95',
  colorB = '#7c3aed',
  colorC = '#38bdf8',
  speed = 1.0,
  scale = 1.35,
  noiseIntensity = 0.18,
  interactive = true,
  className = '',
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new Renderer({
      alpha: false,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      webgl: 2,
    });
    const gl = renderer.gl;
    gl.clearColor(0.024, 0.004, 0.062, 1);

    const canvas = gl.canvas;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [Math.max(container.clientWidth, 1), Math.max(container.clientHeight, 1)] },
        uMouse: { value: [0.5, 0.5] },
        uSpeed: { value: speed },
        uScale: { value: scale },
        uNoise: { value: noiseIntensity },
        uColorA: { value: parseHexToColor(colorA, '#4c1d95') },
        uColorB: { value: parseHexToColor(colorB, '#7c3aed') },
        uColorC: { value: parseHexToColor(colorC, '#38bdf8') },
      },
    });
    const mesh = new Mesh(gl, { geometry, program });

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };

    const handleResize = () => {
      const w = Math.max(container.clientWidth || window.innerWidth, 1);
      const h = Math.max(container.clientHeight || 400, 1);
      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(w, h);
      program.uniforms.uResolution.value = [w, h];
    };

    const handlePointerMove = (e) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouseTarget.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      mouseTarget.y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    };

    const handlePointerLeave = () => {
      mouseTarget.x = 0.5;
      mouseTarget.y = 0.5;
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now) => {
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.08;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.08;
      program.uniforms.uTime.value = (now - start) * 0.001;
      program.uniforms.uMouse.value = [mouseCurrent.x, mouseCurrent.y];
      renderer.render({ scene: mesh });
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(start);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      program.remove();
      geometry.remove();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [colorA, colorB, colorC, speed, scale, noiseIntensity, interactive]);

  return (
    <div
      ref={containerRef}
      className={\`relative h-full w-full overflow-hidden \${className}\`}
      aria-hidden="true"
    />
  );
}

export default ${name};
`;

  const css = `.${cssClass} {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #060010;
}

.${cssClass} canvas {
  display: block;
  width: 100%;
  height: 100%;
}
`;

  const tsCss = tsTw
    .replace(
      "import { useEffect, useRef } from 'react';",
      `import { useEffect, useRef } from 'react';\nimport './${name}.css';`
    )
    .replace(
      `className={\`relative h-full w-full overflow-hidden \${className}\`}`,
      `className={\`${cssClass} \${className}\`}`
    );

  const jsCss = jsTw
    .replace(
      "import { useEffect, useRef } from 'react';",
      `import { useEffect, useRef } from 'react';\nimport './${name}.css';`
    )
    .replace(
      `className={\`relative h-full w-full overflow-hidden \${className}\`}`,
      `className={\`${cssClass} \${className}\`}`
    );

  const meta: ComponentMeta = {
    name,
    slug,
    category: 'backgrounds',
    title: name.replace(/([a-z0-9])([A-Z])/g, '$1 $2'),
    description:
      concept.trim() ||
      'OGL WebGL2 domain-warped silk aurora shader with interactive pointer currents, specular ridges, and film grain.',
    dependencies: ['ogl'],
    stageHint: 'fill',
    defaults: {
      colorA: '#4c1d95',
      colorB: '#7c3aed',
      colorC: '#38bdf8',
      speed: 1.0,
      scale: 1.35,
      noiseIntensity: 0.18,
      interactive: true,
    },
    controls: [
      { key: 'colorA', label: 'Deep Fold Color', type: 'color' },
      { key: 'colorB', label: 'Aurora Ribbon', type: 'color' },
      { key: 'colorC', label: 'Specular Highlight', type: 'color' },
      { key: 'speed', label: 'Flow Speed', type: 'range', min: 0.2, max: 2.8, step: 0.1 },
      { key: 'scale', label: 'Wave Scale', type: 'range', min: 0.6, max: 2.6, step: 0.05 },
      { key: 'noiseIntensity', label: 'Film Grain', type: 'range', min: 0, max: 0.6, step: 0.02 },
      { key: 'interactive', label: 'Mouse Currents', type: 'boolean' },
    ],
    props: [
      { name: 'colorA', type: 'string', defaultValue: '"#4c1d95"', description: 'Base silk ribbon color.' },
      { name: 'colorB', type: 'string', defaultValue: '"#7c3aed"', description: 'Secondary polar aurora band color.' },
      { name: 'colorC', type: 'string', defaultValue: '"#38bdf8"', description: 'Specular crest and pointer halo accent.' },
      { name: 'speed', type: 'number', defaultValue: '1.0', description: 'Shader drift velocity multiplier.' },
      { name: 'scale', type: 'number', defaultValue: '1.35', description: 'Spatial frequency of the domain warp field.' },
      { name: 'noiseIntensity', type: 'number', defaultValue: '0.18', description: 'Fine anti-banding film grain amount.' },
      { name: 'interactive', type: 'boolean', defaultValue: 'true', description: 'Smoothly bends shader flow around pointer movement.' },
    ],
    usageTemplate: `import { ${name} } from '@/components/pixel-kit/${name}';\n\nexport function Example() {\n  return (\n    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl">\n      <${name}\n        colorA={{colorA}}\n        colorB={{colorB}}\n        colorC={{colorC}}\n        speed={{{speed}}}\n        scale={{{scale}}}\n        noiseIntensity={{{noiseIntensity}}}\n        interactive={{{interactive}}}\n      />\n    </div>\n  );\n}`,
    promptNotes:
      'Uses real OGL WebGL2 Triangle + Program + Mesh with domain-warped FBM GLSL fragment shader, DPR scaling capped at 2, ResizeObserver, smoothed uMouse uniform, prefers-reduced-motion respect, and full GPU resource + context disposal on unmount.',
    source: {
      mode,
      repo,
      path: sourcePath,
      license,
      generator: 'local-procedural',
      createdAt: new Date().toISOString(),
    },
  };

  const demo = `'use client';

import { ${name} } from './TS-TW';

export function ${name}Demo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <${name} colorA="#4c1d95" colorB="#7c3aed" colorC="#38bdf8" speed={1.0} scale={1.35} />
    </div>
  );
}
`;

  const promptMd = `# ${name} (Pixel-Kit OGL WebGL2 Shader)

${meta.description}

## Install
\`\`\`bash
npx shadcn@latest add @pixel-kit/${name}-TS-TW
\`\`\`

## Dependencies
- \`ogl\`

## Architecture Notes
- Full-screen OGL \`Triangle\` + \`Program\` + \`Mesh\` with domain-warped FBM GLSL shader.
- Mouse-reactive \`uMouse\` uniform with exponential smoothing.
- Caps DPR at 2, responds to \`ResizeObserver\`, honors \`prefers-reduced-motion\`, and frees GPU program/geometry + loses WebGL context cleanly on unmount.
`;

  return { meta, tsTw, jsTw, tsCss, jsCss, css, demo, promptMd };
}

function buildGsapTextBundle(
  name: string,
  slug: string,
  concept: string,
  mode: 'mit' | 'create' | 'discover',
  repo?: string,
  sourcePath?: string,
  license?: string
): GeneratedComponentBundle {
  const cssClass = `pk-${slug}`;
  const tsTw = `'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';

export interface ${name}Props {
  text?: string;
  duration?: number;
  stagger?: number;
  yOffset?: number;
  className?: string;
}

export function ${name}({
  text = 'Motion tuned with intent.',
  duration = 0.72,
  stagger = 0.028,
  yOffset = 28,
  className = '',
}: ${name}Props) {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.pk-char', {
        y: yOffset,
        opacity: 0,
        skewY: 6,
        duration,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: scopeRef, dependencies: [text, duration, stagger, yOffset], revertOnUpdate: true }
  );

  return (
    <div ref={scopeRef} className={\`inline-flex flex-wrap justify-center overflow-hidden \${className}\`} aria-label={text}>
      {text.split('').map((ch, idx) => (
        <span key={\`\${ch}-\${idx}\`} className="pk-char inline-block will-change-transform" aria-hidden="true">
          {ch === ' ' ? '\\u00A0' : ch}
        </span>
      ))}
    </div>
  );
}

export default ${name};
`;
  const jsTw = `'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';

export function ${name}({
  text = 'Motion tuned with intent.',
  duration = 0.72,
  stagger = 0.028,
  yOffset = 28,
  className = '',
}) {
  const scopeRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.pk-char', {
        y: yOffset,
        opacity: 0,
        skewY: 6,
        duration,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: scopeRef, dependencies: [text, duration, stagger, yOffset], revertOnUpdate: true }
  );

  return (
    <div ref={scopeRef} className={\`inline-flex flex-wrap justify-center overflow-hidden \${className}\`} aria-label={text}>
      {text.split('').map((ch, idx) => (
        <span key={\`\${ch}-\${idx}\`} className="pk-char inline-block will-change-transform" aria-hidden="true">
          {ch === ' ' ? '\\u00A0' : ch}
        </span>
      ))}
    </div>
  );
}

export default ${name};
`;
  const css = `.${cssClass} {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  overflow: hidden;
}

.${cssClass} .pk-char {
  display: inline-block;
  will-change: transform, opacity;
}
`;
  const tsCss = tsTw
    .replace("import { useRef } from 'react';", `import { useRef } from 'react';\nimport './${name}.css';`)
    .replace(`inline-flex flex-wrap justify-center overflow-hidden \${className}`, `${cssClass} \${className}`);
  const jsCss = jsTw
    .replace("import { useRef } from 'react';", `import { useRef } from 'react';\nimport './${name}.css';`)
    .replace(`inline-flex flex-wrap justify-center overflow-hidden \${className}`, `${cssClass} \${className}`);

  const meta: ComponentMeta = {
    name,
    slug,
    category: 'text-animations',
    title: name.replace(/([a-z0-9])([A-Z])/g, '$1 $2'),
    description: concept.trim() || 'GSAP useGSAP per-character elastic reveal with skew settling.',
    dependencies: ['gsap', '@gsap/react'],
    stageHint: 'default',
    defaults: { text: 'Motion tuned with intent.', duration: 0.72, stagger: 0.028, yOffset: 28 },
    controls: [
      { key: 'text', label: 'Headline', type: 'text' },
      { key: 'duration', label: 'Duration', type: 'range', min: 0.2, max: 1.6, step: 0.04, unit: 's' },
      { key: 'stagger', label: 'Stagger', type: 'range', min: 0.005, max: 0.08, step: 0.005, unit: 's' },
      { key: 'yOffset', label: 'Rise Offset', type: 'range', min: 8, max: 60, step: 2, unit: 'px' },
    ],
    props: [
      { name: 'text', type: 'string', defaultValue: '"Motion tuned with intent."', description: 'Text split into individual animated characters.' },
      { name: 'duration', type: 'number', defaultValue: '0.72', description: 'Per-character tween duration in seconds.' },
      { name: 'stagger', type: 'number', defaultValue: '0.028', description: 'Delay between characters in seconds.' },
      { name: 'yOffset', type: 'number', defaultValue: '28', description: 'Initial vertical displacement in pixels.' },
    ],
    usageTemplate: `import { ${name} } from '@/components/pixel-kit/${name}';\n\nexport function Example() {\n  return <${name} text={{text}} duration={{{duration}}} stagger={{{stagger}}} yOffset={{{yOffset}}} className="text-4xl font-bold text-white" />;\n}`,
    promptNotes: 'Uses @gsap/react useGSAP with scoped ref and automatic revertOnUpdate cleanup.',
    source: { mode, repo, path: sourcePath, license, generator: 'local-procedural', createdAt: new Date().toISOString() },
  };
  const demo = `'use client';\n\nimport { ${name} } from './TS-TW';\n\nexport function ${name}Demo() {\n  return <${name} className="text-4xl font-bold tracking-tight text-white" />;\n}\n`;
  const promptMd = `# ${name}\n\n${meta.description}\n\nDependencies: \`gsap\`, \`@gsap/react\`.\n`;
  return { meta, tsTw, jsTw, tsCss, jsCss, css, demo, promptMd };
}

function buildMotionInteractiveBundle(
  name: string,
  slug: string,
  category: CategorySlug,
  concept: string,
  mode: 'mit' | 'create' | 'discover',
  repo?: string,
  sourcePath?: string,
  license?: string
): GeneratedComponentBundle {
  const cssClass = `pk-${slug}`;
  const tsTw = `'use client';

import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { useRef, type PointerEvent } from 'react';

export interface ${name}Props {
  title?: string;
  subtitle?: string;
  glowColor?: string;
  tiltStrength?: number;
  className?: string;
}

export function ${name}({
  title = '${name.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}',
  subtitle = 'Spring-driven pointer physics & specular border glow.',
  glowColor = '#8b5cf6',
  tiltStrength = 10,
  className = '',
}: ${name}Props) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const px = useMotionValue(50);
  const py = useMotionValue(50);
  const rotX = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });
  const rotY = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate\`radial-gradient(260px circle at \${px}% \${py}%, \${glowColor}55, transparent 70%)\`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    px.set(nx * 100);
    py.set(ny * 100);
    rotY.set((nx - 0.5) * tiltStrength * 2);
    rotX.set(-(ny - 0.5) * tiltStrength * 2);
  };

  const onLeave = () => {
    rotX.set(0);
    rotY.set(0);
    px.set(50);
    py.set(50);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={\`relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/14 bg-[#0e0a1c]/90 p-7 text-left shadow-[0_24px_70px_rgba(0,0,0,0.45)] \${className}\`}
    >
      <motion.div
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 opacity-90"
        aria-hidden="true"
      />
      <div className="relative z-10 space-y-2.5">
        <div className="text-lg font-semibold text-white">{title}</div>
        <p className="text-sm leading-relaxed text-[#b7b1ce]">{subtitle}</p>
      </div>
    </motion.div>
  );
}

export default ${name};
`;
  const jsTw = tsTw
    .replace(/export interface[\s\S]*?\n\}\n\n/, '')
    .replace(/: \w+Props/, '')
    .replace(/, type PointerEvent/, '')
    .replace(/<HTMLDivElement \| null>/, '')
    .replace(/: PointerEvent<HTMLDivElement>/, '');

  const css = `.${cssClass} {
  position: relative;
  width: 100%;
  max-width: 24rem;
  overflow: hidden;
  border-radius: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(14, 10, 28, 0.9);
  padding: 1.75rem;
  color: #fff;
}
`;
  const tsCss = tsTw
    .replace("import { useRef, type PointerEvent } from 'react';", `import { useRef, type PointerEvent } from 'react';\nimport './${name}.css';`)
    .replace(
      `className={\`relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/14 bg-[#0e0a1c]/90 p-7 text-left shadow-[0_24px_70px_rgba(0,0,0,0.45)] \${className}\`}`,
      `className={\`${cssClass} \${className}\`}`
    );
  const jsCss = jsTw
    .replace("import { useRef } from 'react';", `import { useRef } from 'react';\nimport './${name}.css';`)
    .replace(
      `className={\`relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/14 bg-[#0e0a1c]/90 p-7 text-left shadow-[0_24px_70px_rgba(0,0,0,0.45)] \${className}\`}`,
      `className={\`${cssClass} \${className}\`}`
    );

  const meta: ComponentMeta = {
    name,
    slug,
    category,
    title: name.replace(/([a-z0-9])([A-Z])/g, '$1 $2'),
    description: concept.trim() || 'Spring-physics pointer tilt and radial spotlight surface.',
    dependencies: ['motion'],
    stageHint: 'default',
    defaults: {
      title: name.replace(/([a-z0-9])([A-Z])/g, '$1 $2'),
      subtitle: 'Spring-driven pointer physics & specular border glow.',
      glowColor: '#8b5cf6',
      tiltStrength: 10,
    },
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'glowColor', label: 'Glow Color', type: 'color' },
      { key: 'tiltStrength', label: 'Tilt Degrees', type: 'range', min: 2, max: 20, step: 1, unit: '°' },
    ],
    props: [
      { name: 'title', type: 'string', defaultValue: `"${name}"`, description: 'Primary surface heading.' },
      { name: 'subtitle', type: 'string', defaultValue: '"Spring-driven pointer physics..."', description: 'Supporting body text.' },
      { name: 'glowColor', type: 'string', defaultValue: '"#8b5cf6"', description: 'Radial spotlight accent hex.' },
      { name: 'tiltStrength', type: 'number', defaultValue: '10', description: 'Max 3D rotation angle in degrees.' },
    ],
    usageTemplate: `import { ${name} } from '@/components/pixel-kit/${name}';\n\nexport function Example() {\n  return <${name} title={{title}} glowColor={{glowColor}} tiltStrength={{{tiltStrength}}} />;\n}`,
    promptNotes: 'Uses motion/react useMotionValue, useSpring, and useMotionTemplate for 60fps GPU-composited pointer interactions.',
    source: { mode, repo, path: sourcePath, license, generator: 'local-procedural', createdAt: new Date().toISOString() },
  };
  const demo = `'use client';\n\nimport { ${name} } from './TS-TW';\n\nexport function ${name}Demo() {\n  return <${name} />;\n}\n`;
  const promptMd = `# ${name}\n\n${meta.description}\n\nDependencies: \`motion\`.\n`;
  return { meta, tsTw, jsTw, tsCss, jsCss, css, demo, promptMd };
}

export function generateProceduralComponent(params: {
  name: string;
  category: CategorySlug;
  concept: string;
  mode: 'mit' | 'create' | 'discover';
  repo?: string;
  sourcePath?: string;
  license?: string;
}): GeneratedComponentBundle {
  const name = toPascalCase(params.name);
  const slug = toKebabCase(name);
  if (params.category === 'backgrounds') {
    return buildOglSilkAuroraBundle(name, slug, params.concept, params.mode, params.repo, params.sourcePath, params.license);
  }
  if (params.category === 'text-animations') {
    return buildGsapTextBundle(name, slug, params.concept, params.mode, params.repo, params.sourcePath, params.license);
  }
  return buildMotionInteractiveBundle(name, slug, params.category, params.concept, params.mode, params.repo, params.sourcePath, params.license);
}
