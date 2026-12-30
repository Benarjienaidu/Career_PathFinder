"use client";

import React, { useMemo, useState } from "react";
import { buildModuleDag } from "@/lib/engine";
import { useCP } from "@/components/CPProvider";
import { DAGGraph } from "@/components/Charts";

export default function RoadmapPage() {
  const { roadmap, updateTaskStatus } = useCP();
  const [openWeek, setOpenWeek] = useState<number>(1);
  const dag = useMemo(() => (roadmap ? buildModuleDag(roadmap) : null), [roadmap]);

  if (!roadmap || !dag) return null;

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
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Adaptive Dependency Plan</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">{roadmap.career_title} Roadmap</h1>
          <p className="text-sm text-slate-500">{roadmap.long_term_goal}</p>
        </div>
        <button type="button" onClick={exportJson} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
          Export JSON
        </button>
      </div>

      {/* Interactive DAG */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">Kahn&apos;s Topological Sort · Cycle-Free DAG</span>
            <h2 className="mt-1 text-lg font-black text-slate-900">Skill Prerequisite Graph</h2>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">Critical Path: {dag.critical_hours}h</span>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">Remaining: {dag.remaining_hours}h</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{dag.topo_order.join(" → ")}</span>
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
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">{w.phase}</span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700">{done}/{w.tasks.length} done</span>
                  </div>
                  <h3 className="mt-1 text-base font-black text-slate-900">{w.title}</h3>
                  <p className="text-xs text-slate-500">{w.focus_area}</p>
                </div>
                <span className="text-base font-black text-indigo-600">{pct}%</span>
              </button>

              {isOpen ? (
                <div className="space-y-3 border-t border-slate-100 p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-3 text-xs"><strong className="text-indigo-700">Assignment:</strong> {w.assignment}</div>
                    <div className="rounded-xl bg-slate-50 p-3 text-xs"><strong className="text-emerald-700">Milestone:</strong> {w.milestone}</div>
                  </div>
                  <div className="space-y-2">
                    {w.tasks.map((t) => (
                      <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                        <div>
                          <p className={`text-xs font-bold ${t.status === "completed" ? "line-through text-slate-400" : "text-slate-900"}`}>Day {t.day_number} · {t.title}</p>
                          <p className="text-[11px] text-slate-500">{t.estimated_minutes} min · {t.description}</p>
                        </div>
                        <select
                          value={t.status}
                          onChange={(e) => updateTaskStatus(w.week_number, t.id, e.target.value as "pending" | "in_progress" | "completed")}
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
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
