'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface DitherNoiseProps {
  darkColor?: string;
  midColor?: string;
  accentColor?: string;
  pixelScale?: number;
  speed?: number;
  colorLevels?: number;
  interactive?: boolean;
  className?: string;
}

const VERTEX_SHADER = `attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uPixelScale;
uniform float uSpeed;
uniform float uLevels;
uniform vec3 uDarkColor;
uniform vec3 uMidColor;
uniform vec3 uAccentColor;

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
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(2.3, 4.7);
    a *= 0.5;
  }
  return v;
}

// Analytical 2x2 Bayer helper for WebGL1-safe recursive 4x4 ordered dithering
float bayer2(vec2 a) {
  vec2 m = mod(floor(a), 2.0);
  return fract(dot(m, vec2(0.5, 0.25)) + 0.5 * m.x * m.y);
}

float bayer4(vec2 pos) {
  vec2 p = mod(floor(pos), 4.0);
  return bayer2(p * 0.5) * 0.25 + bayer2(p) * 0.75;
}

void main() {
  float scale = max(uPixelScale, 1.0);
  vec2 pxCoord = floor(gl_FragCoord.xy / scale);
  vec2 snappedUv = (pxCoord * scale) / max(uResolution, vec2(1.0));
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (snappedUv - 0.5) * aspect * 2.4;
  vec2 m = (uMouse - 0.5) * aspect * 2.4;
  float t = uTime * uSpeed * 0.45;

  // Domain-warped wave scalar field deflected softly around cursor
  float cursorDist = length(p - m);
  vec2 push = (p - m) / (cursorDist + 0.6) * exp(-cursorDist * 1.4) * 0.42;
  vec2 q = p + push;

  float w1 = fbm(q + vec2(t * 0.5, -t * 0.35));
  float w2 = fbm(q * 1.15 + vec2(-t * 0.28, t * 0.42) + w1 * 1.4);
  float wave = 0.5 + 0.5 * sin(q.y * 2.2 + w2 * 4.2 + t * 0.9);
  float field = clamp(mix(w2, wave, 0.48) + exp(-cursorDist * 2.1) * 0.22, 0.0, 1.0);

  // Crisp edge vignette prior to Bayer quantization
  float vig = smoothstep(1.65, 0.35, length((snappedUv - 0.5) * vec2(1.05, 1.02)));
  field *= mix(0.28, 1.02, vig);

  // Ordered Bayer 4x4 threshold dithering quantization
  float threshold = bayer4(pxCoord) - 0.5;
  float levels = max(uLevels, 2.0);
  float qVal = floor(clamp(field + threshold / levels, 0.0, 0.999) * levels) / (levels - 1.0);

  vec3 col = mix(uDarkColor, uMidColor, smoothstep(0.0, 0.62, qVal));
  col = mix(col, uAccentColor, smoothstep(0.54, 1.0, qVal));

  gl_FragColor = vec4(col, 1.0);
}`;

function parseHexToColor(hex: string, fallback: string): Color {
  try {
    return new Color(hex);
  } catch {
    return new Color(fallback);
  }
}

export function DitherNoise({
  darkColor = '#060010',
  midColor = '#5b21b6',
  accentColor = '#38bdf8',
  pixelScale = 3,
  speed = 0.95,
  colorLevels = 4,
  interactive = true,
  className = '',
}: DitherNoiseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uDarkColor.value = parseHexToColor(darkColor, '#060010');
    p.uniforms.uMidColor.value = parseHexToColor(midColor, '#5b21b6');
    p.uniforms.uAccentColor.value = parseHexToColor(accentColor, '#38bdf8');
    p.uniforms.uPixelScale.value = pixelScale;
    p.uniforms.uSpeed.value = speed;
    p.uniforms.uLevels.value = colorLevels;
  }, [darkColor, midColor, accentColor, pixelScale, speed, colorLevels]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new Renderer({
      alpha: false,
      antialias: false,
      dpr: 1,
      webgl: 2,
    });
    const gl = renderer.gl;
    gl.clearColor(0.024, 0.0, 0.062, 1);

    const canvas = gl.canvas;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.imageRendering = 'pixelated';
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
        uPixelScale: { value: pixelScale },
        uSpeed: { value: speed },
        uLevels: { value: colorLevels },
        uDarkColor: { value: parseHexToColor(darkColor, '#060010') },
        uMidColor: { value: parseHexToColor(midColor, '#5b21b6') },
        uAccentColor: { value: parseHexToColor(accentColor, '#38bdf8') },
      },
    });
    programRef.current = program;
    const mesh = new Mesh(gl, { geometry, program });

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };

    const handleResize = () => {
      const w = Math.max(container.clientWidth || window.innerWidth, 1);
      const h = Math.max(container.clientHeight || 400, 1);
      renderer.setSize(w, h);
      program.uniforms.uResolution.value = [w, h];
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactiveRef.current) return;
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
      programRef.current = null;
      program.remove();
      geometry.remove();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}

export default DitherNoise;
