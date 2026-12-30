"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Mic, MicOff, RefreshCw, Sparkles } from "lucide-react";
import { CAREER_BY_SLUG, CAREERS, gradeInterviewAnswer } from "@/lib/engine";
import { useCP } from "@/components/CPProvider";

const CHECKLIST = [
  { key: "resume_ats", label: "Clean 1-page resume with numbers & results" },
  { key: "portfolio", label: "Best projects online with links & screenshots" },
  { key: "fundamentals", label: "Reviewed basic concepts for my chosen career" },
  { key: "mock_interview", label: "Practiced at least 3 interview answers" },
  { key: "aptitude", label: "Solved 1 quick aptitude practice test" },
  { key: "apply", label: "Shortlisted 15 jobs, internships, or exams" },
];

const SIMPLE_SCORE_LABELS: Record<string, string> = {
  structure: "Clear Order",
  depth: "Good Details",
  impact: "Real Numbers",
  clarity: "Easy to Read",
};

const APTITUDE_QS = [
  {
    q: "A laptop costs ₹50,000. It gets a 20% discount. What is the new price?",
    options: ["₹38,000", "₹40,000", "₹42,000", "₹45,000"],
    answer: 1,
    why: "20% of ₹50,000 = ₹10,000. So ₹50,000 − ₹10,000 = ₹40,000.",
  },
  {
    q: "Find the next number: 3, 6, 12, 24, __",
    options: ["36", "42", "48", "50"],
    answer: 2,
    why: "Each number doubles (×2), so 24 × 2 = 48.",
  },
  {
    q: "A train travels 180 km in 3 hours. What is its average speed?",
    options: ["50 km/h", "55 km/h", "60 km/h", "70 km/h"],
    answer: 2,
    why: "Speed = Distance ÷ Time = 180 ÷ 3 = 60 km/h.",
  },
  {
    q: "If 4 students finish a task in 6 days, how many days will 6 students take?",
    options: ["3 days", "4 days", "5 days", "8 days"],
    answer: 1,
    why: "Total work = 4 × 6 = 24 student-days. With 6 students: 24 ÷ 6 = 4 days.",
  },
  {
    q: "In a class of 40, 25% failed a quiz. How many passed?",
    options: ["10", "25", "30", "35"],
    answer: 2,
    why: "25% of 40 = 10 failed, so 40 − 10 = 30 passed.",
  },
  {
    q: "All coders like coffee. Sam is a coder. Which must be true?",
    options: ["Sam hates coffee", "Sam likes coffee", "Everyone is a coder", "Coffee makes coders"],
    answer: 1,
    why: "Because Sam belongs to the group 'coders', and all coders like coffee.",
  },
];

type Tab = "interviews" | "resume" | "aptitude" | "checklist";

export default function PrepPage() {
  const { roadmap, prepChecklist, interviews, togglePrep, addInterview, toast } = useCP();
  const [tab, setTab] = useState<Tab>("interviews");
  const [careerSlug, setCareerSlug] = useState(roadmap?.career_slug ?? CAREERS[0].slug);
  const career = useMemo(() => CAREER_BY_SLUG.get(careerSlug) ?? CAREERS[0], [careerSlug]);

  // Interviews state
  const [question, setQuestion] = useState(career.interview_questions[0]?.q ?? "");
  const [answer, setAnswer] = useState("");
  const [secs, setSecs] = useState(0);
  const [listening, setListening] = useState(false);
  const [graded, setGraded] = useState<ReturnType<typeof gradeInterviewAnswer> | null>(null);
  const timerRef = useRef<number | null>(null);
  const recRef = useRef<{ stop: () => void } | null>(null);

  // Resume Bullet Helper state
  const [weakLine, setWeakLine] = useState("");
  const [toolUsed, setToolUsed] = useState("");
  const [resultNum, setResultNum] = useState("");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Aptitude state
  const [aptAns, setAptAns] = useState<Record<number, number>>({});
  const [aptDone, setAptDone] = useState(false);

  const changeCareer = (slug: string) => {
    setCareerSlug(slug);
    const next = CAREER_BY_SLUG.get(slug) ?? CAREERS[0];
    setQuestion(next.interview_questions[0]?.q ?? "");
    setGraded(null);
  };

  const randomQuestion = () => {
    const qs = career.interview_questions;
    if (!qs.length) return;
    const pick = qs[Math.floor(Math.random() * qs.length)];
    setQuestion(pick.q);
    setGraded(null);
    setAnswer("");
    setSecs(0);
  };

  const startTimer = () => {
    if (timerRef.current) return;
    timerRef.current = window.setInterval(() => setSecs((s) => s + 1), 1000);
  };

  const toggleMic = () => {
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }
    const SR = (window as unknown as Record<string, new () => { lang: string; continuous: boolean; interimResults: boolean; onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void; onend: () => void; start: () => void; stop: () => void }> ).SpeechRecognition ||
      (window as unknown as Record<string, new () => { lang: string; continuous: boolean; interimResults: boolean; onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void; onend: () => void; start: () => void; stop: () => void }> ).webkitSpeechRecognition;
    if (!SR) {
      toast("Voice typing works best in Chrome or Edge.");
      return;
    }
    const rec = new SR();
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const last = e.results[e.results.length - 1]?.[0]?.transcript ?? "";
      if (last) setAnswer((prev) => (prev ? `${prev} ${last}` : last));
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    startTimer();
    setListening(true);
    rec.start();
  };

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recRef.current) {
      recRef.current.stop();
      setListening(false);
    }
    const res = gradeInterviewAnswer(career.slug, answer);
    setGraded(res);
    await addInterview({ career_slug: career.slug, question, overall_score: res.overall_score });
  };

  const bullets = useMemo(() => {
    const task = (weakLine || "built a student web app").trim().replace(/\.$/, "");
    const tool = (toolUsed || "Python & SQL").trim();
    const metric = (resultNum || "40% faster").trim();
    return [
      `Built ${task} using ${tool}, achieving ${metric} for real users.`,
      `Designed and launched ${task} with ${tool}, improving results by ${metric}.`,
      `Solved a real problem by creating ${task} (${tool}) — verified outcome: ${metric}.`,
    ];
  }, [weakLine, toolUsed, resultNum]);

  const copyBullet = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      toast("Copied to clipboard!");
      window.setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      toast("Select and copy manually.");
    }
  };

  const checkDone = CHECKLIST.filter((c) => prepChecklist[c.key]).length;
  const checkPct = Math.round((checkDone / CHECKLIST.length) * 100);
  const aptScore = APTITUDE_QS.filter((q, i) => aptAns[i] === q.answer).length;
  const bestScore = interviews.length ? Math.max(...interviews.map((i) => i.overall_score)) : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header + Career Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Get Job Ready</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">Prep Studio</h1>
          <p className="text-sm text-slate-500">Practice interviews, write stronger resume lines, solve quick tests &amp; track readiness.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/resume-analyzer"
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95"
          >
            Open AI Resume Analyzer →
          </Link>
          <span className="text-xs font-bold text-slate-500">Career:</span>
          <select
            value={careerSlug}
            onChange={(e) => changeCareer(e.target.value)}
            className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800"
          >
            {CAREERS.map((c) => (
              <option key={c.slug} value={c.slug}>{c.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Progress Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500">Checklist Ready</p>
          <p className="mt-0.5 text-2xl font-black text-emerald-600">{checkDone}/{CHECKLIST.length} ({checkPct}%)</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500">Answers Practiced</p>
          <p className="mt-0.5 text-2xl font-black text-indigo-600">{interviews.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500">Best Interview Score</p>
          <p className="mt-0.5 text-2xl font-black text-slate-900">{bestScore > 0 ? `${bestScore}/100` : "—"}</p>
        </div>
      </div>

      {/* Clean Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {[
          { id: "interviews", label: "🎤 Interviews" },
          { id: "resume", label: "📝 Resume Helper" },
          { id: "aptitude", label: "🧠 Quick Test" },
          { id: "checklist", label: "✅ Ready List & Links" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as Tab)}
            className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
              tab === t.id
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Interviews */}
      {tab === "interviews" ? (
        <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-black text-slate-900">Practice a real question</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={randomQuestion}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Random
                </button>
                <span className="rounded-full bg-slate-900 px-3 py-1 font-mono text-xs font-bold text-white">
                  {String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}
                </span>
              </div>
            </div>

            <form onSubmit={handleGrade} className="space-y-3">
              <select
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold"
              >
                {career.interview_questions.map((iq) => (
                  <option key={iq.q} value={iq.q}>{iq.q}</option>
                ))}
              </select>

              <div className="relative">
                <textarea
                  required
                  rows={5}
                  value={answer}
                  onFocus={startTimer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer OR click Speak to talk aloud. Try adding a real example or number!"
                  className="w-full rounded-2xl border border-slate-300 p-3.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    listening
                      ? "border-rose-300 bg-rose-50 text-rose-700"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {listening ? "Stop Mic" : "Speak Answer"}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95"
                >
                  Check My Answer →
                </button>
              </div>
            </form>

            {graded ? (
              <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between">
                  <strong className="text-xl text-slate-900">Score: {graded.overall_score}/100</strong>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">{graded.word_count} words</span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {Object.entries(graded.rubric).map(([k, v]) => (
                    <div key={k}>
                      <div className="mb-1 flex justify-between text-[11px] font-bold">
                        <span>{SIMPLE_SCORE_LABELS[k] ?? k}</span><span>{v}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full rounded-full bg-indigo-600" style={{ width: `${v}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs font-bold text-slate-700">Easy tips to score higher:</p>
                <ul className="space-y-1 text-xs text-slate-600">
                  {graded.tips.map((t) => <li key={t}>• {t}</li>)}
                </ul>
              </div>
            ) : null}
          </section>

          <section className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-black text-slate-900">How to answer in 1 minute</h3>
              <ol className="mt-2.5 space-y-2 text-xs text-slate-600">
                <li><strong>1. Problem:</strong> What needed fixing?</li>
                <li><strong>2. Action:</strong> What did <em>you</em> do step by step?</li>
                <li><strong>3. Result:</strong> Share a real number or outcome.</li>
              </ol>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-2 text-sm font-black text-slate-900">Your Past Scores</h3>
              {interviews.length === 0 ? (
                <p className="text-xs text-slate-400">Practice your first answer to see scores here.</p>
              ) : (
                <div className="space-y-2">
                  {interviews.slice(0, 5).map((h, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                      <span className="truncate pr-2">{h.question}</span>
                      <strong className="shrink-0 text-indigo-700">{h.overall_score}/100</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 2: Resume Bullet Rewriter */}
      {tab === "resume" ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                <h2 className="text-xl font-black text-slate-900">Turn weak resume lines into strong ones</h2>
              </div>
              <Link
                href="/resume-analyzer"
                className="text-xs font-extrabold text-indigo-600 hover:underline"
              >
                Full Resume Analyzer →
              </Link>
            </div>
            <p className="mb-4 text-xs text-slate-500">Fill in 3 quick boxes — get 3 clean lines ready to paste into your resume.</p>

            <div className="space-y-3">
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                What did you make or do?
                <input value={weakLine} onChange={(e) => setWeakLine(e.target.value)} placeholder="e.g., an online shopping website" className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-medium" />
              </label>
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                What tools did you use?
                <input value={toolUsed} onChange={(e) => setToolUsed(e.target.value)} placeholder="e.g., Next.js, Supabase, Razorpay" className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-medium" />
              </label>
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                What was the result / number?
                <input value={resultNum} onChange={(e) => setResultNum(e.target.value)} placeholder="e.g., 50+ products, 99% uptime, used by 30 students" className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-medium" />
              </label>
            </div>
          </section>

          <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-black text-slate-900">Ready-to-Copy Resume Lines</h2>
            {bullets.map((b, idx) => (
              <div key={idx} className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs leading-relaxed text-slate-800">{b}</p>
                <button
                  type="button"
                  onClick={() => copyBullet(b, idx)}
                  className="shrink-0 rounded-lg border border-slate-300 bg-white p-2 text-slate-600 hover:text-indigo-600"
                  aria-label="Copy line"
                >
                  {copiedIdx === idx ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            ))}
            <div className="pt-2">
              <p className="mb-1.5 text-xs font-bold text-slate-700">More tips for {career.title}:</p>
              <ul className="space-y-1 text-xs text-slate-600">
                {career.resume_tips.map((t) => <li key={t}>• {t}</li>)}
              </ul>
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 3: Quick Aptitude Test */}
      {tab === "aptitude" ? (
        <section className="mx-auto max-w-3xl space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-slate-900">Quick Placement Test (6 Questions)</h2>
              <p className="text-xs text-slate-500">Math &amp; logic basics asked in almost every college placement.</p>
            </div>
            {aptDone ? (
              <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-sm font-black text-emerald-700">
                Score: {aptScore}/{APTITUDE_QS.length}
              </span>
            ) : null}
          </div>

          <div className="space-y-4">
            {APTITUDE_QS.map((q, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-sm font-bold text-slate-900">{i + 1}. {q.q}</p>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const picked = aptAns[i] === oi;
                    const right = oi === q.answer;
                    let cls = "border-slate-200 bg-white hover:border-indigo-300";
                    if (aptDone && right) cls = "border-emerald-400 bg-emerald-50 text-emerald-800";
                    else if (aptDone && picked && !right) cls = "border-rose-400 bg-rose-50 text-rose-800";
                    else if (picked) cls = "border-indigo-600 bg-indigo-50 text-indigo-800";
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => { if (!aptDone) setAptAns((p) => ({ ...p, [i]: oi })); }}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {aptDone ? <p className="mt-2 text-xs text-slate-600"><strong>Why:</strong> {q.why}</p> : null}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            {!aptDone ? (
              <button
                type="button"
                onClick={() => {
                  setAptDone(true);
                  toast(`Scored ${aptScore}/${APTITUDE_QS.length}!`);
                }}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-xs font-extrabold text-white"
              >
                Check Answers
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setAptAns({}); setAptDone(false); }}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700"
              >
                Try Again
              </button>
            )}
          </div>
        </section>
      ) : null}

      {/* TAB 4: Ready Checklist & Free Resources */}
      {tab === "checklist" ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-900">Ready to Apply Checklist</h2>
              <span className="text-xs font-black text-emerald-600">{checkPct}%</span>
            </div>
            <div className="mb-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${checkPct}%` }} />
            </div>
            <div className="space-y-2">
              {CHECKLIST.map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-3 text-xs font-semibold hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={Boolean(prepChecklist[item.key])}
                    onChange={(e) => togglePrep(item.key, e.target.checked)}
                  />
                  <span className={prepChecklist[item.key] ? "line-through text-slate-400" : "text-slate-800"}>
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-black text-slate-900">Free Study Links for {career.title}</h2>
            <div className="space-y-2.5">
              {career.resources.map((r) => (
                <a
                  key={r.url}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/40"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{r.title} ↗</p>
                    <p className="text-[11px] text-slate-500">{r.type}</p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-600 shadow-sm">{r.level}</span>
                </a>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
