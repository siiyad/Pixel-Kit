'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface HyperspeedGridProps {
  gridColor?: string;
  accentColor?: string;
  fogColor?: string;
  speed?: number;
  curvature?: number;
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
uniform float uTravel;
uniform float uBoost;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uCurvature;
uniform float uIntensity;
uniform vec3 uGridColor;
uniform vec3 uAccentColor;
uniform vec3 uFogColor;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float gridMask(vec2 coord, float widthX, float widthZ) {
  vec2 f = abs(fract(coord - 0.5) - 0.5);
  float lx = 1.0 - smoothstep(0.0, widthX, f.x);
  float lz = 1.0 - smoothstep(0.0, widthZ, f.y);
  return max(lx, lz);
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect;
  vec2 m = (uMouse - 0.5) * aspect;

  // Dynamic FOV pull during pointer-hold warp
  float fovScale = 1.0 - uBoost * 0.14;
  p *= fovScale;

  float horizon = 0.07 + m.y * 0.12;
  float py = p.y - horizon;
  float curve = uCurvature + m.x * 0.55;

  vec3 col = uFogColor;

  // Subtle horizon atmospheric dome and vanishing glow
  float horizonBand = exp(-abs(py) * 8.5);
  vec2 sunPos = vec2(curve * 0.14, 0.0);
  float sunDist = length(vec2(p.x, py) - sunPos);
  float coreGlow = exp(-sunDist * 4.2) * (0.65 + uBoost * 0.35);
  float outerGlow = exp(-sunDist * 1.9) * 0.32;

  col += mix(uGridColor, uAccentColor, 0.45) * (horizonBand * 0.45 + outerGlow);
  col += mix(uAccentColor, vec3(0.95, 0.92, 1.0), 0.38) * coreGlow * 0.72;

  if (py < -0.002) {
    // Ground highway plane intersection
    float z = 1.15 / max(-py, 0.008);
    float roadX = p.x * z - curve * z * z * 0.015;
    float scrolledZ = z + uTravel;

    // Distance-adapted line thickness prevents moire shimmer
    float wX = clamp(0.022 + z * 0.0038, 0.02, 0.14);
    float wZ = clamp(0.028 + z * 0.0075, 0.025, 0.22);

    float g = gridMask(vec2(roadX * 0.68, scrolledZ * 0.48), wX, wZ);
    float sub = gridMask(vec2(roadX * 1.36, scrolledZ * 0.96), wX * 0.85, wZ * 0.85) * 0.22;

    float fog = exp(-z * 0.068);
    float nearFade = smoothstep(0.0, 1.2, z);

    // Center dashed lane dividers and luminous outer road rails
    float railDist = abs(abs(roadX) - 3.6);
    float rails = exp(-railDist * 3.8) * (0.9 + uBoost * 0.6);
    float centerDash = exp(-abs(roadX) * 6.5) * smoothstep(0.35, 0.6, abs(fract(scrolledZ * 0.22) - 0.5) * 2.0);

    // Rushing light pulses along highway lanes
    float laneIdx = floor(roadX * 0.68 + 0.5);
    float laneSeed = hash(vec2(laneIdx, 3.7));
    float streakSpeed = (0.35 + laneSeed * 0.45) * (1.0 + uBoost * 1.4);
    float streakPhase = fract(z * 0.055 + uTime * streakSpeed + laneSeed * 12.0);
    float streak = smoothstep(0.90, 0.995, streakPhase) * exp(-abs(fract(roadX * 0.68 + 0.5) - 0.5) * 14.0);
    float inCorridor = smoothstep(4.6, 2.2, abs(roadX));

    vec3 gridCol = mix(uGridColor, uAccentColor, smoothstep(0.0, 18.0, z));
    vec3 planeCol = gridCol * (g * 0.95 + sub) * fog * nearFade;
    planeCol += uAccentColor * (rails * 0.85 + centerDash * 0.5) * fog;
    planeCol += mix(uAccentColor, vec3(1.0), 0.35) * streak * inCorridor * fog * (0.75 + uBoost * 0.85);

    col += planeCol * uIntensity;
  } else {
    // Upper sky star streaks + mirrored subtle ceiling grid
    float zSky = 1.65 / max(py, 0.012);
    float skyX = p.x * zSky - curve * zSky * zSky * 0.012;
    float skyGrid = gridMask(vec2(skyX * 0.42, (zSky + uTravel * 0.72) * 0.26), 0.03, 0.05);
    float skyFog = exp(-zSky * 0.095) * smoothstep(0.0, 0.16, py);
    col += uGridColor * skyGrid * skyFog * 0.28 * uIntensity;

    // Perspective warp speed lines in upper vault
    float ang = atan(py, p.x - curve * 0.14);
    float rad = length(vec2(p.x - curve * 0.14, py));
    float sector = floor((ang + 3.14159) * 18.0);
    float seed = hash(vec2(sector, 9.1));
    float lineMask = exp(-abs(fract((ang + 3.14159) * 18.0) - 0.5) * 18.0);
    float dash = smoothstep(0.76 - uBoost * 0.18, 0.98, fract(1.2 / max(rad, 0.06) - uTravel * 0.12 + seed * 8.0));
    float skyWarp = lineMask * dash * smoothstep(0.06, 0.45, rad) * (0.14 + uBoost * 0.55);
    col += mix(uGridColor, uAccentColor, seed) * skyWarp * uIntensity;
  }

  // Soft filmic tone-mapping + subtle horizon vignette
  col = col / (1.0 + col * 0.44);
  float vig = smoothstep(1.55, 0.25, length((vUv - 0.5) * vec2(1.06, 1.04)));
  col *= mix(0.45, 1.04, vig);

  // Subtle anti-banding grain
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 61.7) - 0.5) * 0.015;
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

export function HyperspeedGrid({
  gridColor = '#8b5cf6',
  accentColor = '#38bdf8',
  fogColor = '#060010',
  speed = 1.15,
  curvature = 0.35,
  intensity = 1.15,
  interactive = true,
  className = '',
}: HyperspeedGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const speedRef = useRef(speed);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    speedRef.current = speed;
    interactiveRef.current = interactive;
  }, [speed, interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uGridColor.value = parseHexToColor(gridColor, '#8b5cf6');
    p.uniforms.uAccentColor.value = parseHexToColor(accentColor, '#38bdf8');
    p.uniforms.uFogColor.value = parseHexToColor(fogColor, '#060010');
    p.uniforms.uCurvature.value = curvature;
    p.uniforms.uIntensity.value = intensity;
  }, [gridColor, accentColor, fogColor, curvature, intensity]);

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
        uTravel: { value: 0 },
        uBoost: { value: 0 },
        uResolution: { value: [Math.max(container.clientWidth, 1), Math.max(container.clientHeight, 1)] },
        uMouse: { value: [0.5, 0.5] },
        uCurvature: { value: curvature },
        uIntensity: { value: intensity },
        uGridColor: { value: parseHexToColor(gridColor, '#8b5cf6') },
        uAccentColor: { value: parseHexToColor(accentColor, '#38bdf8') },
        uFogColor: { value: parseHexToColor(fogColor, '#060010') },
      },
    });
    programRef.current = program;
    const mesh = new Mesh(gl, { geometry, program });

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };
    let boosting = false;
    let boostVal = 0;
    let travel = 0;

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

    const handlePointerDown = () => {
      if (interactiveRef.current) boosting = true;
    };

    const handlePointerUp = () => {
      boosting = false;
    };

    const handlePointerLeave = () => {
      boosting = false;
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
    let prev = start;

    const renderFrame = (now: number) => {
      const dt = Math.min((now - prev) * 0.001, 0.05);
      prev = now;
      boostVal += ((boosting ? 1 : 0) - boostVal) * 0.08;
      travel += dt * speedRef.current * (1.8 + boostVal * 4.2);

      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.08;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.08;

      program.uniforms.uTime.value = (now - start) * 0.001;
      program.uniforms.uTravel.value = travel;
      program.uniforms.uBoost.value = boostVal;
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
      className={`relative h-full w-full cursor-pointer overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}

export default HyperspeedGrid;
