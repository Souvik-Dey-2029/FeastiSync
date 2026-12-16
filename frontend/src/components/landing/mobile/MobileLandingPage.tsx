import { Snowfall2D } from '@/components/landing/Snowfall2D';
import { MobileHeader } from '@/components/landing/mobile/MobileHeader';
import { MobileEditorialHero } from '@/components/landing/mobile/MobileEditorialHero';
import { MobileCinematicReveal } from '@/components/landing/mobile/MobileCinematicReveal';
import { MobileCapabilities } from '@/components/landing/mobile/MobileCapabilities';
import { MobileProductPreview } from '@/components/landing/mobile/MobileProductPreview';
import { MobileFinalCTA } from '@/components/landing/mobile/MobileFinalCTA';

export function MobileLandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F8FCFF] text-[#0B1F33] dark:bg-[#07192B] dark:text-[#F4FAFF] md:hidden">
      {/* Sticky Alpine Backdrop */}
      <div className="relative">
        <div className="pointer-events-none sticky top-0 h-[100svh] w-full overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/assets/backgrounds/winter-alpine-hero-16x9.png')" }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#07192B]/60 via-[#0B1F33]/40 to-[#07192B]/75"
          />
          <Snowfall2D />
        </div>

        <div className="relative z-10 -mt-[100svh]">
          <MobileHeader />
          <MobileEditorialHero />
        </div>

        <MobileCinematicReveal />
      </div>

      <main>
        <MobileCapabilities />
        <MobileProductPreview />
        <MobileFinalCTA />
      </main>
    </div>
  );
}
