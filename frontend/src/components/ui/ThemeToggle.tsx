'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle({
  variant = 'default',
  className = '',
}: {
  variant?: 'default' | 'hero';
  className?: string;
}) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const nextDark = !dark;
    setDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    document.documentElement.dataset.theme = nextDark ? 'dark' : 'light';
    try {
      localStorage.setItem('festisync-theme', nextDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  };

  const baseClass =
    variant === 'hero'
      ? 'border-white/25 bg-[#0B1F33]/45 text-snow backdrop-blur-md hover:bg-[#0B1F33]/65'
      : 'border-[#D6EAF2] bg-white/90 text-[#0B1F33] hover:bg-[#EFF8FC] dark:border-[#27516A] dark:bg-[#102B43] dark:text-[#F4FAFF] dark:hover:bg-[#173D59]';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light theme' : 'Switch to winter night theme'}
      title={dark ? 'Light mode' : 'Winter night mode'}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#69C9DF] ${baseClass} ${className}`}
    >
      {dark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#69C9DF]" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#46BBD5]" />
          <span className="hidden sm:inline">Night</span>
        </>
      )}
    </button>
  );
}
