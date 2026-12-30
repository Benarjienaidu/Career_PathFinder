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
            Understand the student. Discover their direction. Build their path. Guide their preparation. Track their growth.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Platform</h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link href="/careers" className="hover:text-white">Explore 12 Careers</Link></li>
            <li><Link href="/assessment" className="hover:text-white">Career Assessment</Link></li>
            <li><Link href="/ml-lab" className="hover:text-white">ML Evaluation Lab</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Workspace</h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link href="/dashboard" className="hover:text-white">Student Dashboard</Link></li>
            <li><Link href="/roadmap" className="hover:text-white">Adaptive Roadmap &amp; DAG</Link></li>
            <li><Link href="/diagnostic" className="hover:text-white">Skill Diagnostic Quiz</Link></li>
            <li><Link href="/prep" className="hover:text-white">Interview Studio</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Trust &amp; Privacy</h3>
          <p className="text-xs leading-relaxed text-slate-400">
            Your assessments, skill diagnostics, and roadmap progress stay private to your account.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-7xl border-t border-slate-800 pt-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Career Pathfinder. All rights reserved.
      </div>
    </footer>
  );
}
