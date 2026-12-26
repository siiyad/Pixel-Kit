export function Sidebar() {
  return (
    <aside className="hidden space-y-5 lg:block">
      <div>
        <div className="mb-2 text-xs font-semibold text-white">Getting Started</div>
        <ul className="space-y-1.5 text-xs text-slate-400">
          <li className="rounded-lg bg-sky-500/15 px-2.5 py-1.5 font-medium text-sky-200">Create Index</li>
          <li className="px-2.5 py-1">Authentication</li><li className="px-2.5 py-1">Webhooks</li><li className="px-2.5 py-1">Rate Limits</li>
        </ul>
      </div>
    </aside>
  );
}
