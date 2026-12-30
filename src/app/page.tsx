import Link from "next/link";
import { ArrowRight, BrainCircuit, CheckCircle2, Compass, GitBranch, Sparkles, Target } from "lucide-react";
import { CAREERS } from "@/lib/engine";

export default function HomePage() {
  const domains = [...new Set(CAREERS.map((c) => c.domain))];

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-8 text-white shadow-2xl sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" /> AI-Powered Career Guidance Platform
            </span>
            <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              From career confusion to a{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                personalized path
              </span>{" "}
              to growth.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Every student has different interests, skills, strengths, and daily hours. Career Pathfinder combines real ML scoring, prerequisite dependency roadmaps, objective skill diagnostics, and interactive interview prep across 12 diverse careers.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/assessment"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-900/50 hover:opacity-95"
              >
                Start Free Assessment <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/ml-lab"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur hover:bg-white/15"
              >
                Inspect ML Lab
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur">
            <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-200">
              How Career Pathfinder Works
            </p>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
              <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /><span><strong>6-Part Discovery:</strong> Education, interests, skills, preferences &amp; realistic daily hours.</span></li>
              <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /><span><strong>Interest ≠ Readiness:</strong> Never discourages curious beginners; maps exact gaps.</span></li>
              <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /><span><strong>DAG Roadmap:</strong> Clickable prerequisite graph + daily tasks scaled to your schedule.</span></li>
              <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /><span><strong>Verify &amp; Practice:</strong> Calibration quiz &amp; live Interview Studio rubric grader.</span></li>
            </ul>
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-slate-950/50 p-3 text-center">
                <p className="text-lg font-black text-indigo-300">12</p>
                <p className="text-[10px] text-slate-300">Career Tracks</p>
              </div>
              <div className="rounded-xl bg-slate-950/50 p-3 text-center">
                <p className="text-lg font-black text-emerald-300">96.9%</p>
                <p className="text-[10px] text-slate-300">5-Fold CV</p>
              </div>
              <div className="rounded-xl bg-slate-950/50 p-3 text-center">
                <p className="text-lg font-black text-amber-300">100%</p>
                <p className="text-[10px] text-slate-300">Top-3 Acc</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section>
        <div className="mb-6">
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Built for Real Progress</p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">One connected career execution workspace</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BrainCircuit, title: "Explainable ML Scoring", desc: "Real ensemble probabilities + transparent positive & gap attribution bars." },
            { icon: GitBranch, title: "Prerequisite DAG Graph", desc: "Topological module order with Critical Path hours and clickable milestones." },
            { icon: Target, title: "Skill Calibration Quiz", desc: "Detects Hidden Strengths vs Overconfident Gaps comparing quiz vs self-rating." },
            { icon: Compass, title: "Interview Rubric Studio", desc: "Timed practice scored on Structure, Depth, Impact & Clarity with rewrite tips." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Diverse Career Tracks */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Beyond Just IT</p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">12 diverse career directions</h2>
            <p className="text-xs text-slate-500">{domains.join(" · ")}</p>
          </div>
          <Link href="/careers" className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
            View All 12 Paths →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAREERS.slice(0, 8).map((c) => (
            <Link
              key={c.slug}
              href="/careers"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              style={{ borderTop: `4px solid ${c.accent}` }}
            >
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                {c.domain}
              </span>
              <h3 className="mt-2 text-sm font-extrabold text-slate-900">{c.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{c.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Startup Plans */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">Free Forever</span>
          <h3 className="mt-3 text-2xl font-black text-slate-900">Explorer — ₹0</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            <li>• Full 6-part career discovery assessment</li>
            <li>• Top matches with XAI attribution reasoning</li>
            <li>• Personalized roadmap &amp; prerequisite DAG graph</li>
            <li>• ML Lab benchmarks &amp; all 12 career blueprints</li>
          </ul>
          <Link href="/assessment" className="mt-6 inline-block rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50">
            Start Free →
          </Link>
        </div>

        <div className="rounded-3xl border-t-4 border-indigo-600 bg-white p-7 shadow-lg shadow-indigo-100">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">Early Access</span>
          <h3 className="mt-3 text-2xl font-black text-slate-900">
            Pro — ₹199 <span className="text-sm font-semibold text-slate-500">/ month</span>
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li>• Adaptive reinforcement drills &amp; stretch challenges</li>
            <li>• Objective skill diagnostic &amp; calibration history</li>
            <li>• Unlimited Interview Studio rubric grading</li>
            <li>• Cloud sync with Google Sign-In across devices</li>
          </ul>
          <Link href="/auth" className="mt-6 inline-block rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:opacity-95">
            Sign In / Claim Free Beta →
          </Link>
        </div>
      </section>
    </div>
  );
}
