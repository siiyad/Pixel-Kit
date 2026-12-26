'use client';

import { BentoFeatures } from '@/components/BentoFeatures';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { InteractiveShowcase } from '@/components/InteractiveShowcase';
import { LogoStrip } from '@/components/LogoStrip';
import { Navbar } from '@/components/Navbar';
import { Pricing } from '@/components/Pricing';

export default function HomePage() {
  const props = { xray: false, selectedId: null, onSelectSection: () => {} };
  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#09090b] text-[#fafafa]">
      <Navbar {...props} />
      <Hero {...props} />
      <LogoStrip {...props} />
      <BentoFeatures {...props} />
      <InteractiveShowcase {...props} />
      <Pricing {...props} />
      <Footer {...props} />
    </main>
  );
}
