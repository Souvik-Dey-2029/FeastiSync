'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { MailOpen, Mail, ArrowRight } from 'lucide-react';

export function EnvelopeReveal3D() {
  const [opened, setOpened] = useState(false);

  return (
    <div className="rounded-panel border border-glacier/35 bg-white/85 p-6 shadow-xl backdrop-blur-md dark:bg-ink/85">
      <div className="flex flex-col items-center text-center">
        <button
          type="button"
          onClick={() => setOpened((o) => !o)}
          aria-expanded={opened}
          className="group relative flex flex-col items-center rounded-2xl p-4 transition hover:bg-frost/40 focus:outline-none focus:ring-2 focus:ring-glacier"
        >
          <motion.div
            animate={opened ? { scale: 1.05, rotate: -2 } : { y: [0, -6, 0] }}
            transition={opened ? { duration: 0.35 } : { repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
            className="flex h-24 w-24 items-center justify-center rounded-2xl bg-frost/70 text-ink shadow-inner dark:bg-navy"
          >
            {opened ? (
              <MailOpen className="h-12 w-12 text-ink dark:text-glacier" />
            ) : (
              <Mail className="h-12 w-12 text-ink dark:text-glacier" />
            )}
          </motion.div>
          <span className="mt-3 text-xs font-semibold uppercase tracking-wider text-navy dark:text-glacier">
            {opened ? 'Invitation Opened' : 'Tap to Open Sample Invitation'}
          </span>
        </button>

        <AnimatePresence>
          {opened && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28 }}
              className="mt-4 w-full rounded-card border border-glacier/30 bg-snow p-4 text-left dark:bg-[#071320]"
            >
              <div className="text-xs font-semibold text-gold">EXTRACTED CANDIDATE PREVIEW</div>
              <div className="mt-1 font-display text-base font-bold">Winter Gala & Sangeet Evening</div>
              <p className="mt-1 text-xs text-navy/75 dark:text-frost/75">
                Upload your own image, PDF, text, or voice invitation to extract ceremonies, verify venues, and build an attendance plan.
              </p>
              <Link
                href="/events/new"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-snow hover:bg-navy dark:bg-glacier dark:text-ink"
              >
                Go to Invitation Intake <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
