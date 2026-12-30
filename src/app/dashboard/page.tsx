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
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-4xl">🎯</p>
          <h1 className="mt-3 text-2xl font-black text-slate-900">Let&apos;s pick your career first</h1>
          <p className="mt-2 text-sm text-slate-500">
            Every new student starts fresh. Take the 2-minute quiz to build your own daily plan.
          </p>
          <Link href="/assessment" className="mt-6 inline-block rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md hover:opacity-95">
            Find My Career →
          </Link>
        </div>
      </div>
    );
  }

  const allTasks = roadmap.weeks.flatMap((w) => w.tasks);
  const doneCount = allTasks.filter((t) => t.status === "completed").length;
  const overallPct = allTasks.length ? Math.round((doneCount / allTasks.length) * 100) : 0;
  const activeWeek = roadmap.weeks.find((w) => w.tasks.some((t) => t.status !== "completed")) ?? roadmap.weeks[0];
  const weekDone = activeWeek.tasks.filter((t) => t.status === "completed").length;
  const weekPct = Math.round((weekDone / Math.max(1, activeWeek.tasks.length)) * 100);
  const nextTask = activeWeek.tasks.find((t) => t.status !== "completed") ?? activeWeek.tasks[0];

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
      {/* Friendly Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-200">My Daily Plan</p>
            <h1 className="mt-1 text-3xl font-black">Hi {userName.split(" ")[0]}! You&apos;re working toward {roadmap.career_title}</h1>
            <p className="mt-2 text-sm text-indigo-100">
              Your pace: <strong>{roadmap.hours_per_day} hours/day</strong> · <strong>{roadmap.duration_weeks} weeks total</strong>
            </p>
          </div>
          {/* Donut Progress Ring */}
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/15">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#6ee7b7"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${overallPct * 2.64} 264`}
              />
            </svg>
            <div className="absolute text-center">
              <p className="text-lg font-black">{overallPct}%</p>
              <p className="text-[9px] font-bold uppercase text-indigo-100">Done</p>
            </div>
          </div>
        </div>

        {/* Next Best Action */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/15 p-4 backdrop-blur">
          <div>
            <p className="text-[11px] font-bold uppercase text-amber-200">Up Next Right Now</p>
            <p className="text-sm font-extrabold">{nextTask.title} ({nextTask.estimated_minutes} min)</p>
          </div>
          <Link href="/roadmap" className="rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-indigo-700 hover:bg-indigo-50">
            Open Full Map →
          </Link>
        </div>
      </section>

      {/* Simple Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500">Tasks Finished</p>
          <p className="mt-1 text-3xl font-black text-slate-900">{doneCount} <span className="text-base font-semibold text-slate-400">of {allTasks.length}</span></p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500">How Ready You Are</p>
          <p className="mt-1 text-3xl font-black text-emerald-600">{readiness}%</p>
          <p className="text-xs text-slate-400">{diagnostics[0] ? `Last quiz: ${diagnostics[0].overall_score_pct}%` : "Try the 5-min quiz to check"}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500">This Week (Week {activeWeek.week_number})</p>
          <p className="mt-1 text-3xl font-black text-indigo-600">{weekPct}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${weekPct}%` }} /></div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-indigo-600">Week {activeWeek.week_number}</p>
              <h2 className="text-xl font-black text-slate-900">{activeWeek.title}</h2>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => addAdaptiveTask("reinforce")} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">+ Easy Practice</button>
              <button type="button" onClick={() => addAdaptiveTask("stretch")} className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700">+ Extra Challenge</button>
            </div>
          </div>

          <div className="space-y-2.5">
            {activeWeek.tasks.map((t) => (
              <div key={t.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${t.status === "completed" ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200 bg-white"}`}>
                <div>
                  <p className={`text-sm font-bold ${t.status === "completed" ? "line-through text-slate-400" : "text-slate-900"}`}>{t.title}</p>
                  <p className="text-xs text-slate-500">{t.description}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">Day {t.day_number} · {t.estimated_minutes} min</span>
                    {t.resource_url ? (
                      <a href={t.resource_url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">
                        Open Link ↗
                      </a>
                    ) : null}
                  </div>
                </div>
                <select
                  value={t.status}
                  onChange={(e) => updateTaskStatus(activeWeek.week_number, t.id, e.target.value as "pending" | "in_progress" | "completed")}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                >
                  <option value="pending">To Do</option>
                  <option value="in_progress">Doing</option>
                  <option value="completed">Done ✓</option>
                </select>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-base font-black text-slate-900">Your Skills vs Goal</h2>
            <SkillRadarChart items={radarItems} />
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-base font-black text-slate-900">Other Tools</h2>
            <div className="grid gap-2 text-xs font-bold">
              <Link href="/diagnostic" className="rounded-xl bg-sky-50 px-4 py-3 text-sky-800 hover:bg-sky-100">Take Quick Skill Quiz →</Link>
              <Link href="/prep" className="rounded-xl bg-rose-50 px-4 py-3 text-rose-800 hover:bg-rose-100">Practice Interview Answers →</Link>
              <Link href="/careers" className="rounded-xl bg-slate-100 px-4 py-3 text-slate-800 hover:bg-slate-200">Switch Career Path →</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
