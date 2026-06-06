import Link from 'next/link';

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-16">
      <div className="grid w-full gap-8 rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-[0_24px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl md:grid-cols-[1.2fr_0.8fr] md:p-10">
        <section className="space-y-4">
          <span className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100">
            Admin authentication only
          </span>
          <h1 className="font-[var(--font-poppins)] text-4xl font-bold text-white">Sign in to the AI dashboard</h1>
          <p className="max-w-xl text-slate-300">
            This route is prepared for Supabase Auth with protected dashboard access, session management, and role-based route control.
          </p>
        </section>
        <section className="space-y-4 rounded-3xl border border-white/10 bg-slate-950/60 p-6">
          <div className="space-y-3">
            <label className="block text-sm text-slate-300">Admin Email</label>
            <input className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none" placeholder="admin@school.edu" />
          </div>
          <div className="space-y-3">
            <label className="block text-sm text-slate-300">Password</label>
            <input className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none" type="password" placeholder="••••••••" />
          </div>
          <Link className="block rounded-2xl bg-cyan-400 px-4 py-3 text-center font-semibold text-white" href="/dashboard">
            Continue to Dashboard
          </Link>
        </section>
      </div>
    </main>
  );
}
