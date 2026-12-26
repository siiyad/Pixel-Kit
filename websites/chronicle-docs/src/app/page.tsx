'use client';

import { useState } from 'react';
import { ApiSandbox } from '@/components/ApiSandbox';
import { Changelog } from '@/components/Changelog';
import { DocsHeader } from '@/components/DocsHeader';
import { EndpointGuide } from '@/components/EndpointGuide';
import { Footer } from '@/components/Footer';
import { Sidebar } from '@/components/Sidebar';

export default function HomePage() {
  const [version, setVersion] = useState('v2.4');
  return (
    <main className="min-h-screen bg-[#070b14] text-[#e2e8f0]">
      <DocsHeader version={version} setVersion={setVersion} />
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[200px_minmax(0,1fr)]">
        <Sidebar />
        <div className="space-y-10"><EndpointGuide version={version} /><ApiSandbox version={version} /><Changelog /></div>
      </div>
      <Footer />
    </main>
  );
}
