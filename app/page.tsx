import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { ShowcaseCarousel } from '@/components/showcase-carousel'
import { Features } from '@/components/features'
import { ModelHub } from '@/components/model-hub'
// Real use cases block is hidden until videos are ready.
// To re-enable: import { UseCases } from '@/components/use-cases' and add <UseCases /> after <ModelHub />.
import { CommunitySection } from '@/components/community-section'
import { Testimonials } from '@/components/testimonials'
import { Pricing } from '@/components/pricing'
import { Faq } from '@/components/faq'
import { SiteFooter } from '@/components/site-footer'
import { getSeats, RESERVED_SEATS, SEAT_LIMIT } from '@/lib/seats'

// The seat counter in the hero is refreshed every 5 minutes.
export const revalidate = 300

export default async function Page() {
  const seats = await getSeats().catch((err) => {
    console.error("[seats] count failed:", err instanceof Error ? err.message : String(err))
    return { taken: RESERVED_SEATS, limit: SEAT_LIMIT, left: SEAT_LIMIT - RESERVED_SEATS }
  })
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero seats={seats} />
        <ShowcaseCarousel />
        <Features />
        <ModelHub />
        <CommunitySection />
        <Testimonials />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
    </div>
  )
}
