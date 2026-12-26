'use client';

import {
  ArrowLeft,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  FolderGit2,
  GitBranch,
  Monitor,
  ScanEye,
  Search,
  Smartphone,
  Star,
  Tablet,
  Terminal,
} from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GENERATED_REGISTRY_ORDER } from '@/generated/registry-index';
import type { TemplateSpec } from '@/lib/catalog';
import { CopyButton } from './CopyButton';
import { usePrefs, type PackageManager } from './PreferencesProvider';
import { useFavoriteWebsites } from './useFavorites';

type Viewport = 'desktop' | 'tablet' | 'mobile';
type ActiveTab = 'preview' | 'code' | 'git';
type ShellKind = 'bash' | 'powershell';

function cliPrefix(pm: PackageManager): string {
  if (pm === 'pnpm') return 'pnpm dlx';
  if (pm === 'yarn') return 'yarn dlx';
  if (pm === 'bun') return 'bunx --bun';
  return 'npx';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function TemplateDetailClient({ template }: { template: TemplateSpec }) {
  const { pm, setPm } = usePrefs();
  const { has, toggle } = useFavoriteWebsites();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [tab, setTab] = useState<ActiveTab>('preview');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [xray, setXray] = useState(false);
  const [shell, setShell] = useState<ShellKind>('bash');
  const [selectedId, setSelectedId] = useState(template.sections[1]?.id ?? template.sections[0].id);

  // Real repository files fetched on demand from /websites/<slug>/files.json
  const [filesMap, setFilesMap] = useState<Record<string, string> | null>(null);
  const [filesError, setFilesError] = useState(false);
  const [activeFile, setActiveFile] = useState('src/app/page.tsx');
  const [fileFilter, setFileFilter] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/websites/${template.slug}/files.json`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('missing'))))
      .then((data: Record<string, string>) => {
        if (!active) return;
        setFilesMap(data);
        const paths = Object.keys(data).sort();
        if (!data['src/app/page.tsx'] && paths.length > 0) {
          setActiveFile(paths[0]);
        }
      })
      .catch(() => {
        if (active) setFilesError(true);
      });
    return () => {
      active = false;
    };
  }, [template.slug]);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data && typeof e.data === 'object' && e.data.type === 'pk-xray-select') {
        setSelectedId(String(e.data.sectionId));
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const selectedSection = useMemo(
    () => template.sections.find((s) => s.id === selectedId) ?? template.sections[0],
    [template.sections, selectedId]
  );

  const sectionCode = useMemo(() => {
    if (selectedSection.file && filesMap?.[selectedSection.file]) {
      return filesMap[selectedSection.file];
    }
    if (selectedSection.code) return selectedSection.code;
    return `// Loading source for ${selectedSection.file || selectedSection.label}...`;
  }, [filesMap, selectedSection]);

  const filePaths = useMemo(() => {
    if (!filesMap) return [];
    const q = fileFilter.trim().toLowerCase();
    return Object.keys(filesMap)
      .sort()
      .filter((p) => !q || p.toLowerCase().includes(q));
  }, [filesMap, fileFilter]);

  const activeFileContent = filesMap?.[activeFile] ?? '';
  const saved = has(template.slug);

  const degitCmd = template.cloneCommands
    ? `${cliPrefix(pm)} ${template.cloneCommands.degit.replace(/^npx\s+/, '')}`
    : `${cliPrefix(pm)} degit siiyad/Pixel-Kit/websites/${template.slug} ${template.slug}`;

  const gitSparseCmd =
    shell === 'powershell'
      ? template.cloneCommands?.gitSparsePowerShell ||
        `git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git ${template.slug}; Set-Location ${template.slug}; git sparse-checkout set --no-cone /websites/${template.slug}; git checkout`
      : template.cloneCommands?.gitSparseBash ||
        `git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git ${template.slug} && cd ${template.slug} && git sparse-checkout set --no-cone /websites/${template.slug} && git checkout`;

  const curlZipCmd =
    template.cloneCommands?.curlZip ||
    `curl -L https://pixel-kit.pages.dev/downloads/${template.slug}.zip -o ${template.slug}.zip && unzip ${template.slug}.zip -d ${template.slug}`;

  const splitRepoCmd = `node scripts/split-website-repo.mjs ${template.slug}`;

  const sectionPrompt = `Recreate the "${selectedSection.label}" section from the Pixel-Kit "${template.name}" website.\nSummary: ${selectedSection.summary}\nPalette accent: ${template.accent}.`;

  const toggleXray = () => {
    const next = !xray;
    setXray(next);
    iframeRef.current?.contentWindow?.postMessage({ type: 'pk-xray-toggle', enabled: next }, '*');
  };

  const focusSection = (id: string) => {
    setSelectedId(id);
    iframeRef.current?.contentWindow?.postMessage({ type: 'pk-xray-focus', sectionId: id }, '*');
  };

  const downloadSingleFile = () => {
    if (!activeFileContent) return;
    const blob = new Blob([activeFileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.split('/').pop() || 'file.txt';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const frameWidth = viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 pb-24 pt-24 lg:px-8">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="max-w-2xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#a19cb8]">
            <Link href="/templates" className="inline-flex items-center gap-1 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> Websites Marketplace
            </Link>
            <span>/</span>
            <span className="font-mono text-[#a78bfa]">{template.category}</span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
              {template.license || 'MIT'} · Free
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            {template.name}
          </h1>
          <p className="text-sm leading-relaxed text-[#a19cb8]">{template.description}</p>
          {(template.componentsUsed || []).length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs text-[#7c7696]">Uses:</span>
              {(template.componentsUsed || []).map((compName) => {
                const entry = GENERATED_REGISTRY_ORDER.find((r) => r.name === compName);
                return entry ? (
                  <Link
                    key={compName}
                    href={`/docs/${entry.category}/${entry.slug}`}
                    className="rounded-full border border-[#8b5cf6]/30 bg-[#8b5cf6]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#ddd6fe] transition hover:border-[#8b5cf6] hover:text-white"
                  >
                    {compName}
                  </Link>
                ) : (
                  <span key={compName} className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[11px] text-[#d7d2ec]">
                    {compName}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggle(template.slug)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
              saved
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                : 'border-white/12 bg-white/[0.04] text-[#d7d2ec] hover:text-white'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${saved ? 'fill-amber-300 text-amber-300' : ''}`} />
            {saved ? 'Saved' : 'Save'}
          </button>
          <a
            href={`/preview/templates/${template.slug}`}
            target="_blank"
            rel="noreferrer"
            className="pk-btn-ghost !px-4 !py-2 !text-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Full Preview
          </a>
          <a href={`/downloads/${template.slug}.zip`} download className="pk-btn-primary !px-4 !py-2 !text-xs">
            <Download className="h-3.5 w-3.5" /> Download .zip
            {template.zipSizeBytes ? ` (${formatBytes(template.zipSizeBytes)})` : ''}
          </a>
        </div>
      </header>

      {/* Primary Workbench Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Website workbench tabs" className="inline-flex rounded-full border border-white/10 bg-[#0c0818]/90 p-1">
          {[
            { id: 'preview', label: 'Live Preview & X-Ray', icon: Eye },
            { id: 'code', label: `Source Explorer${template.fileCount ? ` (${template.fileCount})` : ''}`, icon: Code2 },
            { id: 'git', label: 'Download via Git', icon: GitBranch },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id as ActiveTab)}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
                  active ? 'text-white' : 'text-[#a19cb8] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pk-site-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#8b5cf6]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Always-accessible quick degit copy strip */}
        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#080412] px-3 py-1.5 xl:inline-flex">
          <Terminal className="h-3.5 w-3.5 text-[#a78bfa]" />
          <code className="max-w-[360px] truncate font-mono text-[11px] text-[#e4ddff]">{degitCmd}</code>
          <CopyButton text={degitCmd} label="Copy" className="!px-2.5 !py-0.5 !text-[10px]" />
        </div>
      </div>

      {/* TAB 1: LIVE PREVIEW & X-RAY */}
      {tab === 'preview' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0c0818]/90 p-1">
              {[
                { id: 'desktop', label: 'Desktop', icon: Monitor },
                { id: 'tablet', label: 'Tablet', icon: Tablet },
                { id: 'mobile', label: 'Mobile', icon: Smartphone },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id as Viewport)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                    viewport === id ? 'bg-white/14 text-white' : 'text-[#a19cb8] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleXray}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                xray
                  ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-white'
                  : 'border-white/12 bg-white/[0.04] text-[#d7d2ec] hover:border-white/24'
              }`}
            >
              <ScanEye className="h-3.5 w-3.5" />
              {xray ? 'X-Ray Active (Click any section)' : 'Enable X-Ray Section Copy'}
            </button>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex justify-center overflow-hidden rounded-3xl border border-white/12 bg-[#040008] p-3">
              <iframe
                ref={iframeRef}
                title={`${template.name} preview`}
                src={`/preview/templates/${template.slug}`}
                style={{ width: frameWidth }}
                className="h-[640px] rounded-2xl border border-white/10 bg-[#060010] transition-[width] duration-300"
              />
            </div>

            <aside className="pk-glass flex h-fit flex-col gap-4 rounded-3xl p-5">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">X-Ray Sections</h2>
                <p className="mt-1 text-xs text-[#a19cb8]">Inspect any section to copy its real standalone React source file.</p>
              </div>
              <div className="space-y-1.5">
                {template.sections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => focusSection(sec.id)}
                    className={`w-full cursor-pointer rounded-xl border px-3 py-2 text-left text-xs transition ${
                      sec.id === selectedId
                        ? 'border-[#8b5cf6] bg-[#8b5cf6]/18 text-white'
                        : 'border-white/10 bg-white/[0.02] text-[#c7c1df] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <span>{sec.label}</span>
                      {sec.file && <span className="font-mono text-[10px] text-[#a78bfa]">{sec.file.split('/').pop()}</span>}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#a19cb8]">{sec.summary}</div>
                  </button>
                ))}
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
                <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                  <span className="truncate font-mono text-[11px] text-[#a19cb8]">
                    {selectedSection.file || selectedSection.label}
                  </span>
                  <CopyButton text={sectionCode} label="Copy TSX" />
                </div>
                <pre className="max-h-56 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-[#e6e1f7]">
                  <code>{sectionCode}</code>
                </pre>
              </div>
              <CopyButton text={sectionPrompt} label="Copy Section AI Prompt" className="w-full justify-center py-2" />
              {template.promptMd && (
                <CopyButton text={template.promptMd} label="Copy Complete Site Prompt" className="w-full justify-center py-2" />
              )}
            </aside>
          </div>
        </div>
      )}

      {/* TAB 2: MULTI-FILE SOURCE CODE EXPLORER */}
      {tab === 'code' && (
        <div className="grid gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className="pk-glass flex h-[640px] flex-col rounded-3xl p-4">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a19cb8]" />
              <input
                type="search"
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                placeholder="Filter files..."
                className="w-full rounded-xl border border-white/10 bg-[#080412] py-2 pl-8 pr-3 font-mono text-xs text-white placeholder-[#7c7696] outline-none focus:border-[#8b5cf6]"
              />
            </div>

            <div className="flex-1 space-y-0.5 overflow-y-auto pr-1">
              {filesError ? (
                <div className="p-3 text-xs text-[#a19cb8]">Source bundle unavailable. Download the ZIP directly.</div>
              ) : !filesMap ? (
                <div className="p-3 text-xs text-[#a19cb8]">Loading repository files...</div>
              ) : (
                filePaths.map((fp) => {
                  const active = fp === activeFile;
                  return (
                    <button
                      key={fp}
                      type="button"
                      onClick={() => setActiveFile(fp)}
                      className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-mono text-[11px] transition ${
                        active
                          ? 'bg-[#8b5cf6]/25 text-white'
                          : 'text-[#b5b0cc] hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      <FileCode2 className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#c4b5fd]' : 'text-[#7c7696]'}`} />
                      <span className="truncate">{fp}</span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="flex h-[640px] flex-col overflow-hidden rounded-3xl border border-white/12 bg-[#080412]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3">
              <div className="min-w-0">
                <div className="truncate font-mono text-xs font-semibold text-white">{activeFile}</div>
                <div className="font-mono text-[10px] text-[#7c7696]">
                  {activeFileContent ? `${activeFileContent.split('\n').length} lines · ${formatBytes(activeFileContent.length)}` : 'Select a file'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadSingleFile}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-medium text-[#d7d2ec] hover:border-white/25 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" /> File
                </button>
                <CopyButton text={activeFileContent} label="Copy File" />
              </div>
            </div>
            <pre className="flex-1 overflow-auto p-5 font-mono text-[12.5px] leading-relaxed text-[#e6e1f7]">
              <code>{activeFileContent || (filesError ? '// Unable to load files.json' : '// Loading...')}</code>
            </pre>
          </section>
        </div>
      )}

      {/* TAB 3: DOWNLOAD VIA GIT */}
      {tab === 'git' && (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Option 1: degit */}
          <section className="pk-glass space-y-4 rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8b5cf6]/30 bg-[#8b5cf6]/15 text-[#c4b5fd]">
                  <Terminal className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
                    1. Quick Clone with degit
                  </h2>
                  <p className="text-xs text-[#a19cb8]">Downloads only this website folder with zero git history</p>
                </div>
              </div>
              <div className="inline-flex rounded-full border border-white/10 bg-[#080412] p-0.5 text-[11px]">
                {(['npm', 'pnpm', 'yarn', 'bun'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPm(item)}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono ${
                      pm === item ? 'bg-[#8b5cf6] text-white' : 'text-[#a19cb8] hover:text-white'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[#e4ddff]">{degitCmd}</code>
              <CopyButton text={degitCmd} className="shrink-0" />
            </div>
            <div className="rounded-2xl border border-white/8 bg-[#080412]/70 px-4 py-3 font-mono text-xs text-[#a19cb8]">
              cd {template.slug} &amp;&amp; {pm === 'npm' ? 'npm install && npm run dev' : `${pm} install && ${pm} dev`}
            </div>
          </section>

          {/* Option 2: Native git sparse-checkout */}
          <section className="pk-glass space-y-4 rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
                  <GitBranch className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
                    2. Native Git Sparse Checkout
                  </h2>
                  <p className="text-xs text-[#a19cb8]">Fetches only <code className="font-mono">/{template.gitPath || `websites/${template.slug}`}</code> using built-in git</p>
                </div>
              </div>
              <div className="inline-flex rounded-full border border-white/10 bg-[#080412] p-0.5 text-[11px]">
                {(['bash', 'powershell'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setShell(item)}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono ${
                      shell === item ? 'bg-white text-[#060010]' : 'text-[#a19cb8] hover:text-white'
                    }`}
                  >
                    {item === 'bash' ? 'Bash' : 'PowerShell'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[#e4ddff]">{gitSparseCmd}</code>
              <CopyButton text={gitSparseCmd} className="shrink-0" />
            </div>
          </section>

          {/* Option 3: Direct ZIP + curl */}
          <section className="pk-glass space-y-4 rounded-3xl p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-300">
                <Download className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
                  3. Standalone ZIP Bundle
                </h2>
                <p className="text-xs text-[#a19cb8]">
                  Complete runnable Next.js 16 + Tailwind v4 project ({template.fileCount || '—'} files)
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[#e4ddff]">{curlZipCmd}</code>
              <CopyButton text={curlZipCmd} className="shrink-0" />
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a href={`/downloads/${template.slug}.zip`} download className="pk-btn-primary !px-4 !py-2 !text-xs">
                <Download className="h-3.5 w-3.5" /> Download {template.slug}.zip
              </a>
              {template.cloneCommands?.gitBranchUrl && (
                <a
                  href={template.cloneCommands.gitBranchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pk-btn-ghost !px-4 !py-2 !text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Browse folder on GitHub
                </a>
              )}
            </div>
          </section>

          {/* Option 4: Separate per-website Git repo publishing */}
          <section className="pk-glass space-y-4 rounded-3xl p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
                <FolderGit2 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
                  4. Standalone Git Repo Sync
                </h2>
                <p className="text-xs text-[#a19cb8]">
                  {template.cloneCommands?.gitStandalone
                    ? 'Clone the dedicated repository directly'
                    : 'Split this website folder into its own GitHub repository anytime'}
                </p>
              </div>
            </div>
            {template.cloneCommands?.gitStandalone ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[#e4ddff]">{template.cloneCommands.gitStandalone}</code>
                <CopyButton text={template.cloneCommands.gitStandalone} className="shrink-0" />
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[#e4ddff]">{splitRepoCmd}</code>
                  <CopyButton text={splitRepoCmd} className="shrink-0" />
                </div>
                <p className="text-xs leading-relaxed text-[#a19cb8]">
                  Runs <code className="font-mono text-[#c4b5fd]">git subtree split --prefix=websites/{template.slug} -b site/{template.slug}</code> so you can push this website to a dedicated GitHub repo and paste its URL into <code className="font-mono text-[#c4b5fd]">gitRepo</code> inside <code className="font-mono text-[#c4b5fd]">website.json</code>.
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
