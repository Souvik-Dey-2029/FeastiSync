'use client';

import React from 'react';
import { motion } from 'motion/react';
import { CalendarDays, Sparkles, Route, Bell } from 'lucide-react';

const FEATURES = [
  {
    title: 'AI Invitation Extraction',
    desc: 'Extract multi-ceremony dates, times, and venues from images, PDFs, text, or voice notes.',
    icon: CalendarDays,
  },
  {
    title: 'Event-Scoped Gift Assistant',
    desc: 'Dedicated AI gift conversations per event with budget ranges and lifecycle tracking.',
    icon: Sparkles,
  },
  {
    title: 'Constraint Attendance Planner',
    desc: 'Deterministic optimizer balancing travel matrices, buffers, and must-attend priorities.',
    icon: Route,
  },
  {
    title: 'Smart EventBridge Reminders',
    desc: 'Versioned alerts that automatically suppress when events or tasks are completed.',
    icon: Bell,
  },
];

export function FeatureCardStagger() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map((f, i) => {
        const Icon = f.icon;
        return (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.28, delay: i * 0.06 }}
            className="rounded-card border border-glacier/25 bg-white/85 p-5 shadow-sm backdrop-blur-md dark:bg-ink/85"
          >
            <Icon className="h-6 w-6 text-glacier" />
            <h3 className="mt-3 font-display text-base font-bold">{f.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-navy/75 dark:text-frost/75">{f.desc}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
