import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Snowfall2D } from '@/components/landing/Snowfall2D';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { EditorialHero } from '@/components/landing/EditorialHero';
import { CinematicPageReveal } from '@/components/landing/CinematicPageReveal';
import { ScrollChapterPanel } from '@/components/landing/ScrollChapterPanel';
import { ProductCapabilities } from '@/components/landing/ProductCapabilities';
import { ProductPreview } from '@/components/landing/ProductPreview';
import { MobileLandingPage } from '@/components/landing/mobile/MobileLandingPage';

export default function LandingPage() {
  return (
    <>
      {/* Dedicated Mobile Landing Experience (< 768px) */}
      <MobileLandingPage />

      {/* Approved Desktop & Tablet Landing Experience (>= 768px) */}
      <div className="relative hidden min-h-screen overflow-x-clip bg-[#F8FCFF] text-[#0B1F33] dark:bg-[#07192B] dark:text-[#F4FAFF] md:block">
      {/* Continuous Alpine Scene: Sticky background stays visible around the expanding white panel */}
      <div className="relative">
        <div className="sticky top-0 h-screen w-full overflow-hidden pointer-events-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/assets/backgrounds/winter-alpine-hero-16x9.png')" }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#07192B]/55 via-[#0B1F33]/35 to-[#07192B]/70"
          />
          <Snowfall2D />
        </div>

        {/* Hero overlaid on the sticky alpine scene */}
        <div className="relative z-10 -mt-[100vh]">
          <LandingHeader />
          <EditorialHero />
        </div>

        {/* Expanding White Page Transition -> reveals WorkflowStepper */}
        <CinematicPageReveal />
      </div>

      {/* Main Editorial Scroll Experience — Chapters 02, 03, 04 */}
      <main>
        {/* Chapter 02: Left-Origin Zoom Reveal -> Product Capabilities */}
        <ScrollChapterPanel
          variant="left-zoom"
          surfaceClassName="bg-[#EFF8FC] dark:bg-[#0B2238]"
        >
          <ProductCapabilities />
        </ScrollChapterPanel>

        {/* Chapter 03: Right-Origin Zoom Reveal -> Product Preview */}
        <ScrollChapterPanel
          variant="right-zoom"
          surfaceClassName="bg-[#F8FCFF] dark:bg-[#07192B]"
        >
          <ProductPreview />
        </ScrollChapterPanel>

        {/* Chapter 04: Bottom-to-Center Reveal -> Final CTA */}
        <ScrollChapterPanel
          variant="bottom-reveal"
          surfaceClassName="bg-[#0B1F33] text-white dark:bg-[#102B43]"
        >
          <section
            id="about"
            className="mx-auto w-full max-w-[1440px] px-6 py-20 lg:px-12"
          >
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#69C9DF]">
                  Ready for every celebration
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                  Every invitation deserves a perfect plan.
                </h2>
                <p className="mt-4 text-base text-[#DDF3F7]/85">
                  Organize every ceremony, prepare every detail, and plan your journey with
                  FestiSync.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#69C9DF] px-7 py-3.5 text-sm font-bold text-[#0B1F33] transition hover:bg-[#DDF3F7]"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </section>
        </ScrollChapterPanel>
      </main>

      {/* Section 6: Footer */}
      <footer className="border-t border-[#D6EAF2] bg-white/80 dark:border-[#27516A] dark:bg-[#07192B]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-8 px-6 py-12 md:flex-row md:items-center lg:px-12">
          <div>
            <Link href="/" className="font-display text-xl font-extrabold tracking-tight">
              Festi<span className="text-[#46BBD5] dark:text-[#69C9DF]">Sync</span>
            </Link>
            <p className="mt-2 text-xs text-[#587487] dark:text-[#A8C2D3]">
              Intelligent Invitation-to-Attendance Optimization Platform.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-6 text-sm font-medium text-[#587487] dark:text-[#A8C2D3]">
            <a href="#how-it-works" className="hover:text-[#0B1F33] dark:hover:text-white">
              How it Works
            </a>
            <a href="#features" className="hover:text-[#0B1F33] dark:hover:text-white">
              Features
            </a>
            <a href="#experience" className="hover:text-[#0B1F33] dark:hover:text-white">
              Experience
            </a>
            <Link href="/login" className="hover:text-[#0B1F33] dark:hover:text-white">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-[#0B1F33] dark:hover:text-white">
              Get Started
            </Link>
          </nav>
        </div>
      </footer>
      </div>
    </>
  );
}
