'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

const MOBILE_LINKS = [
  { label: 'How it Works', href: '#mobile-workflow' },
  { label: 'Features', href: '#mobile-capabilities' },
  { label: 'Experience', href: '#mobile-preview' },
];

export function MobileHeader() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <header className="relative z-30 w-full px-4 py-4">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#69C9DF]"
        >
          <img
            src="/assets/festisync-2d/snowflake-crystal-a.svg"
            alt=""
            className="h-6 w-6 brightness-0 invert drop-shadow-sm"
          />
          <span className="font-display text-xl font-extrabold tracking-tight text-white drop-shadow-sm">
            Festi<span className="text-[#69C9DF]">Sync</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle variant="hero" />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#0B1F33]/50 text-white backdrop-blur-md transition hover:bg-[#0B1F33]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#69C9DF]"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
            transition={{ duration: reduceMotion ? 0.1 : 0.2 }}
            className="mt-3 rounded-2xl border border-white/20 bg-[#0B1F33]/92 p-4 text-white shadow-2xl backdrop-blur-md"
          >
            <div className="flex flex-col gap-1">
              {MOBILE_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/15 pt-3">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-full border border-white/25 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="rounded-full bg-[#69C9DF] py-2.5 text-center text-xs font-bold text-[#0B1F33] transition hover:bg-[#DDF3F7]"
              >
                Get Started
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
