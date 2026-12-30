"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ASSESSMENT_OPTIONS, SKILL_DIMENSIONS } from "@/lib/engine";
import { useCP } from "@/components/CPProvider";
import type { AssessmentInput } from "@/lib/types";

const STEP_LABELS = ["A. Education", "B. Interests", "C. Skills", "D. Preferences", "E. Goals & Time"];

export default function AssessmentPage() {
  const router = useRouter();
  const { assessment, saveAssessment } = useCP();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState<AssessmentInput>(
    assessment ?? {
      education_level: "Undergraduate (Year 1–2)",
      academic_stream: "Computer Science / IT",
      subjects_studied: ["Programming", "Mathematics"],
      enjoyed_subjects: ["Programming", "Mathematics"],
      activities_liked: ["Building apps or websites"],
      curious_fields: [],
      interests_summary: "",
      skill_levels: Object.fromEntries(SKILL_DIMENSIONS.map((d) => [d.key, 2])),
      known_tools: "",
      work_style: "balanced",
      learning_style: "practical",
      disliked_areas: [],
      situational_answers: { sit_problem: "build", sit_reward: "product", sit_stuck: "hands_on" },
      primary_goal: "internship",
      study_hours_per_day: 2.5,
      timeline_weeks: 6,
    }
  );
  const [curiousText, setCuriousText] = useState(form.curious_fields.join(", "));
  const [dislikedText, setDislikedText] = useState(form.disliked_areas.join(", "));

  const toggleArr = (key: "subjects_studied" | "enjoyed_subjects" | "activities_liked", val: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val],
    }));
  };

  const handleSubmit = async () => {
    setBusy(true);
    try {
      await saveAssessment({
        ...form,
        curious_fields: curiousText.split(",").map((s) => s.trim()).filter(Boolean),
        disliked_areas: dislikedText.split(",").map((s) => s.trim()).filter(Boolean),
      });
      router.push("/results");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Personalized Discovery</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">Let&apos;s understand you first</h1>
          <p className="text-sm text-slate-500">We separate what you enjoy from what you currently know — beginners are never rejected.</p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">Step {step + 1} of {STEP_LABELS.length}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {STEP_LABELS.map((lbl, idx) => (
          <button
            key={lbl}
            type="button"
            onClick={() => setStep(idx)}
            className={`rounded-xl border px-2 py-2 text-center text-xs font-bold transition ${
              idx === step
                ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                : idx < step
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {step === 0 ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Education Level
                <select value={form.education_level} onChange={(e) => setForm({ ...form, education_level: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium">
                  {ASSESSMENT_OPTIONS.education_levels.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Academic Stream
                <select value={form.academic_stream} onChange={(e) => setForm({ ...form, academic_stream: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium">
                  {ASSESSMENT_OPTIONS.streams.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            </div>
            <div>
              <p className="mb-2 text-xs font-bold text-slate-700">Subjects you&apos;ve studied</p>
              <div className="flex flex-wrap gap-2">
                {ASSESSMENT_OPTIONS.subjects.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleArr("subjects_studied", sub)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      form.subjects_studied.includes(sub) ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-bold text-slate-700">Subjects you genuinely enjoy</p>
              <div className="flex flex-wrap gap-2">
                {ASSESSMENT_OPTIONS.subjects.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleArr("enjoyed_subjects", sub)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      form.enjoyed_subjects.includes(sub) ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-bold text-slate-700">Activities you gravitate toward</p>
              <div className="flex flex-wrap gap-2">
                {ASSESSMENT_OPTIONS.activities.map((act) => (
                  <button
                    key={act}
                    type="button"
                    onClick={() => toggleArr("activities_liked", act)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      form.activities_liked.includes(act) ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                    }`}
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>
            <label className="block space-y-1.5 text-xs font-bold text-slate-700">
              Fields you&apos;re curious about (comma-separated)
              <input value={curiousText} onChange={(e) => setCuriousText(e.target.value)} placeholder="e.g., AI, Product, Finance, Robotics, UPSC" className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-medium" />
            </label>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">Rate honestly (0 = brand new, 5 = strong independent level). Helps pick your exact starting week.</p>
            {SKILL_DIMENSIONS.map((d) => (
              <div key={d.key} className="grid items-center gap-3 border-b border-slate-100 py-2.5 sm:grid-cols-[200px_1fr_48px]">
                <div>
                  <p className="text-xs font-bold text-slate-800">{d.label}</p>
                  <p className="text-[11px] text-slate-400">{d.hint}</p>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={form.skill_levels[d.key] ?? 2}
                  onChange={(e) => setForm({ ...form, skill_levels: { ...form.skill_levels, [d.key]: Number(e.target.value) } })}
                  className="accent-indigo-600"
                />
                <span className="rounded-lg bg-indigo-50 py-1 text-center text-xs font-extrabold text-indigo-700">
                  {form.skill_levels[d.key] ?? 2}/5
                </span>
              </div>
            ))}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Work Style
                <select value={form.work_style} onChange={(e) => setForm({ ...form, work_style: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                  <option value="balanced">Balanced (Solo + Team)</option>
                  <option value="individual">Mostly Independent</option>
                  <option value="team">Highly Collaborative</option>
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Learning Style
                <select value={form.learning_style} onChange={(e) => setForm({ ...form, learning_style: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                  <option value="practical">Hands-on Projects</option>
                  <option value="balanced">Mix of Theory &amp; Practice</option>
                  <option value="theoretical">Deep Theory &amp; Reading</option>
                </select>
              </label>
            </div>
            {ASSESSMENT_OPTIONS.situational_questions.map((sq) => (
              <div key={sq.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-2 text-xs font-bold text-slate-800">{sq.question}</p>
                <div className="flex flex-wrap gap-2">
                  {sq.options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm({ ...form, situational_answers: { ...form.situational_answers, [sq.id]: opt.value } })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        form.situational_answers[sq.id] === opt.value ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <label className="block space-y-1.5 text-xs font-bold text-slate-700">
              Areas you dislike (optional, comma-separated)
              <input value={dislikedText} onChange={(e) => setDislikedText(e.target.value)} placeholder="e.g., finance, mechanical" className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-medium" />
            </label>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Primary Goal
                <select value={form.primary_goal} onChange={(e) => setForm({ ...form, primary_goal: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                  {ASSESSMENT_OPTIONS.goals.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Study Hours / Day
                <input type="number" step={0.5} min={0.5} max={8} value={form.study_hours_per_day} onChange={(e) => setForm({ ...form, study_hours_per_day: Number(e.target.value) })} className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" />
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Timeline (Weeks)
                <input type="number" min={4} max={12} value={form.timeline_weeks} onChange={(e) => setForm({ ...form, timeline_weeks: Number(e.target.value) })} className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" />
              </label>
            </div>
            <label className="block space-y-1.5 text-xs font-bold text-slate-700">
              Short note about your interests (optional)
              <textarea value={form.interests_summary} onChange={(e) => setForm({ ...form, interests_summary: e.target.value })} rows={3} placeholder="What kind of impact or work excites you?" className="w-full rounded-xl border border-slate-300 p-3 text-sm font-medium" />
            </label>
          </div>
        ) : null}

        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
          >
            ← Previous
          </button>
          {step < STEP_LABELS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1))}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Next Step →
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={handleSubmit}
              className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
            >
              {busy ? "Analyzing..." : "Analyze My Career Matches →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
