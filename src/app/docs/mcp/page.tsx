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
Build a crisp monochrome hero (#0b0b0c canvas, Geist typography) with an Aurora backdrop, SplitText display headline, and clean 10px-radius buttons.`;

export default async function McpDocsPage() {
  const [compHtml, mcpHtml] = await Promise.all([
    highlightCode(COMPONENTS_JSON, 'json'),
    highlightCode(MCP_JSON, 'json'),
  ]);

  return (
    <article className="max-w-3xl space-y-7">
      <header className="space-y-2.5 border-b border-[var(--inset-divider)] pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-[7px] bg-[var(--code-chip)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--text-muted)]">
          <Bot className="h-3.5 w-3.5" /> Agent Kit &amp; Registry
        </div>
        <h1 className="font-[var(--font-sans)] text-[clamp(34px,3.6vw,46px)] font-medium leading-[1.08] tracking-[-0.042em] text-[var(--text-primary)]">
          MCP &amp; AI Agents
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--text-muted)]">
          Connect Cursor, Claude Code, VS Code, or Antigravity directly to Pixel-Kit&apos;s static shadcn registry so agents can discover, inspect, and install exact component variants with zero hallucinated APIs.
        </p>
      </header>

      <section className="space-y-2.5">
        <h2 className="text-[17px] font-medium text-[var(--text-primary)]">1. Configure components.json</h2>
        <div className="rb-card pk-code-wrap overflow-hidden p-1.5">
          <div className="flex items-center justify-between px-4 py-2">
            <span className="font-mono text-[11.5px] text-[var(--text-muted)]">components.json</span>
            <CopyButton text={COMPONENTS_JSON} />
          </div>
          <div className="rb-inset overflow-hidden">
            <div dangerouslySetInnerHTML={{ __html: compHtml }} />
          </div>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-[17px] font-medium text-[var(--text-primary)]">2. Enable shadcn MCP server</h2>
        <p className="text-[13.5px] text-[var(--text-muted)]">
          Add this block to <code className="font-mono text-[var(--code-value)]">.cursor/mcp.json</code>, <code className="font-mono text-[var(--code-value)]">.vscode/mcp.json</code>, or Claude Code MCP settings:
        </p>
        <div className="rb-card pk-code-wrap overflow-hidden p-1.5">
          <div className="flex items-center justify-between px-4 py-2">
            <span className="font-mono text-[11.5px] text-[var(--text-muted)]">mcp.json</span>
            <CopyButton text={MCP_JSON} />
          </div>
          <div className="rb-inset overflow-hidden">
            <div dangerouslySetInnerHTML={{ __html: mcpHtml }} />
          </div>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-[17px] font-medium text-[var(--text-primary)]">3. Machine-readable endpoints</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <a href="/llms.txt" className="rb-card-interactive flex items-center justify-between p-4">
            <div>
              <div className="font-mono text-[13px] font-medium text-[var(--text-primary)]">/llms.txt</div>
              <div className="text-[12px] text-[var(--text-muted)]">Plain-text agent index</div>
            </div>
            <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          </a>
          <a href="/r/registry.json" className="rb-card-interactive flex items-center justify-between p-4">
            <div>
              <div className="font-mono text-[13px] font-medium text-[var(--text-primary)]">/r/registry.json</div>
              <div className="text-[12px] text-[var(--text-muted)]">Component manifest</div>
            </div>
            <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          </a>
          <a href="/websites/index.json" className="rb-card-interactive flex items-center justify-between p-4">
            <div>
              <div className="font-mono text-[13px] font-medium text-[var(--text-primary)]">/websites/index.json</div>
              <div className="text-[12px] text-[var(--text-muted)]">Git websites catalog</div>
            </div>
            <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          </a>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="flex items-center gap-2 text-[17px] font-medium text-[var(--text-primary)]">
          <Terminal className="h-4 w-4 text-[var(--text-muted)]" /> Example Agent Prompt
        </h2>
        <div className="rb-card overflow-hidden p-1.5">
          <div className="flex items-center justify-between px-4 py-2">
            <span className="font-mono text-[11.5px] text-[var(--text-muted)]">Prompt</span>
            <CopyButton text={EXAMPLE_PROMPT} />
          </div>
          <p className="rb-inset p-4 font-mono text-[12px] leading-relaxed text-[var(--code-value)]">{EXAMPLE_PROMPT}</p>
        </div>
      </section>
    </article>
  );
}
