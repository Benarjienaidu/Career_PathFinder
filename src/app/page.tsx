import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Compass, Map, MessageSquare, Sparkles, Trophy } from "lucide-react";
import { CAREERS } from "@/lib/engine";

const ICONS = ["💻", "🤖", "📊", "🛡️", "⚙️", "🔌", "📋", "💰", "🎨", "🔬", "🏛️", "🚀"];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6">
      {/* Big Friendly Hero */}
      <section className="relative overflow-hidden rounded-[2.2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-8 text-white shadow-2xl shadow-indigo-200 sm:p-14">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.85fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold text-white backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Made for students &amp; beginners
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl">
              Not sure what to become?
              <br />
              <span className="text-amber-200">We&apos;ll figure it out together.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-indigo-50">
              Answer a few easy questions. We show you careers that fit <strong>you</strong>, give you a simple daily study plan that fits your free time, and help you get ready for jobs &amp; internships.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/assessment"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-black text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-50"
              >
                Find My Career (2 mins) <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/35 bg-white/10 px-6 py-4 text-sm font-bold text-white backdrop-blur hover:bg-white/20"
              >
                See My Daily Plan
              </Link>
            </div>
          </div>

          {/* Preview Card */}
          <div className="rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold text-emerald-700">
                Top Match · 94%
              </span>
              <span className="text-2xl">🤖</span>
            </div>
            <h3 className="mt-3 text-xl font-black">AI &amp; Machine Learning</h3>
            <p className="mt-1 text-xs text-slate-500">Great match for your curiosity &amp; problem-solving style.</p>
            <div className="mt-4 space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span>How much you&apos;ll enjoy it</span><span className="text-indigo-600">92%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100"><div className="h-full w-[92%] rounded-full bg-indigo-600" /></div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span>How ready you are today</span><span className="text-emerald-600">68%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100"><div className="h-full w-[68%] rounded-full bg-emerald-500" /></div>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-slate-50 p-3.5 text-xs">
              <p className="font-extrabold text-slate-800">Today&apos;s simple goal (2 hrs)</p>
              <p className="mt-1 flex items-center gap-1.5 text-slate-600">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Learn Python lists &amp; loops
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-slate-600">
                <CheckCircle2 className="h-3.5 w-3.5 text-slate-300" /> Try 3 easy practice problems
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Easy Steps */}
      <section>
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-black text-slate-900">How it works in 3 easy steps</h2>
          <p className="mt-2 text-sm text-slate-500">No confusing words. Just clear direction.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { num: "1", icon: Compass, color: "bg-indigo-100 text-indigo-600", title: "Tell us about you", desc: "Share what subjects you like, what you're good at, and how many hours you have each day." },
            { num: "2", icon: Map, color: "bg-emerald-100 text-emerald-600", title: "Get your personal plan", desc: "Pick a career you like and get a simple week-by-week and day-by-day checklist." },
            { num: "3", icon: Trophy, color: "bg-amber-100 text-amber-600", title: "Practice & get ready", desc: "Check off tasks, test your skills with a quick quiz, and practice interview answers." },
          ].map((s) => (
            <div key={s.num} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${s.color}`}>
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{s.num}. {s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* All 12 Careers Visual Grid */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-black text-slate-900">Pick from 12 real careers</h2>
            <p className="mt-1 text-sm text-slate-500">Tech, business, design, engineering, government exams &amp; more.</p>
          </div>
          <Link href="/careers" className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800">
            See All Careers →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAREERS.map((c, idx) => (
            <Link
              key={c.slug}
              href="/careers"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{ICONS[idx % ICONS.length]}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-500">{c.domain}</span>
              </div>
              <h3 className="mt-3 text-base font-extrabold text-slate-900 group-hover:text-indigo-600">{c.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{c.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Extra Helpful Tools */}
      <section className="grid gap-5 md:grid-cols-2">
        <Link href="/diagnostic" className="flex items-start gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">Quick Skill Quiz (5 mins)</h3>
            <p className="mt-1 text-sm text-slate-500">Find out what you already know and spot your strongest hidden talents.</p>
          </div>
        </Link>
        <Link href="/prep" className="flex items-start gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">Practice Interviews</h3>
            <p className="mt-1 text-sm text-slate-500">Write answers to real interview questions and get instant score &amp; simple tips.</p>
          </div>
        </Link>
      </section>

      {/* Simple Pricing */}
      <section className="rounded-[2rem] bg-slate-900 p-8 text-white sm:p-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-300">Free to start</span>
            <h2 className="mt-3 text-3xl font-black">Ready to stop guessing?</h2>
            <p className="mt-2 text-sm text-slate-300">
              Start free right now. Save your plan online anytime with Google Sign-In.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/assessment" className="rounded-2xl bg-indigo-500 px-6 py-3 text-sm font-extrabold text-white hover:bg-indigo-400">
                Start Free Quiz →
              </Link>
              <Link href="/auth" className="rounded-2xl border border-white/20 px-6 py-3 text-sm font-bold text-white hover:bg-white/10">
                Sign In with Google
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-white/10 p-5">
              <p className="text-2xl font-black">₹0</p>
              <p className="mt-1 text-xs font-bold text-indigo-200">Free Plan</p>
              <p className="mt-1 text-[11px] text-slate-300">Quiz, Matches &amp; Daily Plan</p>
            </div>
            <div className="rounded-2xl bg-indigo-600/80 p-5">
              <p className="text-2xl font-black">₹199</p>
              <p className="mt-1 text-xs font-bold text-amber-200">Pro / month</p>
              <p className="mt-1 text-[11px] text-indigo-100">Coming soon for students</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
