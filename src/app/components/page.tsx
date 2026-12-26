import { ComponentsMarketplace } from '@/components/ComponentsMarketplace';
import { GENERATED_COMPONENT_SUMMARIES } from '@/generated/registry-index';

export const metadata = {
  title: `Components Marketplace (${GENERATED_COMPONENT_SUMMARIES.length}) — Pixel-Kit`,
  description: `Browse ${GENERATED_COMPONENT_SUMMARIES.length} free, open-source animated React components with live previews, 4-variant code exports, and instant CLI install.`,
};

export default function ComponentsPage() {
  return <ComponentsMarketplace />;
}
