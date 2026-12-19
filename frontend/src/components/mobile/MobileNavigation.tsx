'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  CalendarCheck2,
  CalendarDays,
  Gift,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  PlusCircle,
  Route,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/lib/api';

const PRIMARY_TABS = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/events', label: 'Events', icon: CalendarCheck2 },
  { href: '/planner', label: 'Planner', icon: Route },
  { href: '/gifts', label: 'Gifts', icon: Gift },
] as const;

const MORE_ITEMS = [
  { href: '/calendar', label: 'Calendar', desc: 'Agenda & schedule', icon: CalendarDays },
  { href: '/events/new', label: 'Add Invitation', desc: 'Upload or enter invite', icon: PlusCircle },
  { href: '/assistant', label: 'Gift Assistant', desc: 'AI gift ideas per event', icon: Sparkles },
  { href: '/notifications', label: 'Notifications', desc: 'Reminders & alerts', icon: Bell },
  { href: '/settings', label: 'Settings', desc: 'Profile, theme & prefs', icon: Settings },
] as const;

export function MobileNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreActive = MORE_ITEMS.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <>
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border-t border-glacier/25 bg-white px-4 pb-8 pt-3 shadow-2xl dark:border-glacier/20 dark:bg-[#0D2137]"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-glacier/40" />
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="font-display text-base font-bold text-ink dark:text-snow">
                  More Destinations
                </h2>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close menu"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-frost/60 text-navy dark:bg-navy/40 dark:text-frost"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                {MORE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 transition active:scale-[0.99] ${
                        active
                          ? 'bg-frost/80 text-ink dark:bg-navy/60 dark:text-snow'
                          : 'text-ink hover:bg-frost/40 dark:text-snow dark:hover:bg-navy/30'
                      }`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-glacier/15 text-glacier">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{item.label}</p>
                        <p className="text-xs text-navy/65 dark:text-frost/65">{item.desc}</p>
                      </div>
                    </Link>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    logout();
                    router.replace('/login');
                  }}
                  className="mt-1 flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-red-600 transition hover:bg-red-50 active:scale-[0.99] dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
                    <LogOut className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold">Sign out</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-glacier/20 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-glacier/15 dark:bg-[#08182B]/95"
      >
        <div className="grid grid-cols-5 px-1 py-1">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active =
              pathname === tab.href ||
              (tab.href !== '/dashboard' && pathname.startsWith(`${tab.href}/`));
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition active:scale-95 ${
                  active
                    ? 'text-ink dark:text-glacier'
                    : 'text-navy/65 dark:text-frost/65'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-2 top-1 h-0.5 rounded-full bg-glacier"
                  />
                )}
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="More navigation options"
            className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition active:scale-95 ${
              isMoreActive || moreOpen
                ? 'text-ink dark:text-glacier'
                : 'text-navy/65 dark:text-frost/65'
            }`}
          >
            {isMoreActive && (
              <motion.span
                layoutId="mobile-nav-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-x-2 top-1 h-0.5 rounded-full bg-glacier"
              />
            )}
            <MoreHorizontal className="h-5 w-5" />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
