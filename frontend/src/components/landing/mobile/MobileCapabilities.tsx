'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

const CAPABILITIES = [
  {
    label: 'AI Extraction',
    title: 'Multi-ceremony parsing',
    desc: 'Extract dates, times, venues, and dress codes from photos, PDFs, or text.',
    asset: '/assets/festisync-2d/invitation-open.png',
    href: '/events/new',
    tone: 'bg-white dark:bg-[#102B43]',
  },
  {
    label: 'Gift Assistant',
    title: 'Thoughtful gifts per event',
    desc: 'Get tailored ideas by relationship and budget, and track purchased status.',
    asset: '/assets/festisync-2d/gift-box.png',
    href: '/assistant',
    tone: 'bg-[#EFF8FC] dark:bg-[#164A63]/55',
  },
  {
    label: 'Prep & Reminders',
    title: 'Timely departure alerts',
    desc: 'Manage checklists and receive reminders aligned to your real schedule.',
    asset: '/assets/festisync-2d/preparation-checklist.png',
    href: '/notifications',
    tone: 'bg-white dark:bg-[#102B43]',
  },
  {
    label: 'Attendance Planner',
    title: 'Route-aware scheduling',
    desc: 'Resolve overlapping ceremonies around travel time and buffer windows.',
    asset: '/assets/festisync-2d/attendance-route.png',
    href: '/planner',
    tone: 'bg-[#EFF8FC] dark:bg-[#164A63]/55',
  },
];

export function MobileCapabilities() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      id="mobile-capabilities"
      initial={{ opacity: 0, x: reduceMotion ? 0 : -18 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0.1 : 0.45 }}
      className="w-full bg-[#F8FCFF] px-4 py-10 dark:bg-[#07192B]"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#46BBD5] dark:text-[#69C9DF]">
        Capabilities
      </p>
      <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#0B1F33] dark:text-[#F4FAFF]">
        Built for real celebrations.
      </h2>

      <div className="mt-5 space-y-3">
        {CAPABILITIES.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`flex items-center gap-3.5 rounded-2xl border border-[#D6EAF2] p-4 shadow-sm transition hover:border-[#46BBD5] dark:border-[#27516A] ${item.tone}`}
          >
            <img
              src={item.asset}
              alt=""
              className="h-12 w-12 shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#46BBD5] dark:text-[#69C9DF]">
                {item.label}
              </span>
              <h3 className="font-display text-sm font-bold text-[#0B1F33] dark:text-[#F4FAFF]">
                {item.title}
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-[#587487] dark:text-[#A8C2D3]">
                {item.desc}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#46BBD5] dark:text-[#69C9DF]" />
          </Link>
        ))}
      </div>
    </motion.section>
  );
}
