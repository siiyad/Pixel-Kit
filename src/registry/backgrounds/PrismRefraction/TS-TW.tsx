'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface PrismRefractionProps {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  dispersion?: number;
  speed?: number;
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
uniform float uDispersion;
uniform float uSpeed;
uniform float uIntensity;
uniform vec3 uPrimary;
uniform vec3 uSecondary;
uniform vec3 uAccent;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

// Signed distance to an upright equilateral triangle centered at origin
float sdEquilateralTriangle(vec2 p, float r) {
  const float k = 1.73205080757;
  p.x = abs(p.x) - r;
  p.y = p.y + r / k;
  if (p.x + k * p.y > 0.0) {
    p = vec2(p.x - k * p.y, -k * p.x - p.y) * 0.5;
  }
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y);
}

// Soft volumetric beam along positive x-axis starting from x = originX
float beamGlow(vec2 p, float angle, float originX, float widthBase, float spread) {
  vec2 rp = rot(-angle) * vec2(p.x - originX, p.y);
  float along = max(rp.x, 0.0);
  float maskForward = smoothstep(-0.08, 0.06, rp.x);
  float w = widthBase + along * spread;
  float crossDist = abs(rp.y) / max(w, 0.001);
  float core = exp(-crossDist * crossDist * 2.1);
  float halo = exp(-crossDist * 1.15) * 0.42;
  float atten = exp(-along * 0.85);
  return (core + halo) * maskForward * atten;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect;
  vec2 m = (uMouse - 0.5) * aspect;
  float t = uTime * uSpeed;

  // Gentle prism rotation steered subtly by pointer
  float prismAngle = sin(t * 0.35) * 0.08 + m.x * 0.28 + m.y * 0.14;
  vec2 prismCenter = vec2(-0.10, -0.02) + m * 0.08;
  vec2 lp = rot(-prismAngle) * (p - prismCenter);

  float dPrism = sdEquilateralTriangle(lp, 0.26);
  float inside = smoothstep(0.012, -0.012, dPrism);
  float edgeBand = exp(-abs(dPrism) * 52.0);
  float innerGlow = exp(-max(-dPrism, 0.0) * 8.5) * inside;
  float outerHalo = exp(-max(dPrism, 0.0) * 5.2);

  // Incoming collimated light beam entering left face
  float inAngle = 0.24 + m.y * 0.32 + sin(t * 0.45) * 0.05;
  vec2 inOrigin = prismCenter + vec2(-0.08, 0.02);
  vec2 ip = rot(-inAngle) * (p - inOrigin);
  float inMask = smoothstep(0.08, -0.04, ip.x);
  float inWidth = 0.024 + max(-ip.x, 0.0) * 0.045;
  float inCross = abs(ip.y) / max(inWidth, 0.001);
  float inBeam = (exp(-inCross * inCross * 3.0) + 0.3 * exp(-inCross * 1.1)) * inMask * exp(-max(-ip.x, 0.0) * 0.9);
  inBeam *= (1.0 - inside * 0.55);

  // Refracted 5-band chromatic dispersion fan exiting right face
  vec2 exitOrigin = prismCenter + rot(prismAngle) * vec2(0.11, 0.01);
  float baseExit = -0.14 + m.y * 0.22 + sin(t * 0.4) * 0.06;
  float disp = 0.24 * uDispersion;

  float g0 = beamGlow(p, baseExit + disp * 0.95, exitOrigin.x, 0.022, 0.14);
  float g1 = beamGlow(p, baseExit + disp * 0.45, exitOrigin.x, 0.024, 0.15);
  float g2 = beamGlow(p, baseExit, exitOrigin.x, 0.026, 0.16);
  float g3 = beamGlow(p, baseExit - disp * 0.48, exitOrigin.x, 0.024, 0.15);
  float g4 = beamGlow(p, baseExit - disp * 0.98, exitOrigin.x, 0.022, 0.14);

  // Softly blend refracted bands across the user-configured palette
  vec3 c0 = mix(uAccent, vec3(1.0, 0.42, 0.65), 0.35);
  vec3 c1 = mix(uAccent, uPrimary, 0.52);
  vec3 c2 = uPrimary;
  vec3 c3 = mix(uPrimary, uSecondary, 0.58);
  vec3 c4 = mix(uSecondary, vec3(0.42, 0.96, 1.0), 0.35);

  vec3 fan = c0 * g0 + c1 * g1 + c2 * g2 + c3 * g3 + c4 * g4;

  // Atmospheric caustic haze behind the prism
  float causticWave = 0.5 + 0.5 * sin(p.x * 7.0 - t * 1.1 + sin(p.y * 5.0 + t * 0.7));
  vec3 ambient = mix(uPrimary, uSecondary, smoothstep(-0.6, 0.6, p.x)) * outerHalo * (0.14 + 0.06 * causticWave);

  // Internal glass crystal refraction facets
  float facet = 0.5 + 0.5 * sin((lp.x * 11.0 + lp.y * 6.0) + t * 0.5);
  float ridgeA = exp(-abs(lp.x * 0.85 - lp.y * 0.52 + 0.03) * 28.0) * inside;
  float ridgeB = exp(-abs(lp.x * 0.52 + lp.y * 0.85 - 0.06) * 24.0) * inside;
  float chromaEdgeR = exp(-abs(sdEquilateralTriangle(lp - vec2(0.006 * uDispersion, 0.0), 0.26)) * 56.0);
  float chromaEdgeB = exp(-abs(sdEquilateralTriangle(lp + vec2(0.006 * uDispersion, 0.0), 0.26)) * 56.0);

  vec3 glassColor =
    mix(uPrimary, uSecondary, clamp(lp.y * 2.2 + 0.5, 0.0, 1.0)) * (innerGlow * 0.42 + facet * inside * 0.14) +
    uAccent * (ridgeA * 0.32) +
    uSecondary * (ridgeB * 0.28) +
    vec3(c0.r, 0.18, 0.32) * chromaEdgeR * 0.55 +
    vec3(0.18, c4.g, c4.b) * chromaEdgeB * 0.55 +
    vec3(0.95, 0.94, 1.0) * edgeBand * 0.52;

  // Background deep obsidian gradient + subtle drifting dust motes
  vec3 bg = vec3(0.024, 0.004, 0.058) + uPrimary * 0.035 * exp(-length(p - m * 0.4) * 1.6);
  vec2 sg = floor((p + vec2(t * 0.008, -t * 0.005)) * 26.0);
  vec2 sf = fract((p + vec2(t * 0.008, -t * 0.005)) * 26.0) - 0.5;
  float moteSeed = hash(sg);
  if (moteSeed > 0.92) {
    float twinkle = 0.4 + 0.6 * sin(t * 1.8 + moteSeed * 40.0);
    bg += mix(uSecondary, vec3(1.0), 0.4) * exp(-dot(sf, sf) * 180.0) * twinkle * 0.42;
  }

  vec3 inColor = mix(vec3(0.94, 0.91, 1.0), uPrimary, 0.28) * inBeam * 0.9;
  vec3 col = bg + ambient + (inColor + fan * 0.78 + glassColor) * uIntensity;

  // Soft filmic tone-mapping + subtle vignette
  col = col / (1.0 + col * 0.42);
  float vig = smoothstep(1.5, 0.25, length((vUv - 0.5) * vec2(1.08, 1.05)));
  col *= mix(0.45, 1.05, vig);

  // Micro film grain dithering
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 73.1) - 0.5) * 0.018;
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

export function PrismRefraction({
  primaryColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  accentColor = '#f472b6',
  dispersion = 0.85,
  speed = 0.9,
  intensity = 1.1,
  interactive = true,
  className = '',
}: PrismRefractionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uPrimary.value = parseHexToColor(primaryColor, '#8b5cf6');
    p.uniforms.uSecondary.value = parseHexToColor(secondaryColor, '#38bdf8');
    p.uniforms.uAccent.value = parseHexToColor(accentColor, '#f472b6');
    p.uniforms.uDispersion.value = dispersion;
    p.uniforms.uSpeed.value = speed;
    p.uniforms.uIntensity.value = intensity;
  }, [primaryColor, secondaryColor, accentColor, dispersion, speed, intensity]);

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
        uMouse: { value: [0.56, 0.52] },
        uDispersion: { value: dispersion },
        uSpeed: { value: speed },
        uIntensity: { value: intensity },
        uPrimary: { value: parseHexToColor(primaryColor, '#8b5cf6') },
        uSecondary: { value: parseHexToColor(secondaryColor, '#38bdf8') },
        uAccent: { value: parseHexToColor(accentColor, '#f472b6') },
      },
    });
    programRef.current = program;
    const mesh = new Mesh(gl, { geometry, program });

    const mouseTarget = { x: 0.56, y: 0.52 };
    const mouseCurrent = { x: 0.56, y: 0.52 };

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
      mouseTarget.x = 0.56;
      mouseTarget.y = 0.52;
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

export default PrismRefraction;
