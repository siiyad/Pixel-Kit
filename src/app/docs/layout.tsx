import type { ReactNode } from 'react';
import { DocsSidebar } from '@/components/DocsSidebar';

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 pb-24 pt-24 lg:flex-row lg:gap-10 lg:px-8">
      <DocsSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
