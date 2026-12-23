'use client';

import type { ComponentType } from 'react';
import { SplitText } from '@/registry/text-animations/SplitText/TS-TW';
import { BlurText } from '@/registry/text-animations/BlurText/TS-TW';
import { DecryptedText } from '@/registry/text-animations/DecryptedText/TS-TW';
import { ShinyText } from '@/registry/text-animations/ShinyText/TS-TW';
import { RotatingText } from '@/registry/text-animations/RotatingText/TS-TW';
import { AnimatedContent } from '@/registry/animations/AnimatedContent/TS-TW';
import { FadeContent } from '@/registry/animations/FadeContent/TS-TW';
import { Magnet } from '@/registry/animations/Magnet/TS-TW';
import { SpotlightCard } from '@/registry/animations/SpotlightCard/TS-TW';
import { TiltCard } from '@/registry/animations/TiltCard/TS-TW';
import { Dock } from '@/registry/components/Dock/TS-TW';
import { MagicBento } from '@/registry/components/MagicBento/TS-TW';
import { Carousel } from '@/registry/components/Carousel/TS-TW';
import { AnimatedTabs } from '@/registry/components/AnimatedTabs/TS-TW';
import { BounceCards } from '@/registry/components/BounceCards/TS-TW';
import { Folder } from '@/registry/components/Folder/TS-TW';
import { MagneticButton } from '@/registry/micro/MagneticButton/TS-TW';
import { ElasticToggle } from '@/registry/micro/ElasticToggle/TS-TW';
import { CopyCommandPill } from '@/registry/micro/CopyCommandPill/TS-TW';
import { OrbitalLoader } from '@/registry/micro/OrbitalLoader/TS-TW';
import { Aurora } from '@/registry/backgrounds/Aurora/TS-TW';
import { DotGrid } from '@/registry/backgrounds/DotGrid/TS-TW';
import { Iridescence } from '@/registry/backgrounds/Iridescence/TS-TW';
import { Silk } from '@/registry/backgrounds/Silk/TS-TW';
import { Particles } from '@/registry/backgrounds/Particles/TS-TW';
import { LightRays } from '@/registry/backgrounds/LightRays/TS-TW';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const REGISTRY_COMPONENTS: Record<string, ComponentType<any>> = {
  SplitText,
  BlurText,
  DecryptedText,
  ShinyText,
  RotatingText,
  AnimatedContent,
  FadeContent,
  Magnet,
  SpotlightCard,
  TiltCard,
  Dock,
  MagicBento,
  Carousel,
  AnimatedTabs,
  BounceCards,
  Folder,
  MagneticButton,
  ElasticToggle,
  CopyCommandPill,
  OrbitalLoader,
  Aurora,
  DotGrid,
  Iridescence,
  Silk,
  Particles,
  LightRays,
};

interface RegistryPreviewProps {
  name: string;
  props: Record<string, string | number | boolean>;
  className?: string;
}

export function RegistryPreview({ name, props, className = '' }: RegistryPreviewProps) {
  const Component = REGISTRY_COMPONENTS[name];
  if (!Component) {
    return <div className="text-sm text-[#a19cb8]">Component preview unavailable: {name}</div>;
  }

  // Give text animations generous responsive display classes inside the stage
  const extraProps: Record<string, unknown> = { ...props };
  if (name === 'SplitText' || name === 'BlurText') {
    extraProps.className = `text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl text-center justify-center ${className}`;
  } else if (name === 'DecryptedText') {
    extraProps.className = `font-mono text-xl sm:text-2xl lg:text-3xl font-semibold tracking-wider text-center ${className}`;
  } else if (name === 'ShinyText') {
    extraProps.className = `text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-center ${className}`;
  } else if (className) {
    extraProps.className = className;
  }

  return <Component {...extraProps} />;
}
