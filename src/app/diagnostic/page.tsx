"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DIAGNOSTIC_QUESTIONS, scoreDiagnostic } from "@/lib/engine";
import { useCP } from "@/components/CPProvider";

export default function DiagnosticPage() {
  const { assessment, addDiagnostic } = useCP();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secs, setSecs] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof scoreDiagnostic> | null>(null);

  useEffect(() => {
    if (result) return;
    const t = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [result]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = scoreDiagnostic(answers, assessment?.skill_levels ?? {});
    setResult(res);
    await addDiagnostic({
      overall_score_pct: res.overall_score_pct,
      correct_count: res.correct_count,
      total_count: res.total_count,
      calibration: res.calibration,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const timerStr = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">5-Minute Check</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">Quick Skill Quiz</h1>
          <p className="text-sm text-slate-500">Test what you already know and find your strongest skills.</p>
        </div>
        <span className="rounded-full bg-slate-900 px-3.5 py-1.5 font-mono text-xs font-bold text-white">{timerStr}</span>
      </div>

      {result ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-slate-900">
            Your Score: {result.overall_score_pct}% ({result.correct_count} of {result.total_count} right!)
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {result.calibration.map((c) => {
              const label = c.status === "hidden_strength" ? "Stronger than you thought!" : c.status === "overconfident_gap" ? "Needs more practice" : "Right on target";
              return (
                <div key={c.skill} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-xs capitalize text-slate-900">{c.skill.replace(/_/g, " ")}</strong>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      c.status === "hidden_strength" ? "bg-emerald-50 text-emerald-700" : c.status === "overconfident_gap" ? "bg-rose-50 text-rose-700" : "bg-indigo-50 text-indigo-700"
                    }`}>
                      {label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{c.correct} of {c.total} correct · Quiz level: <strong>{c.verified}/5</strong></p>
                </div>
              );
            })}
          </div>
          <Link href="/dashboard" className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white">
            Back to My Plan →
          </Link>
        </section>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        {DIAGNOSTIC_QUESTIONS.map((q, idx) => (
          <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
              Question {idx + 1} · {q.skill.replace(/_/g, " ")}
            </span>
            <p className="mt-2 text-sm font-bold text-slate-900">{q.q}</p>
            <div className="mt-3 space-y-2">
              {q.options.map((opt, oIdx) => (
                <label key={opt} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs hover:bg-slate-50">
                  <input
                    type="radio"
                    name={q.id}
                    required
                    checked={answers[q.id] === oIdx}
                    onChange={() => setAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
        <button type="submit" className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:opacity-95">
          Check My Score →
        </button>
      </form>
    </div>
  );
}
