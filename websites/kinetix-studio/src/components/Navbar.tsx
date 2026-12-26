export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060010]/85 px-6 py-4 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight">KINETIX</span>
        <nav className="hidden gap-6 text-xs text-[#a19cb8] sm:flex">
          <a href="#work" className="hover:text-white">Work</a>
          <a href="#disciplines" className="hover:text-white">Disciplines</a>
          <a href="#contact" className="hover:text-white">Contact</a>
        </nav>
        <a href="#contact" className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#060010]">Book a Call</a>
      </div>
    </header>
  );
}
