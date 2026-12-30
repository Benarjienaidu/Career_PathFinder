"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileText, Sparkles, Upload, XCircle } from "lucide-react";
import { CAREER_BY_SLUG, CAREERS } from "@/lib/engine";
import { analyzeResume, SAMPLE_RESUME, type ResumeAnalysisResult } from "@/lib/resumeAnalyzer";
import { useCP } from "@/components/CPProvider";

function barClass(score: number) {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-indigo-600";
  return "bg-amber-500";
}

export default function ResumeAnalyzerPage() {
  const { roadmap, toast } = useCP();
  const [careerSlug, setCareerSlug] = useState(roadmap?.career_slug ?? CAREERS[0].slug);
  const [resumeText, setResumeText] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);

  const career = useMemo(() => CAREER_BY_SLUG.get(careerSlug) ?? CAREERS[0], [careerSlug]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      toast("Please upload a file smaller than 300 KB.");
      e.target.value = "";
      return;
    }
    const text = await file.text();
    setResumeText(text);
    toast(`Loaded ${file.name}`);
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (resumeText.trim().length < 25) {
      toast("Please paste at least a few lines of your resume first.");
      return;
    }
    const res = analyzeResume(career.slug, career.title, resumeText, jobDesc);
    setResult(res);
    toast(`Resume scored ${res.overall_score}/100!`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Resume Check &amp; Upgrade</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">AI Resume Analyzer</h1>
          <p className="text-sm text-slate-500">
            Paste your resume text (or upload a .txt / .md file) for an instant score, missing keywords &amp; line-by-line fixes.
          </p>
        </div>
        <Link
          href="/prep"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Prep Studio
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        {/* Input Form */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
              <FileText className="h-5 w-5 text-indigo-600" /> Your Resume
            </h2>
            <button
              type="button"
              onClick={() => {
                setResumeText(SAMPLE_RESUME);
                toast("Sample resume loaded — click Analyze My Resume!");
              }}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              Load Sample Resume
            </button>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-4">
            <label className="block space-y-1 text-xs font-bold text-slate-700">
              Target Career
              <select
                value={careerSlug}
                onChange={(e) => setCareerSlug(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                {CAREERS.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.title}</option>
                ))}
              </select>
            </label>

            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-700">Upload a Text Resume (optional: .txt or .md)</span>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600 hover:border-indigo-400 hover:bg-indigo-50/40">
                <Upload className="h-4 w-4 text-indigo-600" />
                Choose .txt or .md file
                <input type="file" accept=".txt,.md,text/plain,text/markdown" onChange={handleFile} className="hidden" />
              </label>
              <p className="text-[11px] text-slate-400">
                Have a PDF? Open it, press Ctrl+A then Ctrl+C, and paste below. Everything runs privately inside your browser.
              </p>
            </div>

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              Paste Resume Text
              <textarea
                rows={10}
                required
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your name, email, education, skills, projects, and internship bullets here..."
                className="w-full rounded-2xl border border-slate-300 p-3.5 text-sm font-normal outline-none focus:border-indigo-500"
              />
            </label>

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              Job Description (optional — check extra keywords)
              <textarea
                rows={3}
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder="Optional: paste a job or internship post to see which words you should match."
                className="w-full rounded-2xl border border-slate-300 p-3 text-xs font-normal outline-none focus:border-indigo-500"
              />
            </label>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" /> Analyze My Resume →
            </button>
          </form>
        </section>

        {/* Results Panel */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          {!result ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <FileText className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Ready to check your resume</h3>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Paste your resume on the left (or click <strong>Load Sample Resume</strong>) and press <strong>Analyze My Resume</strong>.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Resume Score</p>
                  <p className="text-4xl font-black text-slate-900">
                    {result.overall_score}<span className="text-lg font-bold text-slate-400">/100</span>
                  </p>
                  <p
                    className={`mt-0.5 text-xs font-bold ${
                      result.overall_score >= 80
                        ? "text-emerald-600"
                        : result.overall_score >= 60
                        ? "text-indigo-600"
                        : "text-amber-600"
                    }`}
                  >
                    {result.verdict}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
                  {result.word_count} words · {result.number_count} numbers
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-600">{result.summary}</p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["Keywords", result.scores.keywords],
                  ["Impact", result.scores.impact],
                  ["Sections", result.scores.sections],
                  ["Length", result.scores.length],
                ].map(([label, val]) => (
                  <div key={String(label)}>
                    <div className="mb-1 flex justify-between text-[11px] font-bold text-slate-700">
                      <span>{label}</span>
                      <span>{val}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${barClass(Number(val))}`} style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Top Ways to Improve</p>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {result.tips.map((t) => <li key={t}>• {t}</li>)}
                </ul>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Keywords Found</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.found_keywords.length ? (
                    result.found_keywords.map((k) => (
                      <span key={k} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        ✓ {k}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">No matching keywords found yet.</span>
                  )}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Helpful Keywords to Add (if true for you)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.missing_keywords.length ? (
                    result.missing_keywords.map((k) => (
                      <span key={k} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        + {k}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">Great keyword coverage!</span>
                  )}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Key Sections Check</p>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {result.sections.map((s) => (
                    <div
                      key={s.key}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold ${
                        s.present ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      <span>{s.label}</span>
                      {s.present ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Lines Worth Strengthening
                </p>
                {result.line_fixes.length ? (
                  <div className="space-y-2">
                    {result.line_fixes.map((f, i) => (
                      <div key={i} className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3 text-xs">
                        <p className="font-bold text-amber-800">{f.issue}</p>
                        <p className="my-1 text-slate-700">&ldquo;{f.line}&rdquo;</p>
                        <p className="text-slate-600">{f.fix}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No weak phrases flagged — nice writing!</p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
