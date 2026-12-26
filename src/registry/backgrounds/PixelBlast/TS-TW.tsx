'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface PixelBlastProps {
  baseColor?: string;
  blastColor?: string;
  accentColor?: string;
  pixelSize?: number;
  speed?: number;
  blastRadius?: number;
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
uniform vec3 uBlast0;
uniform vec3 uBlast1;
uniform vec3 uBlast2;
uniform vec3 uBlast3;
uniform vec3 uBlast4;
uniform vec3 uBlast5;
uniform float uPixelSize;
uniform float uSpeed;
uniform float uBlastRadius;
uniform vec3 uBaseColor;
uniform vec3 uBlastColor;
uniform vec3 uAccentColor;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float roundedSquareSdf(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float blastWave(vec2 cellPos, vec3 blast, float aspectX) {
  float age = uTime - blast.z;
  if (age < 0.0 || age > 2.8) return 0.0;
  vec2 origin = (blast.xy - 0.5) * vec2(aspectX, 1.0);
  float dist = length(cellPos - origin);
  float radius = age * 0.62 * uBlastRadius;
  float thickness = 0.08 + age * 0.04;
  float ring = exp(-pow((dist - radius) / max(thickness, 0.02), 2.0));
  float decay = exp(-age * 1.15);
  return ring * decay;
}

void main() {
  float aspectX = uResolution.x / max(uResolution.y, 1.0);
  float cellPx = max(uPixelSize, 6.0);
  vec2 gridCount = max(floor(uResolution / cellPx), vec2(1.0));
  vec2 gv = vUv * gridCount;
  vec2 id = floor(gv);
  vec2 local = fract(gv) - 0.5;

  vec2 cellUv = (id + 0.5) / gridCount;
  vec2 cellPos = (cellUv - 0.5) * vec2(aspectX, 1.0);
  vec2 mousePos = (uMouse - 0.5) * vec2(aspectX, 1.0);

  float t = uTime * uSpeed;
  float n = hash(id);
  float breathe = 0.5 + 0.5 * sin(t * (1.2 + n * 1.6) + n * 24.0 + cellPos.x * 3.0 - cellPos.y * 2.2);

  // Sum expanding shockwaves from 6-slot GPU ring buffer
  float shock = 0.0;
  shock += blastWave(cellPos, uBlast0, aspectX);
  shock += blastWave(cellPos, uBlast1, aspectX);
  shock += blastWave(cellPos, uBlast2, aspectX);
  shock += blastWave(cellPos, uBlast3, aspectX);
  shock += blastWave(cellPos, uBlast4, aspectX);
  shock += blastWave(cellPos, uBlast5, aspectX);
  shock = clamp(shock, 0.0, 1.4);

  // Smooth cursor proximity illumination
  float hoverGlow = exp(-length(cellPos - mousePos) * 4.2) * 0.85;

  float energy = clamp(breathe * 0.24 + hoverGlow * 0.45 + shock * 0.95, 0.0, 1.0);
  float halfBox = mix(0.20, 0.44, clamp(energy * 0.95, 0.0, 1.0));
  float d = roundedSquareSdf(local, vec2(halfBox), 0.09);
  float tileMask = 1.0 - smoothstep(0.0, 0.08, d);

  vec3 bg = vec3(0.022, 0.004, 0.052);
  vec3 tileColor = mix(uBaseColor * 0.65, uAccentColor, smoothstep(0.18, 0.68, breathe * 0.45 + hoverGlow * 0.7));
  tileColor = mix(tileColor, uBlastColor, clamp(shock * 0.9, 0.0, 1.0));
  tileColor += vec3(0.95, 0.94, 1.0) * pow(clamp(shock, 0.0, 1.0), 2.5) * 0.55;

  vec3 col = mix(bg, tileColor * (0.28 + energy * 1.15), tileMask);

  // Edge vignette
  float vig = smoothstep(1.48, 0.24, length((vUv - 0.5) * vec2(1.06, 1.04)));
  col *= mix(0.45, 1.04, vig);

  col = col / (1.0 + col * 0.34);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function parseHexToColor(hex: string, fallback: string): Color {
  try {
    return new Color(hex);
  } catch {
    return new Color(fallback);
  }
}

export function PixelBlast({
  baseColor = '#31107a',
  blastColor = '#38bdf8',
  accentColor = '#8b5cf6',
  pixelSize = 18,
  speed = 1.0,
  blastRadius = 1.1,
  interactive = true,
  className = '',
}: PixelBlastProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uBaseColor.value = parseHexToColor(baseColor, '#31107a');
    p.uniforms.uBlastColor.value = parseHexToColor(blastColor, '#38bdf8');
    p.uniforms.uAccentColor.value = parseHexToColor(accentColor, '#8b5cf6');
    p.uniforms.uPixelSize.value = pixelSize;
    p.uniforms.uSpeed.value = speed;
    p.uniforms.uBlastRadius.value = blastRadius;
  }, [baseColor, blastColor, accentColor, pixelSize, speed, blastRadius]);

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
    gl.clearColor(0.022, 0.004, 0.052, 1);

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
        uBlast0: { value: [0.35, 0.55, 0.0] },
        uBlast1: { value: [0.68, 0.42, -10] },
        uBlast2: { value: [0.5, 0.5, -10] },
        uBlast3: { value: [0.5, 0.5, -10] },
        uBlast4: { value: [0.5, 0.5, -10] },
        uBlast5: { value: [0.5, 0.5, -10] },
        uPixelSize: { value: pixelSize },
        uSpeed: { value: speed },
        uBlastRadius: { value: blastRadius },
        uBaseColor: { value: parseHexToColor(baseColor, '#31107a') },
        uBlastColor: { value: parseHexToColor(blastColor, '#38bdf8') },
        uAccentColor: { value: parseHexToColor(accentColor, '#8b5cf6') },
      },
    });
    programRef.current = program;
    const mesh = new Mesh(gl, { geometry, program });

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };
    const blastKeys = ['uBlast0', 'uBlast1', 'uBlast2', 'uBlast3', 'uBlast4', 'uBlast5'] as const;
    let blastIdx = 1;
    let currentTime = 0;
    let lastDragBlast = 0;
    let pointerDown = false;
    let nextAutoPulse = 1.9;

    const triggerBlast = (nx: number, ny: number) => {
      program.uniforms[blastKeys[blastIdx]].value = [nx, ny, currentTime];
      blastIdx = (blastIdx + 1) % blastKeys.length;
    };

    const handleResize = () => {
      const w = Math.max(container.clientWidth || window.innerWidth, 1);
      const h = Math.max(container.clientHeight || 400, 1);
      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(w, h);
      program.uniforms.uResolution.value = [w, h];
    };

    const coordsFromEvent = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
        y: Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height)),
      };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactiveRef.current) return;
      const c = coordsFromEvent(e);
      if (!c) return;
      mouseTarget.x = c.x;
      mouseTarget.y = c.y;
      if ((pointerDown || currentTime - lastDragBlast > 0.24) && currentTime - lastDragBlast > 0.14) {
        triggerBlast(c.x, c.y);
        lastDragBlast = currentTime;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!interactiveRef.current) return;
      pointerDown = true;
      const c = coordsFromEvent(e);
      if (c) {
        triggerBlast(c.x, c.y);
        lastDragBlast = currentTime;
      }
    };

    const handlePointerUp = () => {
      pointerDown = false;
    };

    const handlePointerLeave = () => {
      pointerDown = false;
      mouseTarget.x = 0.5;
      mouseTarget.y = 0.5;
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      currentTime = (now - start) * 0.001;
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.12;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.12;

      if (!prefersReduced && currentTime > nextAutoPulse) {
        triggerBlast(0.28 + Math.sin(currentTime * 0.7) * 0.22 + 0.22, 0.35 + Math.cos(currentTime * 0.55) * 0.18 + 0.15);
        nextAutoPulse = currentTime + 2.4;
      }

      program.uniforms.uTime.value = currentTime;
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
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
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
      className={`relative h-full w-full cursor-crosshair overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}

export default PixelBlast;
