import { AtSign } from 'lucide-react'

type Quote = {
  name: string
  handle: string
  text: string
  tint: string
}

const QUOTES: Quote[] = [
  {
    name: 'Mara Lindqvist',
    handle: 'maragrows',
    text: 'I run 200 TikTok accounts from one screen now. Zero bans since switching to Media Forge.',
    tint: 'oklch(0.58 0.22 27 / 0.18)',
  },
  {
    name: 'Devon Pierce',
    handle: 'devonscales',
    text: 'One upload, 300 posts. What used to take my whole team a day now takes minutes.',
    tint: 'oklch(0.65 0.18 30 / 0.18)',
  },
  {
    name: 'Yuki Tanaka',
    handle: 'yuki.media',
    text: 'The per-account proxies and fingerprints are the real deal. Nothing gets linked.',
    tint: 'oklch(0.7 0.12 40 / 0.18)',
  },
  {
    name: 'Connor Fowler',
    handle: 'connorclips',
    text: 'Bulk scheduling across every platform is the feature I did not know I needed.',
    tint: 'oklch(0.58 0.22 27 / 0.18)',
  },
  {
    name: 'Priya Nair',
    handle: 'priyareach',
    text: 'Warming up new accounts automatically saved my agency from constant flags.',
    tint: 'oklch(0.62 0.2 25 / 0.18)',
  },
  {
    name: 'Lucas Brandt',
    handle: 'lucasviral',
    text: 'Unified analytics across hundreds of accounts in one report. Absolute game changer.',
    tint: 'oklch(0.68 0.15 35 / 0.18)',
  },
]

export function Testimonials() {
  return (
    <section className="pt-32 pb-32 md:pt-48 md:pb-48">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-ink-emphasis md:text-5xl">
            Loved by creators &amp; agencies
          </h2>
          <p className="mt-4 font-mono text-base text-ink-secondary">
            What people are saying about Media Forge
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {QUOTES.map((q) => (
            <figure
              key={q.handle}
              className="flex flex-col rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-brand/40"
            >
              <figcaption className="flex items-center gap-3">
                <span
                  className="flex size-10 items-center justify-center rounded-full text-sm font-bold text-ink-emphasis"
                  style={{ background: q.tint }}
                >
                  {q.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink-emphasis">
                    {q.name}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-xs text-ink-secondary">
                    <AtSign className="size-3" />
                    {q.handle}
                  </span>
                </span>
              </figcaption>
              <blockquote className="mt-4 text-pretty leading-relaxed text-ink-primary">
                {q.text}
              </blockquote>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
