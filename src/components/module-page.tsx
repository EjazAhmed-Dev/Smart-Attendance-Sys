import Link from 'next/link';

type ModulePageProps = {
  title: string;
  description: string;
  eyebrow: string;
};

export function ModulePage({ title, description, eyebrow }: ModulePageProps) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-[0_24px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl">
        <div className="mb-4 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">{eyebrow}</div>
        <h1 className="font-[var(--font-poppins)] text-4xl font-bold text-white">{title}</h1>
        <p className="mt-4 max-w-3xl text-slate-300">{description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/dashboard" className="rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950">
            Back to dashboard
          </Link>
          <Link href="/login" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white">
            Admin login
          </Link>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 text-slate-300">This module is scaffolded for production implementation.</div>
        <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 text-slate-300">Connect Supabase queries, actions, and realtime subscriptions here.</div>
        <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 text-slate-300">Attach live AI events from the FastAPI service.</div>
      </div>
    </main>
  );
}
