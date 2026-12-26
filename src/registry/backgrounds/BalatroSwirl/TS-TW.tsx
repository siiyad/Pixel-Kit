'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface BalatroSwirlProps {
  colorA?: string;
  colorB?: string;
  colorC?: string;
  speed?: number;
  swirlTorque?: number;
  contrast?: number;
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
uniform float uSpeed;
uniform float uTorque;
uniform float uContrast;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect * 2.1;
  vec2 m = (uMouse - 0.5) * aspect * 1.4;
  float t = uTime * uSpeed * 0.42;

  // Vortex origin follows smoothed cursor gently
  vec2 uv = p - m * 0.28;
  float dist = length(uv);
  float angle = atan(uv.y, uv.x);

  // Hypnotic radial spin torque
  float twist = uTorque * 1.85 * (0.45 - dist) + t * 0.55;
  angle += twist;
  uv = vec2(cos(angle), sin(angle)) * (dist + 0.02);

  // Multi-pass fluid ink-in-water domain warp
  vec2 w = uv * 1.35;
  for (int i = 1; i <= 5; i++) {
    float fi = float(i);
    float s = 0.58 / fi;
    w.x += s * sin(fi * 2.05 * w.y + t * 0.95 + fi * 1.4);
    w.y += s * cos(fi * 1.85 * w.x - t * 0.82 + fi * 2.1);
  }

  float paint = length(w) * 0.82;
  float bandA = smoothstep(0.0, 1.0, pow(max(0.5 + 0.5 * sin(paint * 3.1 - t * 1.2), 0.0), uContrast));
  float bandB = smoothstep(0.0, 1.0, pow(max(0.5 + 0.5 * cos(paint * 2.4 + w.x * 1.1 + t * 0.7), 0.0), uContrast * 0.85));
  float inkVein = exp(-abs(sin(paint * 4.2 + w.y * 0.9)) * (4.0 + uContrast * 2.0));

  vec3 col = mix(uColorC * 0.22, uColorA, bandA);
  col = mix(col, uColorB, bandB * 0.88);
  col += mix(uColorB, vec3(0.95, 0.92, 1.0), 0.28) * inkVein * 0.36;

  // Soft swirling eye glow near vortex core
  float eye = exp(-dist * 2.6) * 0.28;
  col += mix(uColorA, uColorB, 0.5) * eye;

  // Soft filmic tone-map and gentle edge vignette
  col = col / (1.0 + col * 0.36);
  float vig = smoothstep(1.58, 0.24, length((vUv - 0.5) * vec2(1.06, 1.04)));
  col *= mix(0.42, 1.06, vig);

  // Subtle anti-banding grain
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 41.3) - 0.5) * 0.018;
  col = clamp(col + grain, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}`;

function parseHexToColor(hex: string, fallback: string): Color {
  try {
    return new Color(hex);
  } catch {
    return new Color(fallback);
  }
}

export function BalatroSwirl({
  colorA = '#7c3aed',
  colorB = '#ec4899',
  colorC = '#0f0728',
  speed = 0.95,
  swirlTorque = 1.4,
  contrast = 1.65,
  interactive = true,
  className = '',
}: BalatroSwirlProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uColorA.value = parseHexToColor(colorA, '#7c3aed');
    p.uniforms.uColorB.value = parseHexToColor(colorB, '#ec4899');
    p.uniforms.uColorC.value = parseHexToColor(colorC, '#0f0728');
    p.uniforms.uSpeed.value = speed;
    p.uniforms.uTorque.value = swirlTorque;
    p.uniforms.uContrast.value = contrast;
  }, [colorA, colorB, colorC, speed, swirlTorque, contrast]);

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
    gl.clearColor(0.024, 0.004, 0.058, 1);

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
        uTorque: { value: swirlTorque },
        uContrast: { value: contrast },
        uColorA: { value: parseHexToColor(colorA, '#7c3aed') },
        uColorB: { value: parseHexToColor(colorB, '#ec4899') },
        uColorC: { value: parseHexToColor(colorC, '#0f0728') },
      },
    });
    programRef.current = program;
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

export default BalatroSwirl;
