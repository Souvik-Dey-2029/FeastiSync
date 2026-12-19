'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/** Lightweight image-state reveal. No GLB, canvas, or WebGL required. */
export function InvitationReveal2D({ onContinue }: { onContinue?: () => void }) {
  const [opened, setOpened] = useState(false);
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion
    ? { duration: 0.15 }
    : { type: 'spring' as const, stiffness: 120, damping: 18 };

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    } else {
      router.push('/events/new');
    }
  };

  return (
    <div className="festisync-invitation-reveal">
      <button
        type="button"
        className="festisync-invitation-trigger mx-auto flex w-full max-w-[210px] items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glacier focus-visible:ring-offset-4"
        aria-expanded={opened}
        aria-label={opened ? 'Close invitation preview' : 'Open invitation preview'}
        onClick={() => setOpened((v) => !v)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={opened ? 'open' : 'closed'}
            src={
              opened
                ? '/assets/festisync-2d/invitation-open.png'
                : '/assets/festisync-2d/invitation-closed.png'
            }
            alt={opened ? 'Opened invitation' : 'Closed invitation'}
            className="h-auto w-full max-w-[210px] object-contain"
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 16,
              scale: reduceMotion ? 1 : 0.97,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
            transition={transition}
          />
        </AnimatePresence>
      </button>
      <p className="festisync-invitation-caption mt-3 text-xs leading-relaxed text-[#DDF3F7]">
        {opened
          ? 'Your invitation is ready to organize into events, gifts, and travel.'
          : 'Tap the envelope to preview how FestiSync organizes your invitation'}
      </p>
      {opened && (
        <motion.button
          type="button"
          className="festisync-invitation-continue shadow-sm transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glacier"
          onClick={handleContinue}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          Add Invitation
        </motion.button>
      )}
    </div>
  );
}
