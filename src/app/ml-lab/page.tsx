"use client";

import React, { useMemo, useState } from "react";
import { ASSESSMENT_OPTIONS, CAREER_BY_SLUG, ML_METRICS, SKILL_DIMENSIONS, predictCareerProbabilities } from "@/lib/engine";
import { ConfusionMatrixChart } from "@/components/Charts";

export default function MLLabPage() {
  const [stream, setStream] = useState("AI / Data Science");
  const [goal, setGoal] = useState("internship");
  const [curious, setCurious] = useState("ai, machine learning, data");
  const [skills, setSkills] = useState<Record<string, number>>({
    programming: 4, mathematics: 4, logical_reasoning: 4, analytical: 3, communication: 3, creativity: 2,
  });

  const liveRanked = useMemo(() => {
    const probs = predictCareerProbabilities({
      academic_stream: stream,
      primary_goal: goal,
      skill_levels: skills,
      curious_fields: curious.split(",").map((s) => s.trim()).filter(Boolean),
    });
    return Object.entries(probs)
      .map(([slug, prob]) => ({ slug, title: CAREER_BY_SLUG.get(slug)?.title ?? slug, prob }))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, 6);
  }, [stream, goal, skills, curious]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Multi-Model ML Pipeline &amp; Benchmarks</p>
        <h1 className="mt-1 text-3xl font-black text-slate-900">Career Pathfinder ML Lab</h1>
        <p className="text-sm text-slate-500">
          5-fold Stratified Cross-Validation across <strong>{ML_METRICS.dataset_size}</strong> student personas,{" "}
          <strong>{ML_METRICS.num_features}</strong> engineered features &amp; <strong>{ML_METRICS.num_classes}</strong> career classes.
        </p>
      </div>

      {/* Benchmark KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ML_METRICS.comparison.map((row) => (
          <div
            key={row.model}
            className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${
              row.model.includes("Ensemble") ? "border-t-4 border-t-indigo-600" : ""
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{row.model.replace(/_/g, " ")}</p>
            <p className={`mt-1 text-3xl font-black ${row.model.includes("Ensemble") ? "text-indigo-600" : "text-slate-900"}`}>
              {row.accuracy}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Macro-F1: <strong>{row.macro_f1}%</strong> · Top-3: <strong>{row.top3_accuracy}%</strong>
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900">Out-of-Fold 12×12 Confusion Matrix</h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">Soft-Voting Ensemble</span>
          </div>
          <ConfusionMatrixChart matrix={ML_METRICS.confusion_matrix} labels={ML_METRICS.career_labels} />
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-black text-slate-900">Feature Importance Drivers</h2>
          <div className="space-y-3">
            {ML_METRICS.feature_groups.map((fg) => (
              <div key={fg.group}>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span>{fg.group}</span>
                  <span>{fg.pct}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500" style={{ width: `${fg.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Top Individual Skills</p>
          <div className="mt-2 space-y-1.5 text-xs">
            {ML_METRICS.top_skills.slice(0, 6).map((s) => (
              <div key={s.label} className="flex justify-between">
                <span className="text-slate-600">{s.label}</span>
                <strong className="text-indigo-600">{s.importance}%</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Live What-If Simulator powered by real exported LR weights */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">Live Trained Model Inference (&lt;1ms)</span>
          <h2 className="mt-2 text-xl font-black text-slate-900">Interactive &ldquo;What-If&rdquo; Career Simulator</h2>
          <p className="text-xs text-slate-500">Adjust sliders below — executes real exported model weights live in your browser.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <select value={stream} onChange={(e) => setStream(e.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
                {ASSESSMENT_OPTIONS.streams.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={goal} onChange={(e) => setGoal(e.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
                {ASSESSMENT_OPTIONS.goals.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
            </div>
            {SKILL_DIMENSIONS.slice(0, 6).map((d) => (
              <div key={d.key} className="grid grid-cols-[135px_1fr_42px] items-center gap-3">
                <span className="text-xs font-bold text-slate-700">{d.label.split(" & ")[0]}</span>
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={skills[d.key] ?? 2}
                  onChange={(e) => setSkills((prev) => ({ ...prev, [d.key]: Number(e.target.value) }))}
                  className="accent-indigo-600"
                />
                <span className="rounded-lg bg-indigo-50 py-1 text-center text-xs font-extrabold text-indigo-700">{skills[d.key] ?? 2}/5</span>
              </div>
            ))}
            <input
              value={curious}
              onChange={(e) => setCurious(e.target.value)}
              placeholder="Interests (e.g., ai, finance, cad, upsc)"
              className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            {liveRanked.map((r, i) => (
              <div key={r.slug}>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span>#{i + 1} {r.title}</span>
                  <span className="text-indigo-600">{r.prob}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${i === 0 ? "bg-gradient-to-r from-indigo-600 to-violet-600" : "bg-slate-400"}`}
                    style={{ width: `${Math.min(100, r.prob * 1.15)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
