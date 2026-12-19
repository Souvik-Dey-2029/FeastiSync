'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export function ProductCapabilities() {
  const reduceMotion = useReducedMotion();

  const reveal = {
    initial: { opacity: 0, y: reduceMotion ? 0 : 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-80px' },
    transition: { duration: reduceMotion ? 0.15 : 0.5 },
  };

  return (
    <section
      id="features"
      className="mx-auto w-full max-w-[1440px] px-6 py-20 lg:px-12"
    >
      <div className="mb-14 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#46BBD5] dark:text-[#69C9DF]">
          Capabilities
        </p>
        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#0B1F33] dark:text-[#F4FAFF] sm:text-5xl">
          Built for real multi-ceremony celebrations.
        </h2>
      </div>

      {/* Editorial Asymmetric Grid: 1 large split feature + 2 complementary panels + 1 wide attendance split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Large Feature Panel */}
        <motion.div
          {...reveal}
          className="flex flex-col justify-between rounded-3xl border border-[#D6EAF2] bg-white p-8 shadow-sm dark:border-[#27516A] dark:bg-[#102B43] lg:col-span-7 lg:p-10"
        >
          <div className="grid items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#46BBD5] dark:text-[#69C9DF]">
                AI Invitation Extraction
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                From photo, PDF, or forwarded text to structured ceremonies.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#587487] dark:text-[#A8C2D3]">
                Extract dates, start times, venues, host names, and dress codes automatically—then
                review and confirm every ceremony before it hits your calendar.
              </p>
              <Link
                href="/events/new"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1F33] hover:text-[#46BBD5] dark:text-[#69C9DF]"
              >
                Add an invitation <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="flex justify-center sm:col-span-5">
              <img
                src="/assets/festisync-2d/invitation-open.png"
                alt="AI invitation extraction"
                className="h-40 w-auto object-contain"
              />
            </div>
          </div>
        </motion.div>

        {/* Complementary Panel: Gift Assistant */}
        <motion.div
          {...reveal}
          className="flex flex-col justify-between rounded-3xl border border-[#D6EAF2] bg-[#DDF3F7]/65 p-8 shadow-sm dark:border-[#27516A] dark:bg-[#164A63]/55 lg:col-span-5 lg:p-10"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B1F33] dark:text-[#69C9DF]">
                Event-Specific Gift Assistant
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                Thoughtful gifts, tracked per ceremony.
              </h3>
            </div>
            <img
              src="/assets/festisync-2d/gift-box.png"
              alt="Gift Assistant"
              className="h-16 w-16 shrink-0 object-contain"
            />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#173B57] dark:text-[#DDF3F7]">
            Get tailored gift ideas based on relationship, ceremony type, and budget, and track
            purchased vs. pending gifts in one place.
          </p>
          <Link
            href="/assistant"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1F33] hover:underline dark:text-[#69C9DF]"
          >
            Explore Gift Assistant <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>

        {/* Complementary Panel: Preparation & Reminders */}
        <motion.div
          {...reveal}
          className="flex flex-col justify-between rounded-3xl border border-[#D6EAF2] bg-[#EFF8FC] p-8 shadow-sm dark:border-[#27516A] dark:bg-[#0B2238] lg:col-span-5 lg:p-10"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#46BBD5] dark:text-[#69C9DF]">
                Preparation & Smart Reminders
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                Never miss a task or departure window.
              </h3>
            </div>
            <img
              src="/assets/festisync-2d/preparation-checklist.png"
              alt="Preparation checklist"
              className="h-16 w-16 shrink-0 object-contain"
            />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#587487] dark:text-[#A8C2D3]">
            Keep outfit prep, gift wrapping, and travel buffers organized with timely reminders
            aligned to your confirmed schedule.
          </p>
          <Link
            href="/notifications"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1F33] hover:text-[#46BBD5] dark:text-[#69C9DF]"
          >
            View notifications <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>

        {/* Wide Split Panel: Constraint-Based Attendance Planning */}
        <motion.div
          {...reveal}
          className="flex flex-col justify-between rounded-3xl border border-[#D6EAF2] bg-white p-8 shadow-sm dark:border-[#27516A] dark:bg-[#102B43] lg:col-span-7 lg:p-10"
        >
          <div className="grid items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#46BBD5] dark:text-[#69C9DF]">
                Constraint-Based Attendance Planner
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                Optimize overlapping ceremonies around real travel time.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#587487] dark:text-[#A8C2D3]">
                When multiple celebrations overlap, FestiSync evaluates distance, travel duration,
                and priority to recommend the most realistic attendance plan.
              </p>
              <Link
                href="/planner"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1F33] hover:text-[#46BBD5] dark:text-[#69C9DF]"
              >
                Open Attendance Planner <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="flex justify-center sm:col-span-5">
              <img
                src="/assets/festisync-2d/attendance-route.png"
                alt="Attendance route planner"
                className="h-40 w-auto object-contain"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
