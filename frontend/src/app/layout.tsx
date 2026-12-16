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

const appUrl = process.env.NEXT_PUBLIC_APP_URL;

export const metadata: Metadata = {
  ...(appUrl ? { metadataBase: new URL(appUrl) } : {}),
  title: 'FestiSync',
  description: 'Intelligent Invitation-to-Attendance Optimization Platform.',
  manifest: '/manifest.json',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    title: 'FestiSync',
    description: 'Intelligent Invitation-to-Attendance Optimization Platform.',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'FestiSync' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FestiSync',
    description: 'From Invitation to Preparation to Destination.',
    images: ['/og-image.svg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${manrope.variable} ${inter.variable} ${dmSerif.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('festisync-theme');if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark';}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-snow text-ink dark:bg-[#08182B] dark:text-snow">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
