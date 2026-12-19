'use client';

import Link from 'next/link';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

const NAV_ITEMS = [
  { label: 'How it Works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'Experience', href: '#experience' },
  { label: 'About FestiSync', href: '#about' },
];

export function LandingHeader() {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 px-4 py-5 sm:px-6 sm:py-6 lg:px-12">
      {/* Left: Prominent brand wordmark */}
      <Link
        href="/"
        className="group flex shrink-0 items-center gap-2 sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#69C9DF] rounded-lg"
      >
        <img
          src="/assets/festisync-2d/snowflake-crystal-a.svg"
          alt=""
          className="h-6 w-6 brightness-0 invert drop-shadow-sm transition-transform duration-500 group-hover:rotate-45 sm:h-8 sm:w-8"
        />
        <span className="font-display text-xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-3xl">
          Festi<span className="text-[#69C9DF]">Sync</span>
        </span>
      </Link>

      {/* Middle: Clean navigation */}
      <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="text-sm font-medium tracking-wide text-white/85 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#69C9DF] rounded"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Right: Theme toggle + Auth actions */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <ThemeToggle variant="hero" />
        <Link
          href="/login"
          className="whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold text-white/90 transition hover:bg-white/15 hover:text-white sm:px-4 sm:py-2 sm:text-sm"
        >
          Sign In
        </Link>
        <Link
          href="/register"
          className="whitespace-nowrap rounded-full bg-[#69C9DF] px-3.5 py-1.5 text-xs font-bold text-[#0B1F33] shadow-lg shadow-[#0B1F33]/20 transition hover:bg-[#DDF3F7] sm:px-5 sm:py-2 sm:text-sm"
        >
          Get Started
        </Link>
      </div>
    </header>
  );
}
