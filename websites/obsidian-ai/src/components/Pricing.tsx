'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';

export function Pricing() {
  const [annual, setAnnual] = useState(true);
  const plans = [
    { name: 'Starter', price: '$0', perks: ['Public docs & registry', 'Community support', 'Static edge exports'] },
    { name: 'Team', price: annual ? '$24' : '$30', perks: ['Shared team presets', 'Priority build queue', 'Custom brand tokens'], highlight: true },
    { name: 'Scale', price: 'Custom', perks: ['Dedicated VPC deploys', 'SSO & audit exports', 'Architecture reviews'] },
  ];

  return (
    <section id="pricing" className="mx-auto max-w-5xl px-6 py-20">
      <div className="mb-10 flex flex-col items-center gap-4 text-center">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">Simple pricing</h2>
        <button
          type="button"
          onClick={() => setAnnual((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/14 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-[#d7d2ec]"
        >
          <span>Billing cycle:</span>
          <span className="text-[#c4b5fd]">{annual ? 'Annual (Save 20%)' : 'Monthly'}</span>
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-3xl border p-7 ${plan.highlight ? 'border-[#8b5cf6] bg-[#160e2e]' : 'border-white/10 bg-[#0d0919]'}`}
          >
            <div className="text-sm font-semibold text-white">{plan.name}</div>
            <div className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold">{plan.price}</div>
            <ul className="mt-6 space-y-2.5 text-xs text-[#c7c1df]">
              {plan.perks.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#a78bfa]" /> {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
