'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

export type ChapterVariant = 'center-expand' | 'left-zoom' | 'right-zoom' | 'bottom-reveal';

interface ScrollChapterPanelProps {
  variant: ChapterVariant;
  children: React.ReactNode;
  className?: string;
  surfaceClassName?: string;
}

export function ScrollChapterPanel({
  variant,
  children,
  className = '',
  surfaceClassName = 'bg-[#F8FCFF] dark:bg-[#07192B]',
}: ScrollChapterPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 90%', 'end end'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.35,
  });

  const initialX =
    variant === 'left-zoom' ? '-14%' : variant === 'right-zoom' ? '14%' : '0%';
  const initialY = variant === 'bottom-reveal' ? '48px' : '16px';

  const width = useTransform(smooth, [0, 0.78, 1], ['76%', '100%', '100%']);
  const scale = useTransform(smooth, [0, 0.78, 1], [0.9, 1, 1]);
  const x = useTransform(smooth, [0, 0.78, 1], [initialX, '0%', '0%']);
  const y = useTransform(smooth, [0, 0.78, 1], [initialY, '0px', '0px']);
  const borderRadius = useTransform(smooth, [0, 0.78, 1], ['28px', '0px', '0px']);
  const contentOpacity = useTransform(smooth, [0.18, 0.58], [0, 1]);

  if (reduceMotion) {
    return (
      <section className={`relative z-10 w-full ${surfaceClassName} ${className}`}>
        {children}
      </section>
    );
  }

  return (
    <div ref={containerRef} className={`relative z-10 min-h-[145vh] w-full ${className}`}>
      <div className="sticky top-0 flex min-h-screen w-full items-center justify-center overflow-hidden">
        <motion.div
          style={{
            width,
            scale,
            x,
            y,
            borderRadius,
          }}
          className={`relative flex min-h-screen w-full flex-col justify-center overflow-hidden shadow-[0_28px_70px_rgba(7,25,43,0.22)] ${surfaceClassName}`}
        >
          <motion.div style={{ opacity: contentOpacity }} className="w-full">
            {children}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
