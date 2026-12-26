'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface LiquidChromeProps {
  baseColor?: string;
  highlightColor?: string;
  accentColor?: string;
  speed?: number;
  viscosity?: number;
  rippleStrength?: number;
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
uniform vec3 uRipple0;
uniform vec3 uRipple1;
uniform vec3 uRipple2;
uniform vec3 uRipple3;
uniform float uSpeed;
uniform float uViscosity;
uniform float uRippleStrength;
uniform vec3 uBaseColor;
uniform vec3 uHighlightColor;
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
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(4.1, 2.3);
    a *= 0.5;
  }
  return v;
}

float rippleWave(vec2 p, vec3 rip, float aspectX) {
  float age = uTime - rip.z;
  if (age < 0.0 || age > 4.0) return 0.0;
  vec2 center = (rip.xy - 0.5) * vec2(aspectX, 1.0);
  float dist = length(p - center);
  float radius = age * 0.52;
  float ring = exp(-pow((dist - radius) * 7.5, 2.0));
  float decay = exp(-age * 1.15);
  return sin((dist - radius) * 28.0) * ring * decay * 0.28;
}

float heightField(vec2 p, float t, vec2 m, float aspectX) {
  vec2 q = p * (1.25 / max(uViscosity, 0.4));
  vec2 warp = vec2(
    fbm(q + vec2(t * 0.26, -t * 0.19)),
    fbm(q + vec2(-t * 0.21, t * 0.29) + 5.2)
  );
  float h = fbm(q + warp * 1.65 + vec2(t * 0.14, t * 0.08)) * 1.15;

  // Smooth magnetic cursor meniscus
  float dm = length(p - m);
  h += exp(-dm * 3.8) * 0.22 * uRippleStrength;

  // Concentric damped ripple impulses
  float rips = 0.0;
  rips += rippleWave(p, uRipple0, aspectX);
  rips += rippleWave(p, uRipple1, aspectX);
  rips += rippleWave(p, uRipple2, aspectX);
  rips += rippleWave(p, uRipple3, aspectX);
  return h + rips * uRippleStrength;
}

vec3 studioEnv(vec3 r) {
  // Obsidian studio horizon gradient
  float sky = clamp(r.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 env = mix(uBaseColor * 0.45, uBaseColor * 1.35, sky);

  // Soft overhead studio light strips
  float stripA = smoothstep(0.65, 0.96, dot(r, normalize(vec3(-0.45, 0.72, 0.52))));
  float stripB = smoothstep(0.72, 0.98, dot(r, normalize(vec3(0.62, 0.48, 0.62))));
  float horizonBand = exp(-pow((r.y - 0.04) * 5.2, 2.0));
  float contour = pow(max(0.5 + 0.5 * sin(r.x * 6.0 + r.y * 4.5), 0.0), 5.0);

  env += uHighlightColor * (stripA * 1.15 + horizonBand * 0.55);
  env += uAccentColor * (stripB * 0.95 + contour * 0.42);
  return env;
}

void main() {
  float aspectX = uResolution.x / max(uResolution.y, 1.0);
  vec2 aspect = vec2(aspectX, 1.0);
  vec2 p = (vUv - 0.5) * aspect;
  vec2 m = (uMouse - 0.5) * aspect;
  float t = uTime * uSpeed;

  // Compute analytic central-difference surface normal
  float eps = 0.008;
  float hL = heightField(p - vec2(eps, 0.0), t, m, aspectX);
  float hR = heightField(p + vec2(eps, 0.0), t, m, aspectX);
  float hD = heightField(p - vec2(0.0, eps), t, m, aspectX);
  float hU = heightField(p + vec2(0.0, eps), t, m, aspectX);
  vec3 n = normalize(vec3(-(hR - hL) * 4.8, -(hU - hD) * 4.8, 0.24));

  vec3 viewDir = normalize(vec3(p * 0.28, 1.0));
  vec3 refl = reflect(-viewDir, n);
  float ndotv = clamp(dot(n, viewDir), 0.0, 1.0);
  float fresnel = 0.18 + 0.82 * pow(1.0 - ndotv, 3.0);

  vec3 env = studioEnv(refl);
  float heightCenter = (hL + hR + hD + hU) * 0.25;

  // Subtle thin-film chrome iridescence on high-curvature ridges
  vec3 irid = 0.5 + 0.5 * cos(6.28318 * (heightCenter * 0.85 + fresnel * 0.35 + vec3(0.0, 0.18, 0.36)));
  vec3 col = mix(uBaseColor * 0.55, env, 0.55 + 0.45 * fresnel);
  col = mix(col, col * mix(vec3(1.0), irid, 0.42), 0.65);

  // Specular key glints
  vec3 keyDir = normalize(vec3(-0.38, 0.65, 0.66));
  vec3 halfVec = normalize(keyDir + viewDir);
  float spec = pow(max(dot(n, halfVec), 0.0), 42.0);
  col += uHighlightColor * spec * 1.15;

  // Subtle rim aura around pointer
  float cursorGlow = exp(-length(p - m) * 2.8) * 0.22 * uRippleStrength;
  col += uAccentColor * cursorGlow;

  // Soft filmic tone-mapping
  col = col / (1.0 + col * 0.35);

  float vig = smoothstep(1.45, 0.28, length((vUv - 0.5) * vec2(1.06, 1.05)));
  col *= mix(0.42, 1.04, vig);

  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 51.3) - 0.5) * 0.014;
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

export function LiquidChrome({
  baseColor = '#120d21',
  highlightColor = '#e2def8',
  accentColor = '#8b5cf6',
  speed = 0.85,
  viscosity = 1.25,
  rippleStrength = 0.85,
  interactive = true,
  className = '',
}: LiquidChromeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uBaseColor.value = parseHexToColor(baseColor, '#120d21');
    p.uniforms.uHighlightColor.value = parseHexToColor(highlightColor, '#e2def8');
    p.uniforms.uAccentColor.value = parseHexToColor(accentColor, '#8b5cf6');
    p.uniforms.uSpeed.value = speed;
    p.uniforms.uViscosity.value = viscosity;
    p.uniforms.uRippleStrength.value = rippleStrength;
  }, [baseColor, highlightColor, accentColor, speed, viscosity, rippleStrength]);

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
        uRipple0: { value: [0.5, 0.5, -10] },
        uRipple1: { value: [0.5, 0.5, -10] },
        uRipple2: { value: [0.5, 0.5, -10] },
        uRipple3: { value: [0.5, 0.5, -10] },
        uSpeed: { value: speed },
        uViscosity: { value: viscosity },
        uRippleStrength: { value: rippleStrength },
        uBaseColor: { value: parseHexToColor(baseColor, '#120d21') },
        uHighlightColor: { value: parseHexToColor(highlightColor, '#e2def8') },
        uAccentColor: { value: parseHexToColor(accentColor, '#8b5cf6') },
      },
    });
    programRef.current = program;
    const mesh = new Mesh(gl, { geometry, program });

    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };
    let rippleIdx = 0;
    let lastRippleAt = 0;
    let currentTime = 0;

    const pushRipple = (nx: number, ny: number) => {
      const keys = ['uRipple0', 'uRipple1', 'uRipple2', 'uRipple3'] as const;
      program.uniforms[keys[rippleIdx]].value = [nx, ny, currentTime];
      rippleIdx = (rippleIdx + 1) % 4;
    };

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
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
      mouseTarget.x = nx;
      mouseTarget.y = ny;
      if (currentTime - lastRippleAt > 0.36) {
        pushRipple(nx, ny);
        lastRippleAt = currentTime;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!interactiveRef.current) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
      pushRipple(nx, ny);
      lastRippleAt = currentTime;
    };

    const handlePointerLeave = () => {
      mouseTarget.x = 0.5;
      mouseTarget.y = 0.5;
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      currentTime = (now - start) * 0.001;
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.09;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.09;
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

export default LiquidChrome;
