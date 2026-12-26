export function Navbar() {
  return (
    <header className="sticky top-4 z-30 flex justify-center px-4">
      <div className="flex w-full max-w-4xl items-center justify-between rounded-full border border-white/12 bg-[#0d0919]/85 px-4 py-2 backdrop-blur-xl">
        <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight">Obsidian AI</span>
        <nav className="hidden gap-6 text-xs text-[#a19cb8] sm:flex">
          <a href="#bento" className="hover:text-white">Platform</a>
          <a href="#workflow" className="hover:text-white">Workflow</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
        </nav>
        <a href="#pricing" className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#060010]">
          Get Started
        </a>
      </div>
    </header>
  );
}
