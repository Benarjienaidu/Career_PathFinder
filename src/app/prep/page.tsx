"use client";

import React, { useRef, useState } from "react";
import { CAREER_BY_SLUG, CAREERS, gradeInterviewAnswer } from "@/lib/engine";
import { useCP } from "@/components/CPProvider";

const CHECKLIST = [
  { key: "resume_ats", label: "Tailored 1-page resume with measurable project bullets" },
  { key: "portfolio", label: "Public GitHub / portfolio deck with README & screenshots" },
  { key: "fundamentals", label: "Revised top 5 core domain concepts & past mistakes" },
  { key: "mock_interview", label: "Completed at least 2 timed mock interviews" },
  { key: "aptitude", label: "Practiced 3 timed aptitude / case-study drills" },
  { key: "apply", label: "Shortlisted 15 target internships, jobs, or exams" },
];

export default function PrepPage() {
  const { roadmap, prepChecklist, interviews, togglePrep, addInterview } = useCP();
  const career = CAREER_BY_SLUG.get(roadmap?.career_slug ?? "") ?? CAREERS[0];
  const [question, setQuestion] = useState(career.interview_questions[0]?.q ?? "");
  const [answer, setAnswer] = useState("");
  const [secs, setSecs] = useState(0);
  const [graded, setGraded] = useState<ReturnType<typeof gradeInterviewAnswer> | null>(null);
  const timerRef = useRef<number | null>(null);

  const startTimer = () => {
    if (timerRef.current) return;
    timerRef.current = window.setInterval(() => setSecs((s) => s + 1), 1000);
  };

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const res = gradeInterviewAnswer(career.slug, answer);
    setGraded(res);
    await addInterview({ career_slug: career.slug, question, overall_score: res.overall_score });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Internship &amp; Job Readiness</p>
        <h1 className="mt-1 text-3xl font-black text-slate-900">{career.title} Prep Studio</h1>
        <p className="text-sm text-slate-500">Timed Mock Interview Rubric Grader, resume tips, resources &amp; application checklist.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">4-Dimension Smart Rubric</span>
              <h2 className="mt-1 text-xl font-black text-slate-900">Mock Interview Simulator</h2>
            </div>
            <span className="rounded-full bg-slate-900 px-3 py-1 font-mono text-xs font-bold text-white">
              {String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}
            </span>
          </div>

          <form onSubmit={handleGrade} className="space-y-3">
            <select value={question} onChange={(e) => setQuestion(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
              {career.interview_questions.map((iq) => (
                <option key={iq.q} value={iq.q}>[{iq.category}] {iq.q}</option>
              ))}
            </select>
            <textarea
              required
              rows={5}
              value={answer}
              onFocus={startTimer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write your answer (60–150 words, include structure, concepts & metrics)..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-indigo-500"
            />
            <button type="submit" className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-extrabold text-white hover:opacity-95">
              Grade My Answer →
            </button>
          </form>

          {graded ? (
            <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <strong className="text-lg text-slate-900">Score: {graded.overall_score}/100</strong>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">{graded.word_count} words</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {Object.entries(graded.rubric).map(([k, v]) => (
                  <div key={k}>
                    <div className="mb-1 flex justify-between text-[11px] font-bold capitalize"><span>{k}</span><span>{v}</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${v}%` }} /></div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-700"><strong>Feedback:</strong> {graded.feedback}</p>
              <ul className="space-y-1 text-xs text-slate-600">
                {graded.tips.map((t) => <li key={t}>• {t}</li>)}
              </ul>
            </div>
          ) : null}

          {interviews.length > 0 ? (
            <div className="mt-5 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recent Attempts</p>
              {interviews.slice(0, 4).map((h, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                  <span className="truncate pr-2">{h.question}</span>
                  <strong className="shrink-0 text-indigo-700">{h.overall_score}/100</strong>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        <div className="space-y-5">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-base font-black text-slate-900">Readiness Checklist</h2>
            <div className="space-y-2">
              {CHECKLIST.map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={Boolean(prepChecklist[item.key])}
                    onChange={(e) => togglePrep(item.key, e.target.checked)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-base font-black text-slate-900">Resume Tips</h2>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {career.resume_tips.map((t) => <li key={t}>• {t}</li>)}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
