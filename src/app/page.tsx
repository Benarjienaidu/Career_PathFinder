import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Map, MessageSquare, Sparkles, Trophy } from "lucide-react";
import { CAREERS } from "@/lib/engine";
import { CareerCompass3D } from "@/components/CareerCompass3D";
import { TiltCard } from "@/components/TiltCard";

const ICONS = ["💻", "🤖", "📊", "🛡️", "⚙️", "🔌", "📋", "💰", "🎨", "🔬", "🏛️", "🚀"];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6">
      {/* Big Vibrant Hero with Watermark-Free Interactive 3D Career Compass */}
      <section className="relative overflow-hidden rounded-[2.2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 p-8 text-white shadow-2xl shadow-indigo-200/70 sm:p-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-violet-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold text-indigo-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Made for students &amp; beginners
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl">
              Not sure what to become?
              <br />
              <span className="bg-gradient-to-r from-amber-200 via-sky-200 to-emerald-200 bg-clip-text text-transparent">
                We&apos;ll figure it out together.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-indigo-100/90">
              Take a quick 2-minute quiz. Discover careers that match <strong>you</strong>, get an easy daily plan for your free time, and check your progress as you grow.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/assessment"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-black text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-50"
              >
                Find My Career (2 mins) <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/results"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-4 text-sm font-bold text-white backdrop-blur hover:bg-white/20"
              >
                See My Results
              </Link>
            </div>
            <p className="mt-4 text-xs text-indigo-200/80">
              Move your mouse around the 3D galaxy → 12 careers orbiting around <strong>you</strong>
            </p>
          </div>

          <div className="relative flex flex-col items-center">
            <CareerCompass3D />
            <div className="mt-1 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-indigo-100">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur">12 Real Careers</span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur">Daily Checklist</span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur">100% Free to Start</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Easy Steps with 3D Hover Tilt */}
      <section>
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-black text-slate-900">How it works in 3 easy steps</h2>
          <p className="mt-2 text-sm text-slate-500">Simple words. Clear plan. Real progress.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { num: "1", icon: Compass, color: "bg-indigo-100 text-indigo-600", title: "Tell us about you", desc: "Share what subjects you like, what you're good at, and how many hours you have each day." },
            { num: "2", icon: Map, color: "bg-emerald-100 text-emerald-600", title: "Get your personal plan", desc: "Pick a career you like and get a simple week-by-week and day-by-day checklist." },
            { num: "3", icon: Trophy, color: "bg-amber-100 text-amber-600", title: "Practice & get ready", desc: "Check off tasks, test your skills with a quick quiz, and practice interview answers." },
          ].map((s) => (
            <TiltCard key={s.num} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm hover:shadow-xl">
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${s.color}`}>
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{s.num}. {s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{s.desc}</p>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* 12 Careers with 3D Tilt Cards */}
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
            <TiltCard
              key={c.slug}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-indigo-300 hover:shadow-lg"
              style={{ borderTop: `4px solid ${c.accent}` }}
            >
              <Link href="/careers" className="block p-5">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{ICONS[idx % ICONS.length]}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-500">{c.domain}</span>
                </div>
                <h3 className="mt-3 text-base font-extrabold text-slate-900">{c.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{c.tagline}</p>
              </Link>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Extra Helpful Tools */}
      <section className="grid gap-5 md:grid-cols-2">
        <TiltCard className="rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-indigo-300 hover:shadow-lg">
          <Link href="/diagnostic" className="flex items-start gap-4 p-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">Quick Skill Quiz (5 mins)</h3>
              <p className="mt-1 text-sm text-slate-500">Find out what you already know and spot your strongest hidden talents.</p>
            </div>
          </Link>
        </TiltCard>
        <TiltCard className="rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-indigo-300 hover:shadow-lg">
          <Link href="/prep" className="flex items-start gap-4 p-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <MessageSquare className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">Practice Interviews</h3>
              <p className="mt-1 text-sm text-slate-500">Write answers to real interview questions and get instant score &amp; simple tips.</p>
            </div>
          </Link>
        </TiltCard>
      </section>
    </div>
  );
}
