"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleUserRound, Home, LogOut, ShieldCheck, Users } from 'lucide-react';
import { cn } from '@/utils/cn';

const items = [
  { href: '/dashboard', label: 'Overview', icon: Home },
  { href: '/dashboard/add', label: 'Add Student', icon: Users },
  { href: '/dashboard/esp32-cam', label: 'ESP32 Cam', icon: CircleUserRound },
  { href: '/dashboard/attendance', label: 'Present', icon: ShieldCheck }
];

type DashboardSidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function DashboardSidebar({ isOpen, onClose }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'fixed inset-y-4 left-4 z-40 w-[300px] max-w-[calc(100vw-2rem)] border border-white/10 bg-slate-950/95 p-4 shadow-[0_24px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl transition-transform duration-300 ease-out lg:rounded-[28px] lg:bg-white/5',
        isOpen ? 'translate-x-0' : '-translate-x-[calc(100%+1rem)]'
      )}
    >
      <div className="flex h-full flex-col gap-4">
        <button
          type="button"
          onClick={onClose}
          className="mb-1 self-end rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200"
        >
          Close
        </button>

        <div className="flex items-center gap-3 rounded-[22px] border border-cyan-400/20 bg-cyan-400/10 p-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-400/20 text-cyan-100 shadow-[0_0_30px_rgba(6,182,212,0.16)]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight text-white">ADMIN</div>
            <div className="text-xs text-slate-300">Student records and attendance</div>
          </div>
        </div>

        <nav className="grid gap-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition',
                  active
                    ? 'border-cyan-400/30 bg-cyan-400/15 text-white shadow-[0_0_30px_rgba(6,182,212,0.08)]'
                    : 'border-white/5 bg-slate-950/20 text-slate-300 hover:border-cyan-400/20 hover:bg-cyan-400/10 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-[24px] border border-emerald-400/15 bg-emerald-400/10 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">Status</div>
          <div className="mt-2 text-2xl font-semibold text-white">Ready</div>
          <p className="mt-2 text-sm leading-6 text-slate-300">Register students, detect faces, and mark attendance after a match.</p>
        </div>

        <Link href="/login" className="flex items-center gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
          <LogOut className="h-4 w-4" /> Logout
        </Link>
      </div>
    </aside>
  );
}
