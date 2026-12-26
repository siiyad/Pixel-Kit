import { Bot, ExternalLink, Terminal } from 'lucide-react';
import { CopyButton } from '@/components/CopyButton';
import { highlightCode } from '@/lib/shiki';

const COMPONENTS_JSON = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "registries": {
    "@pixel-kit": "https://pixel-kit.pages.dev/r/{name}.json"
  }
}`;

const MCP_JSON = `{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}`;

const EXAMPLE_PROMPT = `Use the @pixel-kit registry to install Aurora-TS-TW and SplitText-TS-TW.
Build a dark-glass hero section (#060010 canvas, #8b5cf6 accents) with a full-bleed Aurora backdrop, SplitText display headline, and two pill CTAs.`;

export default async function McpDocsPage() {
  const [compHtml, mcpHtml] = await Promise.all([
    highlightCode(COMPONENTS_JSON, 'json'),
    highlightCode(MCP_JSON, 'json'),
  ]);

  return (
    <article className="max-w-3xl space-y-8">
      <header className="space-y-3 border-b border-white/10 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#8b5cf6]/30 bg-[#8b5cf6]/10 px-3 py-1 text-xs font-medium text-[#d7d2ec]">
          <Bot className="h-3.5 w-3.5 text-[#a78bfa]" /> Agent Kit &amp; Registry
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.03em] text-white">
          MCP &amp; AI Agents
        </h1>
        <p className="text-base leading-relaxed text-[#a19cb8]">
          Connect Cursor, Claude Code, VS Code, or Antigravity directly to Pixel-Kit&apos;s static shadcn registry so agents can discover, inspect, and install exact component variants with zero hallucinated APIs.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">1. Configure <code className="font-mono text-[#c4b5fd]">components.json</code></h2>
        <div className="pk-code-wrap overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <span className="font-mono text-xs text-[#a19cb8]">components.json</span>
            <CopyButton text={COMPONENTS_JSON} />
          </div>
          <div dangerouslySetInnerHTML={{ __html: compHtml }} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">2. Enable shadcn MCP server</h2>
        <p className="text-sm text-[#a19cb8]">
          Add this block to <code className="font-mono text-[#c4b5fd]">.cursor/mcp.json</code>, <code className="font-mono text-[#c4b5fd]">.vscode/mcp.json</code>, or Claude Code MCP settings:
        </p>
        <div className="pk-code-wrap overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <span className="font-mono text-xs text-[#a19cb8]">mcp.json</span>
            <CopyButton text={MCP_JSON} />
          </div>
          <div dangerouslySetInnerHTML={{ __html: mcpHtml }} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">3. Variant naming &amp; machine-readable endpoints</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <a href="/llms.txt" className="pk-glass-card flex items-center justify-between rounded-2xl p-4">
            <div>
              <div className="font-mono text-sm font-semibold text-white">/llms.txt</div>
              <div className="text-xs text-[#a19cb8]">Complete plain-text agent index</div>
            </div>
            <ExternalLink className="h-4 w-4 text-[#a78bfa]" />
          </a>
          <a href="/r/registry.json" className="pk-glass-card flex items-center justify-between rounded-2xl p-4">
            <div>
              <div className="font-mono text-sm font-semibold text-white">/r/registry.json</div>
              <div className="text-xs text-[#a19cb8]">Master component registry</div>
            </div>
            <ExternalLink className="h-4 w-4 text-[#a78bfa]" />
          </a>
          <a href="/websites/index.json" className="pk-glass-card flex items-center justify-between rounded-2xl p-4">
            <div>
              <div className="font-mono text-sm font-semibold text-white">/websites/index.json</div>
              <div className="text-xs text-[#a19cb8]">Git-ready websites catalog</div>
            </div>
            <ExternalLink className="h-4 w-4 text-[#a78bfa]" />
          </a>
        </div>
        <p className="text-sm text-[#a19cb8]">
          Every component exports four flavors: <code className="font-mono text-[#e4ddff]">-TS-TW</code>, <code className="font-mono text-[#e4ddff]">-TS-CSS</code>, <code className="font-mono text-[#e4ddff]">-JS-TW</code>, and <code className="font-mono text-[#e4ddff]">-JS-CSS</code>.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
          <Terminal className="h-4 w-4 text-[#a78bfa]" /> Example Agent Prompt
        </h2>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <span className="font-mono text-xs text-[#a19cb8]">Prompt</span>
            <CopyButton text={EXAMPLE_PROMPT} />
          </div>
          <p className="p-4 font-mono text-xs leading-relaxed text-[#e4ddff]">{EXAMPLE_PROMPT}</p>
        </div>
      </section>
    </article>
  );
}
