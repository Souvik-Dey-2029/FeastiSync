'use client';

import { useEffect, useState } from 'react';

export type PresentationMode = 'mobile' | 'tablet' | 'desktop';

const MOBILE_MAX = 767;
const TABLET_MAX = 1023;

function getMode(width: number): PresentationMode {
  if (width <= MOBILE_MAX) return 'mobile';
  if (width <= TABLET_MAX) return 'tablet';
  return 'desktop';
}

/**
 * Reliable, hydration-safe presentation mode selector.
 * Returns mounted=false on SSR and initial client render to avoid hydration mismatch,
 * then resolves to 'mobile' (<768px), 'tablet' (768-1023px), or 'desktop' (>=1024px).
 */
export function useDevicePresentation() {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<PresentationMode>('desktop');

  useEffect(() => {
    const update = () => setMode(getMode(window.innerWidth));
    update();
    setMounted(true);

    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  return {
    mounted,
    mode,
    isMobile: mounted && mode === 'mobile',
    isTablet: mounted && mode === 'tablet',
    isDesktop: mounted && mode === 'desktop',
  };
}
