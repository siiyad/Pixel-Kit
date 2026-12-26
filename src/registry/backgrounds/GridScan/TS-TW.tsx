'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface GridScanProps {
  gridColor?: string;
  scanColor?: string;
  gridScale?: number;
  scanSpeed?: number;
  glowIntensity?: number;
  showReticle?: boolean;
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
uniform float uGridScale;
uniform float uScanSpeed;
uniform float uGlow;
uniform float uShowReticle;
uniform vec3 uGridColor;
uniform vec3 uScanColor;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float lineGrid(vec2 uv, float thickness) {
  vec2 f = abs(fract(uv - 0.5) - 0.5);
  float lx = 1.0 - smoothstep(0.0, thickness, f.x);
  float ly = 1.0 - smoothstep(0.0, thickness, f.y);
  return max(lx, ly);
}

float cornerBracket(vec2 p, vec2 size, float stroke) {
  vec2 a = abs(p) - size;
  float box = max(abs(a.x), abs(a.y));
  float outer = 1.0 - smoothstep(stroke, stroke + 0.004, abs(max(a.x, a.y)));
  float cornerCut = step(size.x * 0.48, abs(p.x)) + step(size.y * 0.48, abs(p.y));
  return outer * clamp(cornerCut, 0.0, 1.0) * step(box, 0.02);
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect;
  vec2 m = (uMouse - 0.5) * aspect;
  float t = uTime * uScanSpeed;

  // Base architectural dark obsidian plane
  vec3 col = vec3(0.022, 0.006, 0.052);

  // Parallax shifted background orthogonal grid
  vec2 gp = (p - m * 0.06) * uGridScale * 5.2;
  float gMajor = lineGrid(gp, 0.024);
  float gMinor = lineGrid(gp * 2.0, 0.018) * 0.25;

  // Intersection nodes
  vec2 cellF = abs(fract(gp - 0.5) - 0.5);
  float node = exp(-dot(cellF, cellF) * 260.0);

  // Sweeping horizontal & radial volumetric laser scanlines
  float scanPos = sin(t * 0.72) * 0.56;
  float scanDist = abs(p.y - scanPos);
  float scanBeam = exp(-scanDist * 42.0) * 1.15 + exp(-scanDist * 7.5) * 0.34;

  float depthWave = 0.5 + 0.5 * sin(length(p - m * 0.35) * 9.0 - t * 2.4);
  float pulseRing = exp(-abs(fract(length(p) * 0.65 - t * 0.28) - 0.5) * 16.0);

  // Subtle recessed architectural floor grid below horizon
  float floorMask = smoothstep(0.08, -0.5, p.y);
  float zFloor = 0.65 / max(-p.y + 0.16, 0.08);
  float fGrid = lineGrid(vec2((p.x - m.x * 0.08) * zFloor * 1.8, zFloor * 0.85 + t * 0.35), clamp(0.025 + zFloor * 0.008, 0.02, 0.12));
  float fFog = exp(-zFloor * 0.22) * floorMask;

  col += uGridColor * (gMajor * 0.36 + gMinor * 0.26 + fGrid * fFog * 0.45);
  col += mix(uGridColor, uScanColor, 0.65) * node * (0.28 + scanBeam * 0.9 + depthWave * 0.25);
  col += uScanColor * (scanBeam * 0.42 + pulseRing * 0.22 * gMajor) * uGlow;

  // Precision volumetric cursor reticle
  if (uShowReticle > 0.5) {
    vec2 rp = p - m;
    float rDist = length(rp);
    float ring = exp(-abs(rDist - 0.105) * 95.0);
    float crossX = exp(-abs(rp.y) * 160.0) * step(0.035, abs(rp.x)) * step(abs(rp.x), 0.14);
    float crossY = exp(-abs(rp.x) * 160.0) * step(0.035, abs(rp.y)) * step(abs(rp.y), 0.14);
    float centerDot = exp(-rDist * 140.0);
    float bracket = cornerBracket(rp, vec2(0.14, 0.14), 0.004);
    float halo = exp(-rDist * 5.2) * 0.24;

    col += uScanColor * ((ring * 0.85 + crossX + crossY + centerDot + bracket * 0.7) * 0.92 + halo) * uGlow;
  }

  col = col / (1.0 + col * 0.38);
  float vig = smoothstep(1.52, 0.24, length((vUv - 0.5) * vec2(1.06, 1.04)));
  col *= mix(0.45, 1.04, vig);

  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 33.7) - 0.5) * 0.014;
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

export function GridScan({
  gridColor = '#5b21b6',
  scanColor = '#38bdf8',
  gridScale = 1.1,
  scanSpeed = 1.0,
  glowIntensity = 1.05,
  showReticle = true,
  interactive = true,
  className = '',
}: GridScanProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uGridColor.value = parseHexToColor(gridColor, '#5b21b6');
    p.uniforms.uScanColor.value = parseHexToColor(scanColor, '#38bdf8');
    p.uniforms.uGridScale.value = gridScale;
    p.uniforms.uScanSpeed.value = scanSpeed;
    p.uniforms.uGlow.value = glowIntensity;
    p.uniforms.uShowReticle.value = showReticle ? 1 : 0;
  }, [gridColor, scanColor, gridScale, scanSpeed, glowIntensity, showReticle]);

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
    gl.clearColor(0.022, 0.006, 0.052, 1);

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
        uGridScale: { value: gridScale },
        uScanSpeed: { value: scanSpeed },
        uGlow: { value: glowIntensity },
        uShowReticle: { value: showReticle ? 1 : 0 },
        uGridColor: { value: parseHexToColor(gridColor, '#5b21b6') },
        uScanColor: { value: parseHexToColor(scanColor, '#38bdf8') },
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
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.1;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.1;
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

export default GridScan;
