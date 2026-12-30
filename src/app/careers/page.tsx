"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { CAREERS } from "@/lib/engine";
import { useCP } from "@/components/CPProvider";
import { TiltCard } from "@/components/TiltCard";

const ICONS = ["💻", "🤖", "📊", "🛡️", "⚙️", "🔌", "📋", "💰", "🎨", "🔬", "🏛️", "🚀"];

export default function CareersPage() {
  const router = useRouter();
  const { selectCareer } = useCP();
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState("");
  const domains = useMemo(() => [...new Set(CAREERS.map((c) => c.domain))], []);

  const filtered = CAREERS.filter((c) => {
    const matchDomain = !domain || c.domain === domain;
    const ql = q.trim().toLowerCase();
    const matchQ = !ql || c.title.toLowerCase().includes(ql) || c.tagline.toLowerCase().includes(ql) || c.keywords.includes(ql);
    return matchDomain && matchQ;
  });

  const handleBuild = async (slug: string) => {
    await selectCareer(slug);
    router.push("/roadmap");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">All Careers</p>
        <h1 className="mt-1 text-3xl font-black text-slate-900">Pick from {CAREERS.length} real careers</h1>
        <p className="text-sm text-slate-500">Tech, business, design, engineering, government exams &amp; startups.</p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search python, cad, finance, upsc, design..."
            className="h-10 w-full rounded-xl border border-slate-300 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold outline-none focus:border-indigo-500"
        >
          <option value="">All Domains</option>
          {domains.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c, idx) => (
          <TiltCard
            key={c.slug}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-xl"
            style={{ borderTop: `4px solid ${c.accent}` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-2xl">{ICONS[idx % ICONS.length]}</span>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">{c.domain}</span>
            </div>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900">{c.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{c.tagline}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.modules.slice(0, 3).map((m) => (
                <span key={m} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {m}
                </span>
              ))}
            </div>
            <div className="mt-auto flex gap-2 pt-4">
              <button
                type="button"
                onClick={() => handleBuild(c.slug)}
                className="flex-1 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Build My Plan →
              </button>
            </div>
          </TiltCard>
        ))}
      </div>
    </div>
  );
}
