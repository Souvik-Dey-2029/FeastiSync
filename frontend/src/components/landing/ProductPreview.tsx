'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Calendar, Compass, Gift, LayoutDashboard, Sparkles } from 'lucide-react';

const PREVIEW_TABS = [
  {
    id: 'dashboard',
    label: 'Command Center',
    icon: LayoutDashboard,
    title: 'FestiSync Event Command Center',
    summary:
      'See your next recommended action, upcoming ceremonies, invitation inbox, gift status, and departure readiness at a glance.',
    href: '/dashboard',
    highlights: [
      'State-driven Next Action guidance',
      'Asymmetric Arctic Light & Winter Night themes',
      'Real-time preparation & gift tracking',
    ],
  },
  {
    id: 'extraction',
    label: 'Invitation Review',
    icon: Sparkles,
    title: 'Structured Ceremony Extraction',
    summary:
      'Upload any invitation and review extracted ceremonies, dates, venues, and confidence indicators before confirming.',
    href: '/events/new',
    highlights: [
      'Multi-ceremony parsing from one invite',
      'Editable fields before calendar sync',
      'Direct link to Gift Assistant & Planner',
    ],
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: Calendar,
    title: 'Unified Celebration Calendar',
    summary:
      'View confirmed ceremonies across month, week, and agenda views without losing track of preparation windows.',
    href: '/calendar',
    highlights: [
      'Day, week, month, and list views',
      'Conflict visibility across overlapping invites',
      'Mobile agenda-first layout',
    ],
  },
  {
    id: 'assistant',
    label: 'Gift Assistant',
    icon: Gift,
    title: 'Event-Specific Gift Assistant',
    summary:
      'Chat with the Gift Assistant scoped to a specific ceremony, budget, and relationship—then save selections to your gift tracker.',
    href: '/assistant',
    highlights: [
      'Context-aware per-event recommendations',
      'Budget & status tracking (Planned / Purchased)',
      'Saved directly to /gifts',
    ],
  },
  {
    id: 'planner',
    label: 'Attendance Planner',
    icon: Compass,
    title: 'Constraint-Based Attendance & Route Planner',
    summary:
      'Balance travel time, buffer windows, and ceremony priorities to generate a realistic attendance plan and departure alerts.',
    href: '/planner',
    highlights: [
      'Route & travel time calculation',
      'Conflict resolution between ceremonies',
      'Turn-by-turn navigation handoff',
    ],
  },
];

export function ProductPreview() {
  const [activeId, setActiveId] = useState('dashboard');
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!inView || paused || reduceMotion) return;
    const timer = setInterval(() => {
      setActiveId((curr) => {
        const idx = PREVIEW_TABS.findIndex((t) => t.id === curr);
        return PREVIEW_TABS[(idx + 1) % PREVIEW_TABS.length].id;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [inView, paused, reduceMotion]);

  const active = PREVIEW_TABS.find((t) => t.id === activeId) ?? PREVIEW_TABS[0];
  const Icon = active.icon;

  return (
    <section
      ref={sectionRef}
      id="experience"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="mx-auto w-full max-w-[1440px] px-6 py-20 lg:px-12"
    >
      <div className="rounded-3xl border border-[#D6EAF2] bg-[#EFF8FC] p-6 dark:border-[#27516A] dark:bg-[#0B2238] sm:p-10 lg:p-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#46BBD5] dark:text-[#69C9DF]">
              Product Experience
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#0B1F33] dark:text-[#F4FAFF] sm:text-4xl">
              Explore the workspace.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {PREVIEW_TABS.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = tab.id === active.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveId(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'border-[#46BBD5] bg-[#0B1F33] text-white dark:border-[#69C9DF] dark:bg-[#69C9DF] dark:text-[#0B1F33]'
                      : 'border-[#D6EAF2] bg-white text-[#587487] hover:text-[#0B1F33] dark:border-[#27516A] dark:bg-[#102B43] dark:text-[#A8C2D3] dark:hover:text-[#F4FAFF]'
                  }`}
                >
                  <TabIcon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid items-center gap-8 rounded-2xl border border-[#D6EAF2] bg-white p-6 dark:border-[#27516A] dark:bg-[#102B43] lg:grid-cols-12 lg:p-8">
          <div className="lg:col-span-7">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3F7] text-[#0B1F33] dark:bg-[#164A63] dark:text-[#69C9DF]">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
              {active.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#587487] dark:text-[#A8C2D3]">
              {active.summary}
            </p>
            <ul className="mt-5 space-y-2.5">
              {active.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#0B1F33] dark:text-[#F4FAFF]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#46BBD5] dark:bg-[#69C9DF]" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <Link
                href={active.href}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B1F33] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#173B57] dark:bg-[#69C9DF] dark:text-[#0B1F33] dark:hover:bg-[#DDF3F7]"
              >
                Open {active.label}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#D6EAF2] bg-[#F8FCFF] p-8 text-center dark:border-[#27516A] dark:bg-[#07192B] lg:col-span-5">
            <img
              src="/assets/festisync-2d/winter-cabin.png"
              alt="FestiSync workspace preview"
              className="h-36 w-auto object-contain"
            />
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#46BBD5] dark:text-[#69C9DF]">
              Live Route: {active.href}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
