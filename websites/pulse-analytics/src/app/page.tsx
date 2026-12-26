'use client';

import { useState } from 'react';
import { EventTable } from '@/components/EventTable';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { KpiGrid } from '@/components/KpiGrid';
import { RangeHero } from '@/components/RangeHero';
import { ThroughputChart } from '@/components/ThroughputChart';
import { METRICS_BY_RANGE, type RangeKey } from '@/lib/data';

export default function HomePage() {
  const [range, setRange] = useState<RangeKey>('24h');
  const data = METRICS_BY_RANGE[range];
  return (
    <main className="min-h-screen bg-[#050b09] text-[#ecfdf5]">
      <Header />
      <RangeHero range={range} onChange={setRange} />
      <KpiGrid requests={data.requests} delta={data.delta} p95={data.p95} uptime={data.uptime} errors={data.errors} />
      <ThroughputChart points={data.points} label={range.toUpperCase()} delta={data.delta} />
      <EventTable />
      <Footer />
    </main>
  );
}
