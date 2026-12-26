'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface GalaxyVortexProps {
  coreColor?: string;
  armColor?: string;
  dustColor?: string;
  speed?: number;
  starDensity?: number;
  lensStrength?: number;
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
uniform float uStarDensity;
uniform float uLensStrength;
uniform vec3 uCoreColor;
uniform vec3 uArmColor;
uniform vec3 uDustColor;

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
    p = rot * p * 2.05 + vec2(3.1, 1.7);
    a *= 0.5;
  }
  return v;
}

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float starLayer(vec2 p, float scale, float seedOffset, float t) {
  vec2 gv = p * scale;
  vec2 id = floor(gv);
  vec2 f = fract(gv) - 0.5;

  float n = hash(id + seedOffset);
  float thresh = clamp(0.955 - uStarDensity * 0.048, 0.80, 0.96);
  if (n < thresh) return 0.0;

  vec2 jitter = vec2(hash(id + seedOffset + 11.7), hash(id + seedOffset + 27.3)) - 0.5;
  vec2 d = f - jitter * 0.62;
  float dist = length(d);

  float twinkle = 0.58 + 0.42 * sin(t * (1.8 + n * 4.0) + n * 39.0);
  float size = 0.032 + (n - thresh) * 0.6;
  float core = exp(-dist * dist / max(size * size * 0.08, 0.00018));
  float halo = exp(-dist * 18.0) * 0.25;
  return (core + halo) * twinkle;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 rawP = (vUv - 0.5) * aspect;
  vec2 m = (uMouse - 0.5) * aspect;
  float t = uTime * uSpeed;

  // Gravitational lensing deflection around smoothed cursor
  vec2 dLens = rawP - m;
  float rLens = length(dLens);
  float pull = uLensStrength * 0.022 / (rLens * rLens + 0.075);
  vec2 p = rawP - dLens * pull;

  // Subtle Einstein-ring shimmer around lens radius
  float ring = exp(-pow((rLens - 0.145) * 28.0, 2.0)) * uLensStrength * 0.16;

  // Gently tilted galactic plane coordinates
  vec2 gp = p * vec2(1.0, 1.18);
  float r = length(gp);
  float theta = atan(gp.y, gp.x);

  // Differential Keplerian logarithmic spiral arms
  float twist = log(r + 0.075) * 4.6;
  float swirlAngle = theta - twist + t * 0.42;
  float turb = fbm(rot(t * 0.12) * gp * 3.8);
  float armA = pow(max(0.5 + 0.5 * cos(swirlAngle * 2.0 + turb * 1.65), 0.0), 2.3);
  float armB = pow(max(0.5 + 0.5 * sin(swirlAngle * 3.0 - turb * 1.35 + 1.2), 0.0), 3.1);

  float radialEnv = exp(-r * 2.15);
  float disk = (armA * 0.85 + armB * 0.52) * radialEnv;
  float dust = smoothstep(0.32, 0.78, fbm(gp * 5.2 + vec2(t * 0.08, -t * 0.06))) * exp(-r * 2.6);
  float core = exp(-r * r * 18.0) * 1.15 + exp(-r * 5.2) * 0.42;

  vec3 col = vec3(0.018, 0.004, 0.045);
  col += uDustColor * (dust * 0.34 + armB * radialEnv * 0.24);
  col += uArmColor * (disk * 0.96);
  col += uCoreColor * (core * 0.78 + ring);

  // Multi-depth rotating parallax starfield layers
  vec2 drift = m * 0.09;
  float sFar = starLayer(rot(t * 0.025) * (p + drift * 0.35), 22.0, 1.3, t);
  float sMid = starLayer(rot(t * 0.055) * (p + drift * 0.75), 14.0, 19.7, t);
  float sNear = starLayer(rot(t * 0.105) * (p + drift * 1.15), 8.5, 43.1, t);

  vec3 starCol =
    mix(uDustColor, vec3(1.0), 0.55) * sFar * 0.55 +
    mix(uArmColor, vec3(1.0), 0.65) * sMid * 0.85 +
    uCoreColor * sNear * 1.15;

  col += starCol * (0.45 + 0.55 * uStarDensity);

  // Soft filmic tone-mapping + deep outer vignette
  col = col / (1.0 + col * 0.42);
  float vig = smoothstep(1.5, 0.22, length((vUv - 0.5) * vec2(1.06, 1.04)));
  col *= mix(0.45, 1.04, vig);

  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 47.9) - 0.5) * 0.014;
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

export function GalaxyVortex({
  coreColor = '#f5f3ff',
  armColor = '#7c3aed',
  dustColor = '#38bdf8',
  speed = 0.9,
  starDensity = 1.1,
  lensStrength = 0.75,
  interactive = true,
  className = '',
}: GalaxyVortexProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    const p = programRef.current;
    if (!p) return;
    p.uniforms.uCoreColor.value = parseHexToColor(coreColor, '#f5f3ff');
    p.uniforms.uArmColor.value = parseHexToColor(armColor, '#7c3aed');
    p.uniforms.uDustColor.value = parseHexToColor(dustColor, '#38bdf8');
    p.uniforms.uSpeed.value = speed;
    p.uniforms.uStarDensity.value = starDensity;
    p.uniforms.uLensStrength.value = lensStrength;
  }, [coreColor, armColor, dustColor, speed, starDensity, lensStrength]);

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
    gl.clearColor(0.018, 0.004, 0.045, 1);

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
        uStarDensity: { value: starDensity },
        uLensStrength: { value: lensStrength },
        uCoreColor: { value: parseHexToColor(coreColor, '#f5f3ff') },
        uArmColor: { value: parseHexToColor(armColor, '#7c3aed') },
        uDustColor: { value: parseHexToColor(dustColor, '#38bdf8') },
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

export default GalaxyVortex;
