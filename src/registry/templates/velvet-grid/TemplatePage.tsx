'use client';

import { BentoFeatures } from './sections/BentoFeatures';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { InteractiveShowcase } from './sections/InteractiveShowcase';
import { LogoStrip } from './sections/LogoStrip';
import { Navbar, type SectionProps } from './sections/Navbar';
import { Pricing } from './sections/Pricing';

export default function TemplatePage({
  xray = false,
  selectedId = null,
  onSelectSection = () => {},
}: SectionProps) {
  const props = { xray, selectedId, onSelectSection };
  return (
    <div
      className="min-h-screen w-full overflow-x-clip"
      style={{ backgroundColor: '#09090b', color: '#fafafa' }}
    >
      <Navbar {...props} />
      <Hero {...props} />
      <LogoStrip {...props} />
      <BentoFeatures {...props} />
      <InteractiveShowcase {...props} />
      <Pricing {...props} />
      <Footer {...props} />
    </div>
  );
}
