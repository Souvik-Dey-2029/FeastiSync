'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { InvitationReveal2D } from '@/components/landing/InvitationReveal2D';

export function EditorialHero() {
  const reduceMotion = useReducedMotion();

  const lineVariants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 28 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0.15 : 0.7,
        delay: reduceMotion ? 0 : i * 0.12,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    }),
  };

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-20 pt-8 lg:px-12 lg:pb-28 lg:pt-14">
      <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left/Center-offset oversized editorial typography */}
        <div className="lg:col-span-8">
          <motion.p
            custom={0}
            initial="hidden"
            animate="visible"
            variants={lineVariants}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0B1F33]/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#DDF3F7] backdrop-blur-md"
          >
            <img
              src="/assets/festisync-2d/ice-sparkles.svg"
              alt=""
              className="h-3.5 w-3.5"
            />
            Intelligent Invitation-to-Attendance Platform
          </motion.p>

          <h1
            className="font-display font-extrabold uppercase tracking-[-0.03em] text-white drop-shadow-[0_12px_32px_rgba(7,25,43,0.45)]"
            style={{
              fontSize: 'clamp(3.25rem, 8.2vw, 8.25rem)',
              lineHeight: 0.94,
            }}
          >
            <motion.span
              custom={1}
              initial="hidden"
              animate="visible"
              variants={lineVariants}
              className="block"
            >
              FROM INVITATION
            </motion.span>
            <motion.span
              custom={2}
              initial="hidden"
              animate="visible"
              variants={lineVariants}
              className="block text-[#DDF3F7]"
            >
              TO ARRIVAL.
            </motion.span>
          </h1>

          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={lineVariants}
            className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:max-w-2xl"
          >
            <p className="max-w-md text-base leading-relaxed text-white/90 drop-shadow-sm sm:text-lg">
              Every ceremony, gift, preparation task, and journey—organized in one connected
              experience.
            </p>
          </motion.div>

          <motion.div
            custom={4}
            initial="hidden"
            animate="visible"
            variants={lineVariants}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#69C9DF] px-7 py-3.5 text-sm font-bold text-[#0B1F33] shadow-xl shadow-[#07192B]/30 transition hover:bg-[#DDF3F7]"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-white/30 bg-[#0B1F33]/45 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-[#0B1F33]/70"
            >
              Sign In
            </Link>
            <a
              href="#how-it-works"
              className="px-4 py-3.5 text-sm font-semibold text-white/85 underline-offset-4 transition hover:text-white hover:underline"
            >
              Learn More
            </a>
          </motion.div>
        </div>

        {/* Right: Deliberate focal point — 2D Invitation Reveal */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.15 : 0.8, delay: reduceMotion ? 0 : 0.25 }}
          className="flex justify-center lg:col-span-4 lg:justify-end"
        >
          <div className="w-full max-w-[300px] rounded-3xl border border-white/20 bg-[#0B1F33]/45 p-5 text-center backdrop-blur-md shadow-2xl">
            <InvitationReveal2D />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
