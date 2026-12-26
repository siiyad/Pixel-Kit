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
    <article className="max-w-3xl space-y-7">
      <header className="space-y-2.5 border-b border-[var(--inset-divider)] pb-6">
        <h1 className="font-[var(--font-sans)] text-[clamp(34px,3.6vw,46px)] font-medium leading-[1.08] tracking-[-0.042em] text-[var(--text-primary)]">
          Installation
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--text-muted)]">
          Install Pixel-Kit components directly into your codebase using the shadcn CLI, jsrepo, or manual copy-paste. Choose your preferred language and styling once from the Preferences menu in the header.
        </p>
      </header>

      <section className="space-y-2.5">
        <h2 className="text-[17px] font-medium text-[var(--text-primary)]">1. Register the @pixel-kit namespace</h2>
        <p className="text-[13.5px] text-[var(--text-muted)]">
          Add Pixel-Kit to your project&apos;s <code className="rounded-[5px] bg-[var(--code-chip)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--code-value)]">components.json</code> file:
        </p>
        <div className="rb-card pk-code-wrap overflow-hidden p-1.5">
          <div className="flex items-center justify-between px-4 py-2">
            <span className="font-mono text-[11.5px] text-[var(--text-muted)]">components.json</span>
            <CopyButton text={REGISTRY_CFG} />
          </div>
          <div className="rb-inset overflow-hidden">
            <div dangerouslySetInnerHTML={{ __html: cfgHtml }} />
          </div>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-[17px] font-medium text-[var(--text-primary)]">2. Add any component variant</h2>
        <div className="rb-card space-y-2 p-2">
          <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">{SHADCN_CMD}</code>
            <CopyButton text={SHADCN_CMD} className="shrink-0" />
          </div>
          <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-muted)]">{JSREPO_CMD}</code>
            <CopyButton text={JSREPO_CMD} className="shrink-0" />
          </div>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-[17px] font-medium text-[var(--text-primary)]">3. Common peer dependencies</h2>
        <p className="text-[13.5px] text-[var(--text-muted)]">Canvas 2D shaders and CSS animations have zero dependencies. Motion components use <code className="font-mono text-[var(--code-value)]">motion</code> and WebGL shaders use <code className="font-mono text-[var(--code-value)]">ogl</code>.</p>
        <div className="rb-card p-2">
          <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">{DEPS_CMD}</code>
            <CopyButton text={DEPS_CMD} className="shrink-0" />
          </div>
        </div>
      </section>
    </article>
  );
}
