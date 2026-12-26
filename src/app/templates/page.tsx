import { TemplatesMarketplace } from '@/components/TemplatesMarketplace';
import { getAllTemplates } from '@/lib/templates';

const total = getAllTemplates().length;

export const metadata = {
  title: `Websites Marketplace (${total}) — Pixel-Kit`,
  description: `Preview and download ${total} open-source Next.js 16 + Tailwind v4 websites via Git sparse checkout, degit, or ZIP.`,
};

export default function TemplatesPage() {
  return <TemplatesMarketplace templates={getAllTemplates()} />;
}
