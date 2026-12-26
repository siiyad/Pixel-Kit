'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface GradientWavesProps {
  waveColor?: string;
  secondaryColor?: string;
  amplitude?: number;
  swell?: number;
  lightAngle?: number;
  speed?: number;
  className?: string;
}

const VERT = `attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAG = `precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uRipple;
uniform vec2 uRipplePos;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uAmp;
uniform float uSwell;
uniform float uLightAngle;
uniform float uSpeed;

varying vec2 vUv;

float waveHeight(vec2 p, float t) {
  float ang = uLightAngle * 0.01745329;
  vec2 dir = vec2(cos(ang), sin(ang));
  float f = 0.0;
  f += sin(dot(p, dir * 2.1) + t * 0.9) * 0.42;
  f += sin(p.y * 3.4 - p.x * 1.6 + t * 0.65) * 0.30;
  f += cos(p.x * 2.6 + p.y * 2.2 - t * 0.52) * 0.22;
  f += sin(length(p - uMouse * 1.2) * 4.5 - t * 1.6) * 0.14 * (uSwell / 40.0);

  // Click swell ripple
  float rd = length(p - uRipplePos);
  f += sin(rd * 9.0 - (1.0 - uRipple) * 14.0) * exp(-rd * 2.4) * uRipple * 0.55;

  return f * (0.35 + uAmp * 0.22);
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect * 2.0;
  vec2 m = (uMouse - 0.5) * aspect * 2.0;
  float t = uTime * max(0.05, uSpeed);

  // Silk satin multi-fold surface normal approximation via finite differences
  float e = 0.025;
  float h = waveHeight(p, t);
  float hx = waveHeight(p + vec2(e, 0.0), t);
  float hy = waveHeight(p + vec2(0.0, e), t);
  vec3 normal = normalize(vec3((h - hx) * 7.5, (h - hy) * 7.5, 1.0));

  float ang = uLightAngle * 0.01745329;
  vec3 lightDir = normalize(vec3(cos(ang) * 0.75 + (m.x - p.x) * 0.22, sin(ang) * 0.75 + (m.y - p.y) * 0.22, 0.82));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(lightDir + viewDir);

  float diff = clamp(dot(normal, lightDir) * 0.65 + 0.35, 0.0, 1.0);
  float spec = pow(max(dot(normal, halfVec), 0.0), 22.0);
  float sheen = smoothstep(-0.2, 0.9, h * 0.65 + diff * 0.45);
  float ridge = pow(max(0.0, 1.0 - abs(dot(normal, viewDir))), 2.2);

  vec3 baseDark = vec3(0.035, 0.035, 0.045);
  vec3 col = mix(baseDark, uColorA * 0.95, sheen * 0.85);
  col = mix(col, uColorB, clamp(ridge * 0.62 + spec * 0.38, 0.0, 1.0));
  col += mix(uColorB, vec3(1.0), 0.45) * spec * 0.34;

  // Soft filmic edge vignette for crisp editorial depth
  float vig = smoothstep(1.55, 0.22, length((vUv - 0.5) * vec2(1.04, 1.08)));
  col *= mix(0.42, 1.0, vig);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function toColor(hex: string, fallback: string): Color {
  try {
    return new Color(hex);
  } catch {
    return new Color(fallback);
  }
}

export function GradientWavesCanvas({
  waveColor = '#7c3aed',
  secondaryColor = '#c4b5fd',
  amplitude = 2.5,
  swell = 35,
  lightAngle = 120,
  speed = 0.45,
  className = '',
}: GradientWavesProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({ waveColor, secondaryColor, amplitude, swell, lightAngle, speed });

  useEffect(() => {
    propsRef.current = { waveColor, secondaryColor, amplitude, swell, lightAngle, speed };
  }, [waveColor, secondaryColor, amplitude, swell, lightAngle, speed]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: Renderer | null = null;
    try {
      renderer = new Renderer({
        alpha: false,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 1.75),
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.canvas.style.display = 'block';
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    container.appendChild(gl.canvas);

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [container.clientWidth || 800, container.clientHeight || 500] },
        uMouse: { value: [0.5, 0.5] },
        uRipple: { value: 0 },
        uRipplePos: { value: [0, 0] },
        uColorA: { value: toColor(propsRef.current.waveColor, '#7c3aed') },
        uColorB: { value: toColor(propsRef.current.secondaryColor, '#c4b5fd') },
        uAmp: { value: propsRef.current.amplitude },
        uSwell: { value: propsRef.current.swell },
        uLightAngle: { value: propsRef.current.lightAngle },
        uSpeed: { value: propsRef.current.speed },
      },
    });
    const mesh = new Mesh(gl, { geometry, program });

    let visible = true;
    let raf = 0;
    let ripple = 0;
    const targetMouse = [0.5, 0.5];
    const currMouse = [0.5, 0.5];

    const resize = () => {
      if (!renderer || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h);
      program.uniforms.uResolution.value = [w, h];
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
            },
            { rootMargin: '80px' }
          )
        : null;
    io?.observe(container);

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      targetMouse[0] = (e.clientX - rect.left) / Math.max(rect.width, 1);
      targetMouse[1] = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
    };

    const onDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      const aspect = rect.width / Math.max(rect.height, 1);
      program.uniforms.uRipplePos.value = [(nx - 0.5) * aspect * 2.0, (ny - 0.5) * 2.0];
      ripple = 1.0;
    };

    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerdown', onDown, { passive: true });

    const start = performance.now();
    const render = (now: number) => {
      raf = window.requestAnimationFrame(render);
      if (!visible || !renderer) return;

      currMouse[0] += (targetMouse[0] - currMouse[0]) * 0.06;
      currMouse[1] += (targetMouse[1] - currMouse[1]) * 0.06;
      ripple = Math.max(0, ripple * 0.965);

      const p = propsRef.current;
      program.uniforms.uTime.value = prefersReduced ? 1.5 : (now - start) * 0.001;
      program.uniforms.uMouse.value = currMouse;
      program.uniforms.uRipple.value = ripple;
      program.uniforms.uColorA.value = toColor(p.waveColor, '#7c3aed');
      program.uniforms.uColorB.value = toColor(p.secondaryColor, '#c4b5fd');
      program.uniforms.uAmp.value = p.amplitude;
      program.uniforms.uSwell.value = p.swell;
      program.uniforms.uLightAngle.value = p.lightAngle;
      program.uniforms.uSpeed.value = p.speed;

      renderer.render({ scene: mesh });
    };

    raf = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerdown', onDown);
      if (gl.canvas.parentElement === container) {
        container.removeChild(gl.canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(85% 95% at 70% 25%, ${waveColor}88 0%, #0b0b0c 72%)`,
      }}
    />
  );
}
