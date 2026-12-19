'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Calendar, Compass, Gift, LayoutDashboard, Sparkles } from 'lucide-react';

const MODULES = [
  {
    id: 'dashboard',
    label: 'Command Center',
    icon: LayoutDashboard,
    title: 'Event Command Center',
    desc: 'Next recommended action, upcoming ceremonies, and preparation status at a glance.',
    href: '/dashboard',
  },
  {
    id: 'extraction',
    label: 'Invitation Review',
    icon: Sparkles,
    title: 'Structured Extraction',
    desc: 'Upload any invitation and confirm extracted ceremonies before syncing.',
    href: '/events/new',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: Calendar,
    title: 'Celebration Calendar',
    desc: 'Agenda-first mobile calendar with conflict visibility across invites.',
    href: '/calendar',
  },
  {
    id: 'assistant',
    label: 'Gift Assistant',
    icon: Gift,
    title: 'Event Gift Assistant',
    desc: 'Context-aware gift ideas scoped to each ceremony and budget.',
    href: '/assistant',
  },
  {
    id: 'planner',
    label: 'Planner',
    icon: Compass,
    title: 'Attendance Planner',
    desc: 'Balance travel time, buffer windows, and ceremony priorities.',
    href: '/planner',
  },
];

export function MobileProductPreview() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!inView || paused || reduceMotion) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % MODULES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [inView, paused, reduceMotion]);

  const active = MODULES[activeIdx];
  const Icon = active.icon;

  return (
    <motion.section
      ref={sectionRef}
      id="mobile-preview"
      initial={{ opacity: 0, x: reduceMotion ? 0 : 18 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0.1 : 0.45 }}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="w-full bg-[#EFF8FC] px-4 py-10 dark:bg-[#0B2238]"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#46BBD5] dark:text-[#69C9DF]">
        Product Experience
      </p>
      <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#0B1F33] dark:text-[#F4FAFF]">
        Explore the workspace.
      </h2>

      {/* Portrait Preview Card */}
      <div className="mt-5 rounded-2xl border border-[#D6EAF2] bg-white p-5 shadow-sm dark:border-[#27516A] dark:bg-[#102B43]">
        <div className="flex items-center justify-between">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#DDF3F7] text-[#0B1F33] dark:bg-[#164A63] dark:text-[#69C9DF]">
            <Icon className="h-4 w-4" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#46BBD5] dark:text-[#69C9DF]">
            {active.label}
          </span>
        </div>

        <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
          {active.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#587487] dark:text-[#A8C2D3]">
          {active.desc}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <Link
            href={active.href}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F33] px-4 py-2 text-xs font-semibold text-white dark:bg-[#69C9DF] dark:text-[#0B1F33]"
          >
            Open {active.label}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          {/* Compact page indicators */}
          <div className="flex items-center gap-1.5">
            {MODULES.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                aria-label={`Preview ${m.label}`}
                onClick={() => {
                  setPaused(true);
                  setActiveIdx(idx);
                }}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIdx
                    ? 'w-5 bg-[#46BBD5] dark:bg-[#69C9DF]'
                    : 'w-2 bg-[#D6EAF2] dark:bg-[#27516A]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
