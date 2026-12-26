'use client';

import { useState } from 'react';
import type { SectionProps } from './Navbar';

export function Pricing({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'pricing';
  const label = 'Pricing';
  const [annual, setAnnual] = useState(true);
  const ring = xray
    ? `cursor-pointer transition ring-2 ring-inset ${selectedId === secId ? 'ring-white/80' : 'ring-white/20 hover:ring-white/55'}`
    : '';
  const badge = xray ? (
    <span className="pointer-events-none absolute left-4 top-3 z-40 rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#09090b] shadow">
      {label} ({secId})
    </span>
  ) : null;
  const pick = () => { if (xray) onSelectSection(secId); };

  const plans = [
    {
      name: 'Hobby',
      price: '$0',
      note: 'Open-source & personal sites',
      perks: ['All 4-variant exports', 'Local preview server', 'Static ZIP bundles'],
      featured: false,
    },
    {
      name: 'Team',
      price: annual ? '$29' : '$39',
      note: 'Growing product engineering orgs',
      perks: ['Automated Draft PR queue', 'Visual diff history', 'Shared design tokens'],
      featured: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      note: 'Self-hosted & regulated teams',
      perks: ['Zero Trust access gate', 'Custom shader reviews', 'Priority SLA support'],
      featured: false,
    },
  ];

  return (
    <section
      id="pk-sec-pricing"
      onClick={pick}
      className={`relative w-full px-5 py-20 sm:px-6 sm:py-24 ${ring}`}
      style={{ backgroundColor: '#09090b' }}
    >
      {badge}
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="flex flex-col items-center gap-4 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: '#fafafa' }}>
            Transparent pricing
          </h2>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setAnnual((v) => !v);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium"
            style={{ borderColor: 'rgba(255,255,255,0.10)', backgroundColor: '#111114', color: '#fafafa' }}
          >
            <span>Billing:</span>
            <span style={{ color: '#38bdf8' }}>{annual ? 'Annual (Save 25%)' : 'Monthly'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className="flex min-w-0 flex-col justify-between rounded-3xl border p-6 sm:p-7"
              style={{
                backgroundColor: plan.featured ? '#18181c' : '#111114',
                borderColor: plan.featured ? '#e4e4e7' : 'rgba(255,255,255,0.10)',
              }}
            >
              <div>
                <div className="text-sm font-semibold" style={{ color: '#fafafa' }}>{plan.name}</div>
                <div className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold" style={{ color: '#fafafa' }}>
                  {plan.price}
                </div>
                <p className="mt-1.5 text-xs" style={{ color: '#a1a1aa' }}>{plan.note}</p>
                <ul className="mt-6 space-y-2.5 text-xs" style={{ color: '#fafafa' }}>
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2">
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3.5 8.5L6.5 11.5L12.5 5" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                className="mt-8 w-full cursor-pointer rounded-full py-2.5 text-xs font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: plan.featured ? '#e4e4e7' : 'transparent',
                  color: plan.featured ? '#09090b' : '#fafafa',
                  border: plan.featured ? 'none' : '1px solid rgba(255,255,255,0.10)',
                }}
              >
                Choose {plan.name}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
