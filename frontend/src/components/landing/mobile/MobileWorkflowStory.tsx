'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MotionValue, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const MOBILE_STEPS = [
  {
    number: '01',
    title: 'Capture',
    desc: 'Upload an image, PDF, text, or voice invitation.',
    asset: '/assets/festisync-2d/invitation-closed.png',
    href: '/events/new',
  },
  {
    number: '02',
    title: 'Extract',
    desc: 'AI parses ceremonies, dates, times, and venues.',
    asset: '/assets/festisync-2d/invitation-open.png',
    href: '/events/new',
  },
  {
    number: '03',
    title: 'Confirm',
    desc: 'Review drafts and sync to your FestiSync calendar.',
    asset: '/assets/festisync-2d/event-calendar.png',
    href: '/calendar',
  },
  {
    number: '04',
    title: 'Prepare',
    desc: 'Shortlist gifts and track preparation checklists.',
    asset: '/assets/festisync-2d/gift-box.png',
    href: '/assistant',
  },
  {
    number: '05',
    title: 'Plan Travel',
    desc: 'Optimize attendance around travel time and conflicts.',
    asset: '/assets/festisync-2d/attendance-route.png',
    href: '/planner',
  },
  {
    number: '06',
    title: 'Arrive',
    desc: 'Get timely preparation and departure reminders.',
    asset: '/assets/festisync-2d/reminder-bell.png',
    href: '/notifications',
  },
];

export function MobileWorkflowStory({
  scrollProgress,
}: {
  scrollProgress?: MotionValue<number>;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!scrollProgress || reduceMotion) return;
    return scrollProgress.on('change', (v) => {
      const normalized = Math.max(0, Math.min(1, (v - 0.25) / 0.68));
      const nextIdx = Math.min(MOBILE_STEPS.length - 1, Math.floor(normalized * MOBILE_STEPS.length));
      setActiveIndex(nextIdx);
    });
  }, [scrollProgress, reduceMotion]);

  return (
    <section id="mobile-workflow" className="w-full px-4 py-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#46BBD5] dark:text-[#69C9DF]">
        How FestiSync Works
      </p>
      <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#0B1F33] dark:text-[#F4FAFF]">
        One invitation. A complete plan.
      </h2>

      {/* Vertical Connected Progress Rail */}
      <div className="relative mt-6 space-y-3 pl-5">
        <div className="absolute bottom-4 left-[15px] top-4 w-[2px] bg-[#D6EAF2] dark:bg-[#27516A]" />
        <div
          className="absolute left-[15px] top-4 w-[2px] bg-[#46BBD5] transition-all duration-300 dark:bg-[#69C9DF]"
          style={{ height: `${(activeIndex / (MOBILE_STEPS.length - 1)) * 88}%` }}
        />

        {MOBILE_STEPS.map((step, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={step.number}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                isActive
                  ? 'border-[#46BBD5] bg-[#EFF8FC] shadow-sm dark:border-[#69C9DF] dark:bg-[#102B43]'
                  : 'border-transparent bg-transparent opacity-70'
              }`}
            >
              <span
                className={`absolute -left-[22px] flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-bold ${
                  isActive
                    ? 'border-[#46BBD5] bg-[#0B1F33] text-white dark:border-[#69C9DF] dark:bg-[#69C9DF] dark:text-[#0B1F33]'
                    : 'border-[#D6EAF2] bg-white text-[#587487] dark:border-[#27516A] dark:bg-[#0B2238] dark:text-[#A8C2D3]'
                }`}
              >
                {step.number}
              </span>

              <img
                src={step.asset}
                alt=""
                className="h-10 w-10 shrink-0 object-contain"
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                    {step.title}
                  </span>
                  {isActive && (
                    <Link
                      href={step.href}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#46BBD5] dark:text-[#69C9DF]"
                    >
                      Open <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
                <p className="mt-0.5 text-xs leading-snug text-[#587487] dark:text-[#A8C2D3]">
                  {step.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
