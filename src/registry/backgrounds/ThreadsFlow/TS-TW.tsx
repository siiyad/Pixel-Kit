'use client';

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

export interface ThreadsFlowProps {
  primaryColor?: string;
  secondaryColor?: string;
  amplitude?: number;
  frequency?: number;
  speed?: number;
  repulsion?: number;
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
uniform float uAmplitude;
uniform float uFrequency;
uniform float uSpeed;
uniform float uRepulsion;
uniform vec3 uPrimary;
uniform vec3 uSecondary;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * aspect;
  vec2 m = (uMouse - 0.5) * aspect;
  float t = uTime * uSpeed;

  // Taper smoothly toward left/right edges like taut luminous silk threads
  float edgeMask = smoothstep(0.0, 0.2, uv.x) * smoothstep(1.0, 0.8, uv.x);
  vec3 col = vec3(0.022, 0.005, 0.055);

  // Soft ambient backlight aura following cursor
  col += mix(uPrimary, uSecondary, 0.5) * exp(-length(p - m) * 2.4) * 0.14;

  const int THREADS = 14;
  for (int i = 0; i < THREADS; i++) {
    float fi = float(i);
    float norm = fi / float(THREADS - 1);
    float spread = (norm - 0.5) * 0.42;

    float phase = fi * 0.48 + t * (0.45 + 0.18 * sin(fi * 1.1));
    float env = (0.38 + 0.62 * sin(uv.x * 3.14159));

    float wave =
      sin(p.x * uFrequency * (2.6 + norm * 1.1) + phase) * 0.11 * uAmplitude * env +
      cos(p.x * uFrequency * 4.8 - phase * 0.72 + fi) * 0.038 * uAmplitude * env;

    // Smooth vertical cursor repulsion field parting the silk threads
    float dx = p.x - m.x;
    float baseY = spread + wave;
    float dy = p.y - m.y;
    float dist = sqrt(dx * dx * 1.4 + dy * dy + 0.002);
    float deltaY = baseY - m.y;
    float pushDir = deltaY / sqrt(deltaY * deltaY + 0.016);
    float repel = pushDir * exp(-dist * 3.0) * 0.20 * uRepulsion;

    float yLine = baseY + repel;
    float d = abs(p.y - yLine);

    float thickness = 0.0022 + 0.0028 * (1.0 - abs(norm - 0.5) * 2.0);
    float core = exp(-(d * d) / max(thickness * thickness, 0.000002));
    float glow = exp(-d * 34.0) * 0.18;

    vec3 threadCol = mix(uPrimary, uSecondary, norm);
    threadCol = mix(threadCol, vec3(0.95, 0.94, 1.0), core * 0.42);
    float alpha = (0.28 + 0.72 * (1.0 - abs(norm - 0.5) * 1.4)) * edgeMask;

    col += threadCol * (core * 0.62 + glow) * alpha;
  }

  col = col / (1.0 + col * 0.36);
  float vig = smoothstep(1.52, 0.24, length((uv - 0.5) * vec2(1.06, 1.04)));
  col *= mix(0.45, 1.04, vig);

  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 29.3) - 0.5) * 0.015;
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

export function ThreadsFlow({
  primaryColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  amplitude = 1.0,
  frequency = 1.1,
  speed = 0.9,
  repulsion = 0.9,
  interactive = true,
  className = '',
}: ThreadsFlowProps) {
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
    p.uniforms.uAmplitude.value = amplitude;
    p.uniforms.uFrequency.value = frequency;
    p.uniforms.uSpeed.value = speed;
    p.uniforms.uRepulsion.value = repulsion;
  }, [primaryColor, secondaryColor, amplitude, frequency, speed, repulsion]);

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
    gl.clearColor(0.022, 0.005, 0.055, 1);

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
        uAmplitude: { value: amplitude },
        uFrequency: { value: frequency },
        uSpeed: { value: speed },
        uRepulsion: { value: repulsion },
        uPrimary: { value: parseHexToColor(primaryColor, '#8b5cf6') },
        uSecondary: { value: parseHexToColor(secondaryColor, '#38bdf8') },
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
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.09;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.09;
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

export default ThreadsFlow;
