'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, MotionValue, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Capture Invitation',
    short: 'Capture',
    description:
      'Upload an image, PDF, forwarded message, or voice note. FestiSync accepts any invitation format without manual data entry.',
    asset: '/assets/festisync-2d/invitation-closed.png',
    href: '/events/new',
    cta: 'Add an invitation',
  },
  {
    number: '02',
    title: 'Extract Events',
    short: 'Extract',
    description:
      'AI parses multi-ceremony schedules, dates, times, dress codes, and venue addresses into structured event records.',
    asset: '/assets/festisync-2d/invitation-open.png',
    href: '/events/new',
    cta: 'Try extraction',
  },
  {
    number: '03',
    title: 'Confirm Details',
    short: 'Confirm',
    description:
      'Review extracted ceremonies, resolve any ambiguity, and sync confirmed celebrations directly to your FestiSync calendar.',
    asset: '/assets/festisync-2d/event-calendar.png',
    href: '/calendar',
    cta: 'Open calendar',
  },
  {
    number: '04',
    title: 'Prepare Gifts',
    short: 'Prepare',
    description:
      'Use the event-specific Gift Assistant to shortlist thoughtful gifts within budget and track preparation checklists.',
    asset: '/assets/festisync-2d/gift-box.png',
    href: '/assistant',
    cta: 'Open Gift Assistant',
  },
  {
    number: '05',
    title: 'Plan Attendance',
    short: 'Plan Travel',
    description:
      'Optimize which ceremonies you can attend around travel time, buffer windows, and overlapping commitments.',
    asset: '/assets/festisync-2d/attendance-route.png',
    href: '/planner',
    cta: 'Open Attendance Planner',
  },
  {
    number: '06',
    title: 'Arrive on Time',
    short: 'Arrive',
    description:
      'Receive timely preparation and departure reminders calculated from your route and real schedule.',
    asset: '/assets/festisync-2d/reminder-bell.png',
    href: '/notifications',
    cta: 'View reminders',
  },
];

export function WorkflowStepper({
  scrollProgress,
}: {
  scrollProgress?: MotionValue<number>;
} = {}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const active = STEPS[activeIndex];

  useEffect(() => {
    if (!scrollProgress || reduceMotion) return;
    return scrollProgress.on('change', (v) => {
      // Map scroll progress [0.35, 0.95] across the 6 workflow steps
      const normalized = Math.max(0, Math.min(1, (v - 0.35) / 0.6));
      const nextIdx = Math.min(STEPS.length - 1, Math.floor(normalized * STEPS.length));
      setActiveIndex(nextIdx);
    });
  }, [scrollProgress, reduceMotion]);

  return (
    <section
      id="how-it-works"
      className="relative mx-auto w-full max-w-[1440px] px-6 py-24 lg:px-12"
    >
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#46BBD5] dark:text-[#69C9DF]">
            How FestiSync Works
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#0B1F33] dark:text-[#F4FAFF] sm:text-5xl">
            One invitation. A complete plan.
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#587487] dark:text-[#A8C2D3]">
          Select any stage below to see how FestiSync turns an unstructured invitation into a
          confirmed schedule, gift plan, and departure timeline.
        </p>
      </div>

      {/* Connected Progress Rail (Desktop & Tablet) */}
      <div className="relative mb-10 hidden md:block">
        <div className="absolute left-0 right-0 top-5 h-[2px] bg-[#D6EAF2] dark:bg-[#27516A]" />
        <div
          className="absolute left-0 top-5 h-[2px] bg-[#46BBD5] transition-all duration-300 dark:bg-[#69C9DF]"
          style={{ width: `${(activeIndex / (STEPS.length - 1)) * 100}%` }}
        />
        <div className="relative grid grid-cols-6 gap-2">
          {STEPS.map((step, idx) => {
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group flex flex-col items-start text-left focus-visible:outline-none"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                    isActive
                      ? 'scale-110 border-[#46BBD5] bg-[#0B1F33] text-white shadow-lg dark:border-[#69C9DF] dark:bg-[#69C9DF] dark:text-[#0B1F33]'
                      : isPast
                        ? 'border-[#46BBD5] bg-[#DDF3F7] text-[#0B1F33] dark:border-[#69C9DF] dark:bg-[#164A63] dark:text-[#F4FAFF]'
                        : 'border-[#D6EAF2] bg-white text-[#587487] group-hover:border-[#46BBD5] dark:border-[#27516A] dark:bg-[#102B43] dark:text-[#A8C2D3]'
                  }`}
                >
                  {step.number}
                </span>
                <span
                  className={`mt-3 text-sm font-bold transition ${
                    isActive
                      ? 'text-[#0B1F33] dark:text-[#F4FAFF]'
                      : 'text-[#587487] group-hover:text-[#0B1F33] dark:text-[#A8C2D3] dark:group-hover:text-[#F4FAFF]'
                  }`}
                >
                  {step.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile vertical step selector */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2 md:hidden">
        {STEPS.map((step, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={step.number}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                isActive
                  ? 'border-[#46BBD5] bg-[#0B1F33] text-white dark:border-[#69C9DF] dark:bg-[#69C9DF] dark:text-[#0B1F33]'
                  : 'border-[#D6EAF2] bg-white text-[#587487] dark:border-[#27516A] dark:bg-[#102B43] dark:text-[#A8C2D3]'
              }`}
            >
              {step.number} · {step.short}
            </button>
          );
        })}
      </div>

      {/* Active Step Stage */}
      <div className="overflow-hidden rounded-3xl border border-[#D6EAF2] bg-[#EFF8FC] p-6 shadow-sm dark:border-[#27516A] dark:bg-[#102B43] sm:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.number}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -12 }}
            transition={{ duration: reduceMotion ? 0.1 : 0.28 }}
            className="grid items-center gap-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-[#DDF3F7] px-3 py-1 text-xs font-bold text-[#0B1F33] dark:bg-[#164A63] dark:text-[#69C9DF]">
                Step {active.number} of 06
              </span>
              <h3 className="mt-4 font-display text-2xl font-extrabold text-[#0B1F33] dark:text-[#F4FAFF] sm:text-4xl">
                {active.title}
              </h3>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#587487] dark:text-[#A8C2D3]">
                {active.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href={active.href}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B1F33] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#173B57] dark:bg-[#69C9DF] dark:text-[#0B1F33] dark:hover:bg-[#DDF3F7]"
                >
                  {active.cta}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                {activeIndex < STEPS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setActiveIndex((i) => Math.min(STEPS.length - 1, i + 1))}
                    className="text-sm font-semibold text-[#0B1F33] underline-offset-4 hover:underline dark:text-[#69C9DF]"
                  >
                    Next: {STEPS[activeIndex + 1].short} →
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5">
              <div className="flex h-56 w-full max-w-xs items-center justify-center rounded-2xl border border-[#D6EAF2] bg-white p-6 shadow-sm dark:border-[#27516A] dark:bg-[#0B2238]">
                <img
                  src={active.asset}
                  alt={active.title}
                  className="max-h-40 w-auto object-contain"
                />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
