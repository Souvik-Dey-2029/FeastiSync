'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  Gift,
  Route,
  Bell,
  Settings,
  PlusCircle,
  LogOut,
  Moon,
  Sun,
  CalendarCheck2,
} from 'lucide-react';
import { useAuthStore } from '@/lib/api';
import { useDevicePresentation } from '@/lib/useDevicePresentation';
import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';
import { MobileAppShell } from '@/components/mobile/MobileAppShell';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/events', label: 'Events', icon: CalendarCheck2 },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/assistant', label: 'Gift AI', icon: Sparkles },
  { href: '/gifts', label: 'Gifts & Prep', icon: Gift },
  { href: '/planner', label: 'Planner', icon: Route },
  { href: '/notifications', label: 'Alerts', icon: Bell },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const MOBILE_NAV = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/events', label: 'Events', icon: CalendarCheck2 },
  { href: '/events/new', label: 'Add', icon: PlusCircle },
  { href: '/planner', label: 'Planner', icon: Route },
  { href: '/notifications', label: 'Alerts', icon: Bell },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token, user, hydrated, logout } = useAuthStore();
  const { mounted, isMobile } = useDevicePresentation();
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('festisync-theme') === 'dark';
  });

  useEffect(() => {
    if (hydrated && !token) {
      router.replace('/login');
    }
  }, [hydrated, token, router]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('festisync-theme', dark ? 'dark' : 'light');
  }, [dark]);

  if (!mounted || !hydrated || !token) {
    return (
      <div className="winter-night-surface flex min-h-screen items-center justify-center bg-snow dark:bg-[#08182B]">
        <SnowflakeLoader label="Preparing FestiSync…" />
      </div>
    );
  }

  if (isMobile) {
    return (
      <MobileAppShell dark={dark} onToggleTheme={() => setDark((d) => !d)}>
        {children}
      </MobileAppShell>
    );
  }

  return (
    <div className="winter-night-surface min-h-screen bg-snow text-ink dark:bg-[#08182B] dark:text-snow">
      {/* Desktop Persistent Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-glacier/25 bg-white/90 px-4 py-6 backdrop-blur-md dark:bg-ink/95 md:flex">
        <div className="mb-6 flex items-center justify-between px-2">
          <Link href="/dashboard" className="font-display text-xl font-bold tracking-tight text-ink dark:text-snow">
            Festi<span className="text-glacier">Sync</span>
          </Link>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle dark mode"
            className="rounded-lg p-2 text-navy hover:bg-frost/60 dark:text-frost dark:hover:bg-navy/40"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <Link
          href="/events/new"
          className="mb-5 flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-snow shadow-sm transition hover:bg-navy dark:bg-glacier dark:text-ink"
        >
          <PlusCircle className="h-4 w-4" />
          Add Invitation
        </Link>

        <nav className="flex-1 space-y-1" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-frost text-ink dark:bg-navy/60 dark:text-snow'
                    : 'text-navy/80 hover:bg-frost/50 dark:text-frost/75 dark:hover:bg-navy/30'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-glacier/20 pt-4">
          <div className="mb-2 px-2 text-xs text-navy/70 dark:text-frost/70">
            <div className="truncate font-semibold text-ink dark:text-snow">{user?.name || 'Guest'}</div>
            <div className="truncate">{user?.email}</div>
            <div className="mt-1 inline-block rounded bg-frost px-1.5 py-0.5 text-[10px] font-medium text-navy dark:bg-navy dark:text-frost">
              Local Dev Auth
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-navy/80 hover:bg-frost/50 dark:text-frost/80 dark:hover:bg-navy/40"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pb-10 pt-6 md:pl-64">
        <div className="mx-auto max-w-6xl px-4 md:px-8">{children}</div>
      </main>
    </div>
  );
}
