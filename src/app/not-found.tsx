import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">404</p>
      <h1 className="mt-2 text-3xl font-black text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">That route doesn&apos;t exist on Career Pathfinder.</p>
      <Link href="/" className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white">
        Return Home
      </Link>
    </div>
  );
}
