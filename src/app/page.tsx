import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-8 px-6 py-16">
      <div className="max-w-3xl space-y-6">
        <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">
          Backend-first production scaffold
        </div>
        <h1 className="font-[var(--font-poppins)] text-5xl font-bold tracking-tight text-white md:text-7xl">
          Smart Attendance AI Platform
        </h1>
        <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
          Next.js 15 frontend, Supabase backend, and a dedicated Python recognition service for admin-only,
          real-time facial attendance.
        </p>
      </div>
      <div className="flex flex-wrap gap-4">
        <Link className="rounded-2xl bg-cyan-400 px-6 py-3 font-semibold text-white bg-slate-600" href="/login">
          Open Admin Login
        </Link>
        <Link className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 font-semibold text-white" href="/dashboard">
          View Dashboard Shell
        </Link>
      </div>
    </main>
  );
}
