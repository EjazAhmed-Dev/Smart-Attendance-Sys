"use client";

import { useEffect, useState } from 'react';
import { Bell, Menu, Search, Wifi } from 'lucide-react';

type DashboardTopbarProps = {
  onMenuClick: () => void;
};

export function DashboardTopbar({ onMenuClick }: DashboardTopbarProps) {
  const [now, setNow] = useState('');

  useEffect(() => {
    const tick = () => {
      setNow(
        new Date().toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      );
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-white/10 bg-white/5 px-4 py-4 shadow-[0_24px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[22px] border border-white/10 bg-slate-950/40 px-4 py-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-white"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>
        <Search className="h-4 w-4 text-slate-400" />
        <input
          className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
          placeholder="Search records..."
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <div className="rounded-full border border-white/10 bg-slate-950/35 px-4 py-2 text-slate-200">{now}</div>
        <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-emerald-100">Ready</div>
        <div className="flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-cyan-100">
          <Wifi className="h-4 w-4" /> Online
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/10 text-white">
          <Bell className="h-4 w-4" />
        </div>
        <div className="flex items-center gap-3 rounded-full border border-white/10 bg-slate-950/35 px-3 py-2">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-cyan-400/25 font-bold text-cyan-100">A</div>
          <div className="leading-tight">
            <div className="font-medium text-white">Admin</div>
            <div className="text-xs text-slate-400">Super Admin</div>
          </div>
        </div>
      </div>
    </header>
  );
}
