export function EndpointGuide({ version }: { version: string }) {
  return (
    <section>
      <p className="font-mono text-xs text-sky-400">Docs {version} · POST /v2/index</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">Trigger an incremental sync</h1>
      <p className="mt-3 max-w-2xl text-sm text-slate-400">Queue a background indexing job for your repository documentation.</p>
    </section>
  );
}
