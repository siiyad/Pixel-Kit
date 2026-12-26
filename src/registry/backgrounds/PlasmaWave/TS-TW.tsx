'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface PlasmaWaveProps {
  colorA?: string;
  colorB?: string;
  colorC?: string;
  speed?: number;
  density?: number;
  intensity?: number;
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
uniform float uDensity;
uniform float uIntensity;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect * 2.0;
  vec2 m = (uMouse - 0.5) * aspect * 2.0;
  float t = uTime * uSpeed * 0.48;

  // Smooth magnetic warp field around cursor
  vec2 md = p - m;
  float mDist = length(md);
  p += (md / (mDist + 0.55)) * exp(-mDist * 1.1) * 0.28;

  // Progressive trigonometric domain warping for volumetric plasma sheets
  vec2 w = p * uDensity;
  for (int i = 0; i < 4; i++) {
    float fi = float(i) + 1.0;
    w.x += 0.36 / fi * sin(fi * 1.65 * w.y + t * (0.85 + fi * 0.14));
    w.y += 0.28 / fi * cos(fi * 1.45 * w.x - t * (0.62 + fi * 0.18));
  }

  vec3 col = vec3(0.022, 0.004, 0.056);

  // Layer 7 translucent plasma ribbons across depth
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float phase = fi * 0.88;
    float center =
      0.34 * sin(w.x * (1.15 + fi * 0.14) + t * (0.72 + fi * 0.08) + phase) +
      0.16 * cos(w.x * 2.3 - t * 0.55 + fi * 1.3);

    float dist = abs(w.y * 0.65 - center + (fi - 3.0) * 0.18);
    float core = exp(-dist * dist * (18.0 + fi * 2.0));
    float sheath = exp(-dist * 4.2) * 0.42;

    float blendAB = 0.5 + 0.5 * sin(w.x * 1.2 + phase + t * 0.4);
    float blendBC = 0.5 + 0.5 * cos(fi * 0.9 - t * 0.35 + w.y * 0.7);
    vec3 ribbonCol = mix(uColorA, uColorB, blendAB);
    ribbonCol = mix(ribbonCol, uColorC, blendBC * 0.68);

    float weight = 0.22 + 0.10 * sin(fi * 1.7 + t);
    col += ribbonCol * (core * 0.92 + sheath) * weight;
  }

  // Luminous plasma interference halo near pointer
  float pulse = 0.5 + 0.5 * sin(t * 2.0 - mDist * 3.0);
  col += mix(uColorB, uColorC, pulse) * exp(-mDist * 2.1) * 0.22;

  // Apply user gain and soft filmic tone-mapping
  col *= uIntensity;
  col = col / (1.0 + col * 0.45);

  float vig = smoothstep(1.52, 0.24, length((vUv - 0.5) * vec2(1.06, 1.04)));
  col *= mix(0.42, 1.04, vig);

  // Anti-banding fine film grain
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 89.3) - 0.5) * 0.022;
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

export function PlasmaWave({
  colorA = '#31107a',
  colorB = '#8b5cf6',
  colorC = '#22d3ee',
  speed = 1.0,
  density = 1.1,
  intensity = 1.05,
  interactive = true,
  className = '',
}: PlasmaWaveProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uColorA.value = parseHexToColor(colorA, '#31107a');
    p.uniforms.uColorB.value = parseHexToColor(colorB, '#8b5cf6');
    p.uniforms.uColorC.value = parseHexToColor(colorC, '#22d3ee');
    p.uniforms.uSpeed.value = speed;
    p.uniforms.uDensity.value = density;
    p.uniforms.uIntensity.value = intensity;
  }, [colorA, colorB, colorC, speed, density, intensity]);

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
    gl.clearColor(0.022, 0.004, 0.056, 1);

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
        uDensity: { value: density },
        uIntensity: { value: intensity },
        uColorA: { value: parseHexToColor(colorA, '#31107a') },
        uColorB: { value: parseHexToColor(colorB, '#8b5cf6') },
        uColorC: { value: parseHexToColor(colorC, '#22d3ee') },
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
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.075;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.075;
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

export default PlasmaWave;
