import React from 'react';
import Link from 'next/link';
import { WinterHeroEnvironment } from '@/components/landing/WinterHeroEnvironment';
import { EnvelopeReveal3D } from '@/components/landing/EnvelopeReveal3D';
import { FeatureCardStagger } from '@/components/landing/FeatureCardStagger';

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-frost/70 via-snow to-snow text-ink dark:from-[#071320] dark:via-ink dark:to-ink dark:text-snow">
      <WinterHeroEnvironment />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-2xl font-bold tracking-tight">
          Festi<span className="text-glacier">Sync</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-navy hover:bg-white/60 dark:text-frost"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-snow shadow-sm hover:bg-navy dark:bg-glacier dark:text-ink"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-block rounded-full border border-glacier/40 bg-white/80 px-3 py-1 text-xs font-semibold text-navy dark:bg-ink/80 dark:text-glacier">
              Arctic Blue Edition · Invitation to Attendance
            </span>
            <h1 className="mt-4 font-editorial text-4xl leading-tight sm:text-5xl">
              Every celebration, organized from invitation to arrival.
            </h1>
            <p className="mt-4 max-w-xl text-base text-navy/80 dark:text-frost/80">
              Extract multi-ceremony invitations, plan thoughtful gifts per event, and optimize your
              attendance schedule with real travel-time awareness.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="rounded-xl bg-ink px-6 py-3 text-sm font-semibold text-snow shadow-md hover:bg-navy dark:bg-glacier dark:text-ink"
              >
                Start Planning Free
              </Link>
              <Link
                href="/dashboard"
                className="rounded-xl border border-glacier/40 bg-white/80 px-6 py-3 text-sm font-semibold text-ink hover:bg-white dark:bg-ink/80 dark:text-snow"
              >
                Open Dashboard
              </Link>
            </div>
          </div>

          <EnvelopeReveal3D />
        </div>

        <section className="mt-16">
          <FeatureCardStagger />
        </section>
      </main>
    </div>
  );
}
