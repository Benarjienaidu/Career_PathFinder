"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCP } from "@/components/CPProvider";

export default function ResultsPage() {
  const router = useRouter();
  const { ready, recommendations, selectCareer } = useCP();

  const pick = async (slug: string) => {
    await selectCareer(slug);
    router.push("/dashboard");
  };

  if (ready && recommendations.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-4xl">🧭</p>
          <h1 className="mt-3 text-2xl font-black text-slate-900">Take the test first!</h1>
          <p className="mt-2 text-sm text-slate-500">
            Answer a few easy questions (takes 2 minutes) and we&apos;ll show your personal career matches right here.
          </p>
          <Link href="/assessment" className="mt-6 inline-block rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md hover:opacity-95">
            Find My Career →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Your Matches</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">Careers that fit you best</h1>
          <p className="text-sm text-slate-500">Pick any career below to get your simple week-by-week plan.</p>
        </div>
        <Link href="/assessment" className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
          Take Quiz Again
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {recommendations.map((r) => (
          <article
            key={r.career_slug}
            className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            style={{ borderTop: `4px solid ${r.accent}` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">#{r.rank} Best Fit</span>
              <span className="text-2xl font-black" style={{ color: r.accent }}>{Math.round(r.match_score)}%</span>
            </div>

            <h2 className="mt-2 text-xl font-black text-slate-900">{r.career_title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{r.reasoning}</p>

            <div className="mt-4 space-y-2.5 rounded-2xl bg-slate-50 p-4">
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold"><span>How much you&apos;ll enjoy it</span><span>{Math.round(r.interest_score)}%</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${r.interest_score}%` }} /></div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold"><span>How ready you are today</span><span>{Math.round(r.skill_score)}%</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${r.skill_score}%` }} /></div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-indigo-50/60 p-3.5">
              <p className="mb-2 text-[11px] font-extrabold text-indigo-700">Why this fits you</p>
              <div className="space-y-1.5">
                {r.attributions.slice(0, 4).map((a) => (
                  <div key={a.factor} className="flex items-center justify-between text-xs">
                    <span className="text-slate-700">{a.factor}</span>
                    <span className={`font-bold ${a.impact >= 0 ? "text-emerald-700" : "text-amber-700"}`}>
                      {a.impact >= 0 ? "Strong match" : "To learn"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => pick(r.career_slug)}
              className="mt-5 w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-extrabold text-white shadow-sm hover:opacity-95"
            >
              Pick {r.career_title} &amp; Get My Plan →
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
