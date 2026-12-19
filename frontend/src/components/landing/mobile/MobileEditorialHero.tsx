'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { InvitationReveal2D } from '@/components/landing/InvitationReveal2D';

export function MobileEditorialHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative z-10 flex min-h-[calc(100svh-72px)] flex-col justify-between px-4 pb-8 pt-2">
      <div>
        <motion.p
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.45 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0B1F33]/45 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DDF3F7] backdrop-blur-md"
        >
          <img src="/assets/festisync-2d/ice-sparkles.svg" alt="" className="h-3 w-3" />
          Invitation-to-Attendance Platform
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.55, delay: reduceMotion ? 0 : 0.08 }}
          className="mt-4 font-display font-extrabold uppercase tracking-[-0.03em] text-white drop-shadow-[0_8px_24px_rgba(7,25,43,0.45)]"
          style={{ fontSize: 'clamp(2.5rem, 11vw, 3.35rem)', lineHeight: 0.96 }}
        >
          FROM INVITATION
          <span className="block text-[#DDF3F7]">TO ARRIVAL.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.5, delay: reduceMotion ? 0 : 0.16 }}
          className="mt-3 max-w-sm text-sm leading-relaxed text-white/90"
        >
          Every ceremony, gift, preparation task, and journey—organized in one connected
          experience.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.5, delay: reduceMotion ? 0 : 0.22 }}
          className="mt-5 flex items-center gap-2.5"
        >
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#69C9DF] px-5 py-2.5 text-xs font-bold text-[#0B1F33] shadow-lg transition hover:bg-[#DDF3F7]"
          >
            Get Started
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-white/30 bg-[#0B1F33]/45 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-[#0B1F33]/70"
          >
            Sign In
          </Link>
        </motion.div>
      </div>

      {/* Compact integrated invitation reveal */}
      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0.1 : 0.55, delay: reduceMotion ? 0 : 0.28 }}
        className="mt-6 flex justify-center"
      >
        <div className="w-full max-w-[240px] rounded-2xl border border-white/20 bg-[#0B1F33]/45 p-3.5 text-center backdrop-blur-md shadow-xl">
          <InvitationReveal2D />
        </div>
      </motion.div>
    </section>
  );
}
