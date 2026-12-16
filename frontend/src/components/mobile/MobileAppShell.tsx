'use client';

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { MobileHeader } from './MobileHeader';
import { MobileNavigation } from './MobileNavigation';

interface MobileAppShellProps {
  children: React.ReactNode;
  dark: boolean;
  onToggleTheme: () => void;
}

export function MobileAppShell({ children, dark, onToggleTheme }: MobileAppShellProps) {
  const prefersReduced = useReducedMotion();
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(navigator.onLine);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <div className="winter-night-surface flex min-h-screen flex-col bg-snow text-ink dark:bg-[#08182B] dark:text-snow">
      <MobileHeader dark={dark} onToggleTheme={onToggleTheme} />

      {!online && (
        <div className="flex items-center justify-center gap-2 bg-amber-500/15 px-4 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Offline — changes will sync when reconnected</span>
        </div>
      )}

      <motion.main
        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="flex-1 px-4 pb-24 pt-4"
      >
        {children}
      </motion.main>

      <MobileNavigation />
    </div>
  );
}
