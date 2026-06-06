"use client";

import { ReactNode, useEffect, useState } from 'react';
import { DashboardSidebar } from './sidebar';
import { DashboardTopbar } from './topbar';
import { cn } from '@/utils/cn';

type DashboardShellProps = {
  children: ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');

    const syncSidebar = () => {
      setSidebarOpen(mediaQuery.matches);
    };

    syncSidebar();
    mediaQuery.addEventListener('change', syncSidebar);

    return () => mediaQuery.removeEventListener('change', syncSidebar);
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.16),_transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.12),_transparent_20%),linear-gradient(180deg,#0f172a,#08101d_70%)] text-slate-50">
      <div className="mx-auto grid min-h-screen max-w-[1800px] grid-cols-1 gap-4 p-3 lg:p-4">
        <DashboardSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {sidebarOpen ? (
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-slate-950/65 backdrop-blur-[2px]"
          />
        ) : null}

        <div
          className={cn(
            'grid min-w-0 grid-rows-[auto_1fr] gap-4 transition-[padding] duration-300 ease-out',
            sidebarOpen ? 'lg:pl-[316px]' : 'lg:pl-0'
          )}
        >
          <DashboardTopbar onMenuClick={() => setSidebarOpen((current) => !current)} />
          <main className="min-w-0 pb-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
