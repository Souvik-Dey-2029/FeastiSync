import type { Metadata } from 'next';
import { Manrope, Inter, DM_Serif_Display } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const dmSerif = DM_Serif_Display({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-dm-serif',
});

export const metadata: Metadata = {
  title: 'FestiSync — Invitation to Attendance',
  description:
    'AI invitation extraction, event-scoped gift assistant, preparation tracking, and route-aware attendance planning.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} ${dmSerif.variable}`}>
      <body className="min-h-screen bg-snow text-ink dark:bg-[#071320] dark:text-snow">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
