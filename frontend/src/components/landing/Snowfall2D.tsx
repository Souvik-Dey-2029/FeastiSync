'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

type FlakeSpec = {
  left: number;
  duration: number;
  delay: number;
  size: number;
  opacity: number;
  variant: 'a' | 'b' | 'c';
  blur?: boolean;
};

const ALL_FLAKES: FlakeSpec[] = [
  { left: 3, duration: 15, delay: -2, size: 22, opacity: 0.72, variant: 'a' },
  { left: 7, duration: 22, delay: -11, size: 13, opacity: 0.42, variant: 'b' },
  { left: 11, duration: 18, delay: -6, size: 18, opacity: 0.58, variant: 'c' },
  { left: 15, duration: 25, delay: -15, size: 26, opacity: 0.82, variant: 'a' },
  { left: 19, duration: 16, delay: -4, size: 14, opacity: 0.48, variant: 'b' },
  { left: 23, duration: 21, delay: -13, size: 20, opacity: 0.64, variant: 'c' },
  { left: 27, duration: 14, delay: -8, size: 28, opacity: 0.85, variant: 'a' },
  { left: 31, duration: 24, delay: -17, size: 12, opacity: 0.38, variant: 'b' },
  { left: 35, duration: 19, delay: -3, size: 17, opacity: 0.56, variant: 'c' },
  { left: 39, duration: 23, delay: -12, size: 24, opacity: 0.76, variant: 'a' },
  { left: 43, duration: 17, delay: -7, size: 15, opacity: 0.45, variant: 'b' },
  { left: 47, duration: 26, delay: -19, size: 19, opacity: 0.62, variant: 'c' },
  { left: 51, duration: 15, delay: -5, size: 25, opacity: 0.78, variant: 'a' },
  { left: 55, duration: 20, delay: -14, size: 13, opacity: 0.4, variant: 'b' },
  { left: 59, duration: 22, delay: -9, size: 21, opacity: 0.66, variant: 'c' },
  { left: 63, duration: 16, delay: -1, size: 27, opacity: 0.84, variant: 'a' },
  { left: 67, duration: 25, delay: -16, size: 14, opacity: 0.44, variant: 'b' },
  { left: 71, duration: 18, delay: -10, size: 18, opacity: 0.58, variant: 'c' },
  { left: 75, duration: 21, delay: -4, size: 23, opacity: 0.74, variant: 'a' },
  { left: 79, duration: 14, delay: -13, size: 15, opacity: 0.46, variant: 'b' },
  { left: 83, duration: 24, delay: -7, size: 20, opacity: 0.63, variant: 'c' },
  { left: 87, duration: 17, delay: -18, size: 26, opacity: 0.8, variant: 'a' },
  { left: 91, duration: 22, delay: -6, size: 13, opacity: 0.42, variant: 'b' },
  { left: 95, duration: 19, delay: -11, size: 19, opacity: 0.6, variant: 'c' },
  { left: 9, duration: 27, delay: -20, size: 16, opacity: 0.5, variant: 'a' },
  { left: 29, duration: 20, delay: -9, size: 22, opacity: 0.7, variant: 'c' },
  { left: 49, duration: 28, delay: -22, size: 14, opacity: 0.4, variant: 'b' },
  { left: 69, duration: 16, delay: -3, size: 24, opacity: 0.75, variant: 'a' },
  { left: 89, duration: 23, delay: -15, size: 17, opacity: 0.55, variant: 'c' },
  { left: 97, duration: 18, delay: -8, size: 15, opacity: 0.48, variant: 'b' },
];

/**
 * Mount only on the public landing page.
 * Adaptive density: 30 flakes on desktop, 18 on tablet, 10 on mobile.
 * Uses crystalline SVG assets and respects prefers-reduced-motion.
 */
export function Snowfall2D() {
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(18);

  useEffect(() => {
    const updateCount = () => {
      const w = window.innerWidth;
      if (w >= 1024) setCount(30);
      else if (w >= 640) setCount(18);
      else setCount(10);
    };
    updateCount();
    window.addEventListener('resize', updateCount, { passive: true });
    return () => window.removeEventListener('resize', updateCount);
  }, []);

  if (reduceMotion) return null;

  return (
    <div className="festisync-snowfall2d" aria-hidden="true">
      {ALL_FLAKES.slice(0, count).map((flake, index) => (
        <img
          key={index}
          className="festisync-snowflake2d"
          src={`/assets/festisync-2d/snowflake-crystal-${flake.variant}.svg`}
          alt=""
          draggable={false}
          style={{
            left: `${flake.left}%`,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
          }}
        />
      ))}
    </div>
  );
}
