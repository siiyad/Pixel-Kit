'use client';

import type { ComponentType } from 'react';
import { GENERATED_COMPONENTS } from '@/generated/registry-index';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const REGISTRY_COMPONENTS: Record<string, ComponentType<any>> = GENERATED_COMPONENTS;

const DISPLAY_TEXT_COMPONENTS = new Set([
  'SplitText',
  'BlurText',
  'ShinyText',
  'GradientBeamText',
  'KineticVariableText',
  'ScrambledRevealHeadline',
  'GlitchMatrixText',
]);

interface RegistryPreviewProps {
  name: string;
  props: Record<string, string | number | boolean>;
  className?: string;
}

export function RegistryPreview({ name, props, className = '' }: RegistryPreviewProps) {
  const Component = REGISTRY_COMPONENTS[name];
  if (!Component) {
    return <div className="text-sm text-[var(--text-muted)]">Component preview unavailable: {name}</div>;
  }

  // Give text animations generous responsive display classes inside the stage
  const extraProps: Record<string, unknown> = { ...props };
  if (DISPLAY_TEXT_COMPONENTS.has(name)) {
    extraProps.className = `text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl text-center justify-center ${className}`;
  } else if (name === 'DecryptedText') {
    extraProps.className = `font-mono text-xl sm:text-2xl lg:text-3xl font-semibold tracking-wider text-center ${className}`;
  } else if (className) {
    extraProps.className = className;
  }

  return <Component {...extraProps} />;
}
