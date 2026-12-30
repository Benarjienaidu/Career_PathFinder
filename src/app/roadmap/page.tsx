"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { buildModuleDag } from "@/lib/engine";
import { useCP } from "@/components/CPProvider";
import { DAGGraph } from "@/components/Charts";

export default function RoadmapPage() {
  const { ready, roadmap, updateTaskStatus } = useCP();
  const [openWeek, setOpenWeek] = useState<number>(1);
  const dag = useMemo(() => (roadmap ? buildModuleDag(roadmap) : null), [roadmap]);

  if (!roadmap || !dag) {
    if (!ready) return null;
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-4xl">🗺️</p>
          <h1 className="mt-3 text-2xl font-black text-slate-900">No plan yet!</h1>
          <p className="mt-2 text-sm text-slate-500">
            Take the 2-minute quiz first and pick a career to unlock your personal step-by-step map.
          </p>
          <Link href="/assessment" className="mt-6 inline-block rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md hover:opacity-95">
            Find My Career →
          </Link>
        </div>
      </div>
    );
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(roadmap, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `career-pathfinder-${roadmap.career_slug}.json`;
    a.click();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Step-by-Step Map</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">Your {roadmap.career_title} Plan</h1>
          <p className="text-sm text-slate-500">Click any box on the map to open that week&apos;s daily tasks.</p>
        </div>
        <button type="button" onClick={exportJson} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
          Download Plan
        </button>
      </div>

      {/* Friendly Map */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-slate-900">What to learn first → last</h2>
            <p className="text-xs text-slate-500">Green = Done · Blue = Working on it · Yellow = Ready to start</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">Total: {dag.critical_hours} hrs</span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">Left: {dag.remaining_hours} hrs</span>
          </div>
        </div>
        <DAGGraph dag={dag} onSelectWeek={(wk) => setOpenWeek(wk)} />
      </section>

      <div className="space-y-3">
        {roadmap.weeks.map((w) => {
          const done = w.tasks.filter((t) => t.status === "completed").length;
          const pct = Math.round((done / Math.max(1, w.tasks.length)) * 100);
          const isOpen = openWeek === w.week_number;
          return (
            <div key={w.week_number} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <button
                type="button"
                onClick={() => setOpenWeek(isOpen ? 0 : w.week_number)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-slate-50"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700">Week {w.week_number}</span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700">{done} of {w.tasks.length} done</span>
                  </div>
                  <h3 className="mt-1 text-base font-black text-slate-900">{w.title}</h3>
                  <p className="text-xs text-slate-500">{w.focus_area}</p>
                </div>
                <span className="text-base font-black text-indigo-600">{pct}%</span>
              </button>

              {isOpen ? (
                <div className="space-y-3 border-t border-slate-100 p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-indigo-50/70 p-3 text-xs"><strong className="text-indigo-700">Mini Project / Task:</strong> {w.assignment}</div>
                    <div className="rounded-xl bg-emerald-50/70 p-3 text-xs"><strong className="text-emerald-700">Goal for this week:</strong> {w.milestone}</div>
                  </div>
                  <div className="space-y-2">
                    {w.tasks.map((t) => (
                      <div key={t.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${t.status === "completed" ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200"}`}>
                        <div>
                          <p className={`text-xs font-bold ${t.status === "completed" ? "line-through text-slate-400" : "text-slate-900"}`}>Day {t.day_number} · {t.title}</p>
                          <p className="text-[11px] text-slate-500">{t.estimated_minutes} min · {t.description}</p>
                        </div>
                        <select
                          value={t.status}
                          onChange={(e) => updateTaskStatus(w.week_number, t.id, e.target.value as "pending" | "in_progress" | "completed")}
                          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                        >
                          <option value="pending">To Do</option>
                          <option value="in_progress">Doing</option>
                          <option value="completed">Done ✓</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
