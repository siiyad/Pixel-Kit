'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { CommandPalette } from './CommandPalette';
import { FloatingNav } from './FloatingNav';
import { Footer } from './Footer';

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isIsolated = pathname.startsWith('/preview/');

  if (isIsolated) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <>
      <FloatingNav />
      <CommandPalette />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </>
  );
}
