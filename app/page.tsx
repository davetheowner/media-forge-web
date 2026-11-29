import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { ShowcaseCarousel } from '@/components/showcase-carousel'
import { Features } from '@/components/features'
import { ModelHub } from '@/components/model-hub'
import { UseCases } from '@/components/use-cases'
import { CommunitySection } from '@/components/community-section'
import { Testimonials } from '@/components/testimonials'
import { Pricing } from '@/components/pricing'
import { Faq } from '@/components/faq'
import { SiteFooter } from '@/components/site-footer'

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <ShowcaseCarousel />
        <Features />
        <ModelHub />
        <UseCases />
        <CommunitySection />
        <Testimonials />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
    </div>
  )
}
