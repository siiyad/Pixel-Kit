import { CopyButton } from '@/components/CopyButton';
import { highlightCode } from '@/lib/shiki';

const DEPS_CMD = 'npm install motion lucide-react';
const SHADCN_CMD = 'npx shadcn@latest add @pixel-kit/SplitText-TS-TW';
const JSREPO_CMD = 'npx jsrepo add https://pixel-kit.pages.dev/r/SplitText-TS-TW.json';
const REGISTRY_CFG = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "registries": {
    "@pixel-kit": "https://pixel-kit.pages.dev/r/{name}.json"
  }
}`;

export default async function InstallationPage() {
  const cfgHtml = await highlightCode(REGISTRY_CFG, 'json');

  return (
    <article className="max-w-3xl space-y-8">
      <header className="space-y-3 border-b border-white/10 pb-6">
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.03em] text-white">
          Installation
        </h1>
        <p className="text-base leading-relaxed text-[#a19cb8]">
          Install Pixel-Kit components directly into your codebase using the shadcn CLI, jsrepo, or manual copy-paste. Choose your preferred language and styling once and every doc page remembers it.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">1. Register the @pixel-kit namespace</h2>
        <p className="text-sm text-[#a19cb8]">Add Pixel-Kit to your project&apos;s <code className="font-mono text-[#c4b5fd]">components.json</code> file:</p>
        <div className="pk-code-wrap overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <span className="font-mono text-xs text-[#a19cb8]">components.json</span>
            <CopyButton text={REGISTRY_CFG} />
          </div>
          <div dangerouslySetInnerHTML={{ __html: cfgHtml }} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">2. Add any component variant</h2>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
            <code className="overflow-x-auto font-mono text-xs text-[#e4ddff]">{SHADCN_CMD}</code>
            <CopyButton text={SHADCN_CMD} />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
            <code className="overflow-x-auto font-mono text-xs text-[#c4b5fd]">{JSREPO_CMD}</code>
            <CopyButton text={JSREPO_CMD} />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">3. Common peer dependencies</h2>
        <p className="text-sm text-[#a19cb8]">Canvas shaders and CSS animations have zero dependencies. Motion components use <code className="font-mono text-[#c4b5fd]">motion</code> and icon components use <code className="font-mono text-[#c4b5fd]">lucide-react</code>.</p>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
          <code className="overflow-x-auto font-mono text-xs text-[#e4ddff]">{DEPS_CMD}</code>
          <CopyButton text={DEPS_CMD} />
        </div>
      </section>
    </article>
  );
}
