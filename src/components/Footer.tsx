import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 bg-slate-950 px-4 py-10 text-slate-300 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-black text-white">
              CP
            </div>
            <span className="text-lg font-black text-white">
              Career<span className="text-indigo-400">Pathfinder</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Find a career you&apos;ll love, get a simple daily study plan, and track your progress — all in one place.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Explore</h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link href="/careers" className="hover:text-white">All 12 Careers</Link></li>
            <li><Link href="/assessment" className="hover:text-white">Find My Career</Link></li>
            <li><Link href="/ml-lab" className="hover:text-white">How It Works</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">My Tools</h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link href="/dashboard" className="hover:text-white">My Daily Plan</Link></li>
            <li><Link href="/roadmap" className="hover:text-white">Step-by-Step Map</Link></li>
            <li><Link href="/diagnostic" className="hover:text-white">Quick Skill Quiz</Link></li>
            <li><Link href="/prep" className="hover:text-white">Practice Interviews</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Your Privacy</h3>
          <p className="text-xs leading-relaxed text-slate-400">
            Your quiz answers, daily tasks, and interview practice stay private to you.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-7xl border-t border-slate-800 pt-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Career Pathfinder. All rights reserved.
      </div>
    </footer>
  );
}
