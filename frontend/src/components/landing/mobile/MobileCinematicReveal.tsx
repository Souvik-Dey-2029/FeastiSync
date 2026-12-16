'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { MobileWorkflowStory } from '@/components/landing/mobile/MobileWorkflowStory';

export function MobileCinematicReveal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 88%', 'end end'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.35,
  });

  const width = useTransform(smooth, [0, 0.72, 1], ['88%', '100%', '100%']);
  const borderRadius = useTransform(smooth, [0, 0.72, 1], ['24px', '0px', '0px']);
  const y = useTransform(smooth, [0, 0.72, 1], ['28px', '0px', '0px']);
  const contentOpacity = useTransform(smooth, [0.12, 0.45], [0.2, 1]);

  if (reduceMotion) {
    return (
      <section className="relative z-10 bg-[#F8FCFF] dark:bg-[#07192B]">
        <MobileWorkflowStory />
      </section>
    );
  }

  return (
    <div ref={containerRef} className="relative z-10 min-h-[145vh] w-full">
      <div className="sticky top-0 flex min-h-screen w-full items-center justify-center overflow-hidden">
        <motion.div
          style={{ width, borderRadius, y }}
          className="relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-[#F8FCFF] shadow-[0_24px_60px_rgba(7,25,43,0.34)] dark:bg-[#07192B]"
        >
          <motion.div style={{ opacity: contentOpacity }} className="w-full">
            <MobileWorkflowStory scrollProgress={smooth} />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
