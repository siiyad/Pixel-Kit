import { LandingBuilder } from '@/components/LandingBuilder';

export const metadata = {
  title: 'Landing Builder — Pixel-Kit',
  description: 'Compose, reorder, preview, and export Pixel-Kit landing pages as clean TSX or AI build prompts.',
};

export default function BuilderPage() {
  return <LandingBuilder />;
}
