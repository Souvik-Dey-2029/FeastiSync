'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Bell, Moon, Plus, Sun } from 'lucide-react';
import { useAuthStore } from '@/lib/api';

interface MobileHeaderProps {
  dark: boolean;
  onToggleTheme: () => void;
}

function getHeaderMeta(pathname: string): {
  title: string;
  isNested: boolean;
  backHref: string;
} {
  if (pathname === '/dashboard') return { title: 'FestiSync', isNested: false, backHref: '/dashboard' };
  if (pathname === '/events') return { title: 'Events', isNested: false, backHref: '/dashboard' };
  if (pathname === '/events/new') return { title: 'Add Invitation', isNested: true, backHref: '/events' };
  if (pathname.startsWith('/events/')) return { title: 'Event Details', isNested: true, backHref: '/events' };
  if (pathname === '/planner') return { title: 'Attendance Planner', isNested: false, backHref: '/dashboard' };
  if (pathname === '/gifts') return { title: 'Gifts & Prep', isNested: false, backHref: '/dashboard' };
  if (pathname === '/calendar') return { title: 'Calendar', isNested: false, backHref: '/dashboard' };
  if (pathname === '/assistant') return { title: 'Gift Assistant', isNested: false, backHref: '/dashboard' };
  if (pathname.startsWith('/assistant/')) return { title: 'Gift Assistant', isNested: true, backHref: '/events' };
  if (pathname.startsWith('/navigation/')) return { title: 'Navigation', isNested: true, backHref: '/planner' };
  if (pathname === '/notifications') return { title: 'Notifications', isNested: false, backHref: '/dashboard' };
  if (pathname === '/settings') return { title: 'Settings', isNested: false, backHref: '/dashboard' };
  return { title: 'FestiSync', isNested: false, backHref: '/dashboard' };
}

export function MobileHeader({ dark, onToggleTheme }: MobileHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthStore();
  const { title, isNested, backHref } = getHeaderMeta(pathname);

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-glacier/20 bg-white/95 px-4 py-2.5 backdrop-blur-md dark:border-glacier/15 dark:bg-[#08182B]/95">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {isNested ? (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-frost/60 text-ink active:scale-95 dark:bg-navy/40 dark:text-snow"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : null}

          <div className="min-w-0">
            {pathname === '/dashboard' ? (
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold tracking-tight text-ink dark:text-snow">
                  Festi<span className="text-glacier">Sync</span>
                </span>
                {user?.name ? (
                  <span className="truncate text-xs text-navy/70 dark:text-frost/70">
                    Hi, {user.name.split(' ')[0]}
                  </span>
                ) : null}
              </div>
            ) : (
              <h1 className="truncate font-display text-base font-bold text-ink dark:text-snow">
                {title}
              </h1>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {pathname !== '/events/new' && (
            <Link
              href="/events/new"
              aria-label="Add invitation"
              className="flex h-9 items-center gap-1 rounded-xl bg-ink px-2.5 text-xs font-semibold text-snow active:scale-95 dark:bg-glacier dark:text-ink"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </Link>
          )}
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-navy hover:bg-frost/60 active:scale-95 dark:text-frost dark:hover:bg-navy/40"
          >
            <Bell className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-navy hover:bg-frost/60 active:scale-95 dark:text-frost dark:hover:bg-navy/40"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
