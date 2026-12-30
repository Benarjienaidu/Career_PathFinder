"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCP } from "@/components/CPProvider";

export default function ResultsPage() {
  const router = useRouter();
  const { recommendations, selectCareer } = useCP();

  const pick = async (slug: string) => {
    await selectCareer(slug);
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Explainable ML Analysis</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">Your top personalized career matches</h1>
          <p className="text-sm text-slate-500">We separate Interest Fit from Current Readiness so curious beginners are never rejected.</p>
        </div>
        <Link href="/assessment" className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
          Retake Assessment
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {recommendations.map((r) => (
          <article
            key={r.career_slug}
            className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            style={{ borderTop: `4px solid ${r.accent}` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">#{r.rank} Match</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">ML Prob {r.ml_prob}%</span>
              </div>
              <span className="text-2xl font-black" style={{ color: r.accent }}>{Math.round(r.match_score)}%</span>
            </div>

            <h2 className="mt-2 text-xl font-black text-slate-900">{r.career_title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{r.reasoning}</p>

            <div className="mt-4 space-y-2.5 rounded-2xl bg-slate-50 p-4">
              <div>
                <div className="mb-1 flex justify-between text-[11px] font-bold"><span>Interest Alignment</span><span>{Math.round(r.interest_score)}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${r.interest_score}%` }} /></div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11px] font-bold"><span>Current Skill Readiness</span><span>{Math.round(r.skill_score)}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${r.skill_score}%` }} /></div>
              </div>
            </div>

            {/* XAI Attribution Bars */}
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">Explainable AI — Top Score Drivers</p>
              <div className="space-y-1.5">
                {r.attributions.slice(0, 4).map((a) => (
                  <div key={a.factor} className="grid grid-cols-[1fr_70px_36px] items-center gap-2 text-[11px]">
                    <span className="truncate text-slate-700">{a.factor}</span>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div className={`h-full rounded-full ${a.impact >= 0 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${Math.min(100, Math.abs(a.impact) * 4)}%` }} />
                    </div>
                    <strong className={`text-right ${a.impact >= 0 ? "text-emerald-700" : "text-amber-700"}`}>
                      {a.impact >= 0 ? "+" : ""}{a.impact}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => pick(r.career_slug)}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-xs font-extrabold text-white shadow-sm hover:opacity-95"
            >
              Choose {r.career_title} &amp; Build My Roadmap →
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
