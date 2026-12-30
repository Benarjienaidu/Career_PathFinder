"use client";

import React from "react";
import Link from "next/link";
import { CAREER_BY_SLUG, SKILL_DIMENSIONS, computeSkillReadiness } from "@/lib/engine";
import { useCP } from "@/components/CPProvider";
import { SkillRadarChart } from "@/components/Charts";

export default function DashboardPage() {
  const { userName, assessment, roadmap, diagnostics, updateTaskStatus, addAdaptiveTask } = useCP();

  if (!roadmap) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-black text-slate-900">Start your discovery</h1>
        <Link href="/assessment" className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white">
          Take Career Assessment →
        </Link>
      </div>
    );
  }

  const allTasks = roadmap.weeks.flatMap((w) => w.tasks.map((t) => ({ ...t, week_number: w.week_number })));
  const doneCount = allTasks.filter((t) => t.status === "completed").length;
  const overallPct = allTasks.length ? Math.round((doneCount / allTasks.length) * 100) : 0;
  const activeWeek = roadmap.weeks.find((w) => w.tasks.some((t) => t.status !== "completed")) ?? roadmap.weeks[0];
  const weekDone = activeWeek ? activeWeek.tasks.filter((t) => t.status === "completed").length : 0;
  const weekPct = activeWeek?.tasks.length ? Math.round((weekDone / activeWeek.tasks.length) * 100) : 0;

  const career = CAREER_BY_SLUG.get(roadmap.career_slug);
  const skills = assessment?.skill_levels ?? {};
  const readiness = career ? Math.round(computeSkillReadiness(career, skills).score) : 50;
  const radarItems = SKILL_DIMENSIONS.slice(0, 8).map((d) => ({
    label: d.label.split(" & ")[0],
    value: Number(skills[d.key] ?? 2),
    target: Number(career?.target_skills[d.key] ?? 3),
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Preparation Workspace</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">Welcome back, {userName.split(" ")[0]}</h1>
          <p className="text-sm text-slate-500">
            Target: <strong>{roadmap.career_title}</strong> · {roadmap.starting_level} start · {roadmap.hours_per_day} hrs/day · {roadmap.duration_weeks} weeks
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/diagnostic" className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
            Verify Skills Quiz
          </Link>
          <Link href="/roadmap" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700">
            Full Roadmap &amp; DAG →
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Overall Progress</p>
          <p className="mt-1 text-3xl font-black text-slate-900">{overallPct}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${overallPct}%` }} /></div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Tasks Completed</p>
          <p className="mt-1 text-3xl font-black text-slate-900">{doneCount}/{allTasks.length}</p>
          <p className="mt-1 text-xs text-slate-500">Saved automatically</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Skill Readiness</p>
          <p className="mt-1 text-3xl font-black text-emerald-600">{readiness}%</p>
          <p className="mt-1 text-xs text-slate-500">{diagnostics[0] ? `Last quiz: ${diagnostics[0].overall_score_pct}%` : "Take diagnostic to verify"}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Week</p>
          <p className="mt-1 text-3xl font-black text-indigo-600">W{activeWeek?.week_number} · {weekPct}%</p>
          <p className="mt-1 truncate text-xs text-slate-500">{activeWeek?.title}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* Active Week Tasks */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                Week {activeWeek.week_number} · {activeWeek.phase}
              </span>
              <h2 className="mt-1 text-xl font-black text-slate-900">{activeWeek.title}</h2>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => addAdaptiveTask("reinforce")} className="rounded-xl border border-slate-300 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50">+ Revision</button>
              <button type="button" onClick={() => addAdaptiveTask("stretch")} className="rounded-xl bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700">+ Stretch</button>
            </div>
          </div>

          <div className="space-y-2.5">
            {activeWeek.tasks.map((t) => (
              <div key={t.id} className={`flex flex-wrap items-start justify-between gap-3 rounded-2xl border p-4 ${t.status === "completed" ? "border-slate-200 bg-slate-50 opacity-75" : "border-slate-200 bg-white"}`}>
                <div>
                  <p className={`text-sm font-bold ${t.status === "completed" ? "line-through text-slate-500" : "text-slate-900"}`}>{t.title}</p>
                  <p className="text-xs text-slate-500">{t.description}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">Day {t.day_number}</span>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">{t.task_type}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{t.estimated_minutes} min</span>
                    {t.resource_url ? (
                      <a href={t.resource_url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                        Open Resource ↗
                      </a>
                    ) : null}
                  </div>
                </div>
                <select
                  value={t.status}
                  onChange={(e) => updateTaskStatus(activeWeek.week_number, t.id, e.target.value as "pending" | "in_progress" | "completed")}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            ))}
          </div>
        </section>

        {/* Skill Radar */}
        <section className="space-y-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-base font-black text-slate-900">Skill Radar: You vs Target</h2>
            <SkillRadarChart items={radarItems} />
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-base font-black text-slate-900">Quick Next Moves</h2>
            <div className="grid gap-2 text-xs font-bold">
              <Link href="/prep" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:border-indigo-300">Practice in Interview Studio →</Link>
              <Link href="/diagnostic" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:border-indigo-300">Run Skill Calibration Quiz →</Link>
              <Link href="/ml-lab" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:border-indigo-300">Explore ML Evaluation Lab →</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
