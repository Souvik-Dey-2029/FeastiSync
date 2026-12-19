'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { WorkflowStepper } from '@/components/landing/WorkflowStepper';

export function CinematicPageReveal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 85%', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.35,
  });

  const width = useTransform(smoothProgress, [0, 0.82, 1], ['64%', '100%', '100%']);
  const height = useTransform(smoothProgress, [0, 0.82, 1], ['38vh', '100vh', '100vh']);
  const borderRadius = useTransform(smoothProgress, [0, 0.82, 1], ['32px', '0px', '0px']);
  const y = useTransform(smoothProgress, [0, 0.82, 1], ['40px', '0px', '0px']);
  const contentOpacity = useTransform(smoothProgress, [0.25, 0.65], [0, 1]);
  const contentY = useTransform(smoothProgress, [0.25, 0.65], [24, 0]);

  if (reduceMotion) {
    return (
      <section className="relative z-10 bg-[#F8FCFF] dark:bg-[#07192B]">
        <WorkflowStepper />
      </section>
    );
  }

  return (
    <div ref={containerRef} className="relative z-10 h-[195vh] w-full">
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        <motion.div
          style={{
            width,
            height,
            borderRadius,
            y,
          }}
          className="relative flex flex-col justify-center overflow-hidden bg-[#F8FCFF] shadow-[0_32px_80px_rgba(7,25,43,0.38)] dark:bg-[#07192B]"
        >
          <motion.div
            style={{
              opacity: contentOpacity,
              y: contentY,
            }}
            className="w-full"
          >
            <WorkflowStepper scrollProgress={smoothProgress} />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
