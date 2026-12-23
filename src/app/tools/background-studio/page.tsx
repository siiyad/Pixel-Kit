import { BackgroundStudio } from '@/components/BackgroundStudio';
import { getComponentsByCategory } from '@/lib/registry.server';

export const metadata = {
  title: 'Background Studio — Pixel-Kit',
  description: 'Tune animated Pixel-Kit shader backgrounds live and export React code or PNG snapshots.',
};

export default function BackgroundStudioPage() {
  const backgrounds = getComponentsByCategory('backgrounds');
  return <BackgroundStudio backgrounds={backgrounds} />;
}
