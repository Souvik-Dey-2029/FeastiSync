'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export function MobileFinalCTA() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reduceMotion ? 0.1 : 0.45 }}
        className="w-full bg-[#0B1F33] px-5 py-12 text-white dark:bg-[#102B43]"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#69C9DF]">
          Ready for every celebration
        </p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
          Every invitation deserves a perfect plan.
        </h2>
        <p className="mt-2.5 text-xs leading-relaxed text-[#DDF3F7]/85">
          Organize every ceremony, prepare every detail, and plan your journey with FestiSync.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#69C9DF] px-5 py-2.5 text-xs font-bold text-[#0B1F33] transition hover:bg-[#DDF3F7]"
          >
            Get Started
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            Sign In
          </Link>
        </div>
      </motion.section>

      <footer className="border-t border-[#D6EAF2] bg-white px-5 py-8 dark:border-[#27516A] dark:bg-[#07192B]">
        <Link href="/" className="font-display text-lg font-extrabold tracking-tight text-[#0B1F33] dark:text-[#F4FAFF]">
          Festi<span className="text-[#46BBD5] dark:text-[#69C9DF]">Sync</span>
        </Link>
        <p className="mt-1.5 text-xs text-[#587487] dark:text-[#A8C2D3]">
          Intelligent Invitation-to-Attendance Optimization Platform.
        </p>
        <nav aria-label="Mobile footer" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#587487] dark:text-[#A8C2D3]">
          <a href="#mobile-workflow" className="py-1 hover:text-[#0B1F33] dark:hover:text-white">
            How it Works
          </a>
          <a href="#mobile-capabilities" className="py-1 hover:text-[#0B1F33] dark:hover:text-white">
            Features
          </a>
          <a href="#mobile-preview" className="py-1 hover:text-[#0B1F33] dark:hover:text-white">
            Experience
          </a>
          <Link href="/login" className="py-1 hover:text-[#0B1F33] dark:hover:text-white">
            Sign In
          </Link>
          <Link href="/register" className="py-1 hover:text-[#0B1F33] dark:hover:text-white">
            Get Started
          </Link>
        </nav>
      </footer>
    </>
  );
}
