"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

type Slide = {
  title: string
  desc: string
} & ({ clip: string; image?: never } | { clip?: never; image: string })

const SLIDES: Slide[] = [
  {
    title: "Mass Account Management",
    desc: "Run hundreds of accounts side by side from one dashboard, each in its own isolated, undetectable profile.",
    clip: "mass-account-management",
  },
  {
    title: "Bulk Content Downloader",
    desc: "Pull videos in bulk from any supported platform straight into your library — ready for uniqualization and re-upload.",
    clip: "downloader",
  },
  {
    title: "One-to-Many Publishing",
    desc: "Upload a single video and fan it out to every connected account across all platforms in one click.",
    clip: "uploader",
  },
  {
    title: "Uniquify Videos",
    desc: "Create distinct versions of a video in batches for different accounts and campaigns.",
    clip: "uniquify",
  },
  {
    title: "Proxy Manager",
    desc: "Bulk-import, health-check, and assign proxies to accounts automatically — keep every profile clean and geographically consistent.",
    clip: "proxy-manager",
  },
  {
    title: "Anti-Detect Browser",
    desc: "Every account runs in its own isolated fingerprint — WebGL, Canvas, and AudioContext spoofed individually so profiles stay unlinkable.",
    clip: "anti-detect",
  },
  {
    title: "Smart Scheduling",
    desc: "Queue content weeks ahead and stagger post times automatically so activity always looks organic.",
    image: "/showcase/scheduling.png",
  },
]

const STILL_DURATION_MS = 5000

function VideoSlide({
  clip,
  isActive,
  onAdvance,
}: {
  clip: string
  isActive: boolean
  onAdvance: () => void
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playbackFailed, setPlaybackFailed] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!isActive || !video) return

    let active = true
    setPlaybackFailed(false)
    video.play().catch(() => {
      if (active) setPlaybackFailed(true)
    })

    return () => {
      active = false
      video.pause()
      video.currentTime = 0
    }
  }, [isActive])

  useEffect(() => {
    if (!isActive || !playbackFailed) return
    const id = setTimeout(onAdvance, STILL_DURATION_MS)
    return () => clearTimeout(id)
  }, [isActive, onAdvance, playbackFailed])

  return (
    <video
      ref={ref}
      src={`/showcase/${clip}.webm`}
      poster={`/showcase/${clip}-poster.webp`}
      preload="none"
      muted
      playsInline
      onEnded={isActive ? onAdvance : undefined}
      onError={() => setPlaybackFailed(true)}
      className="h-full w-full object-contain"
    />
  )
}

export function ShowcaseCarousel() {
  const [active, setActive] = useState(0)
  const count = SLIDES.length
  const go = useCallback(
    (dir: number) => {
      setActive((prev) => (prev + dir + count) % count)
    },
    [count],
  )

  const goTo = useCallback(
    (i: number) => {
      setActive(i)
    },
    [],
  )

  const advance = useCallback(() => {
    setActive((prev) => (prev + 1) % count)
  }, [count])

  // Auto-advance image slides after IMAGE_DURATION
  useEffect(() => {
    const slide = SLIDES[active]
    if (slide.clip) return
    const id = setTimeout(advance, STILL_DURATION_MS)
    return () => clearTimeout(id)
  }, [active, advance])

  return (
    <section id="showcase" className="relative overflow-hidden py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-ink-emphasis md:text-5xl">
            See what you can forge
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-mono text-base text-ink-secondary">
            Everything you need to scale a multi-account social presence — without getting flagged.
          </p>
        </div>

        {/* Coverflow stage */}
        <div className="relative mx-auto flex h-[460px] max-w-5xl items-center justify-center md:h-[520px]">
          {SLIDES.map((slide, i) => {
            let offset = i - active
            if (offset > count / 2) offset -= count
            if (offset < -count / 2) offset += count

            const isActive = offset === 0
            const abs = Math.abs(offset)
            const hidden = abs > 1

            return (
              <button
                key={slide.title}
                onClick={() => goTo(i)}
                aria-label={slide.title}
                aria-current={isActive}
                tabIndex={hidden ? -1 : 0}
                className={cn(
                  "absolute top-1/2 left-1/2 w-[78%] max-w-2xl overflow-hidden rounded-2xl border text-left transition-all duration-500 ease-out md:w-[64%]",
                  isActive
                    ? "z-30 border-brand/40 opacity-100 shadow-2xl shadow-black/60 ring-1 ring-brand/20"
                    : "z-10 border-border opacity-40 blur-[1px] hover:opacity-60",
                  hidden && "pointer-events-none opacity-0",
                )}
                style={{
                  transform: `translate(-50%, -50%) translateX(${offset * 58}%) scale(${isActive ? 1 : 0.82})`,
                }}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-surface-raised">
                  {slide.clip !== undefined ? (
                    <VideoSlide
                      clip={slide.clip}
                      isActive={isActive}
                      onAdvance={advance}
                    />
                  ) : (
                    <>
                      <Image
                        src={slide.image}
                        alt={slide.title}
                        fill
                        sizes="(max-width: 768px) 78vw, 40vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent" />
                    </>
                  )}
                </div>
                <div className="bg-surface p-6">
                  <h3 className="text-lg font-bold text-ink-emphasis md:text-xl">{slide.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{slide.desc}</p>
                </div>
              </button>
            )
          })}

          {/* Arrows */}
          <button
            onClick={() => go(-1)}
            aria-label="Previous"
            className="absolute left-2 top-1/2 z-40 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface/80 text-ink-secondary backdrop-blur transition-colors hover:border-brand/50 hover:text-ink-emphasis md:left-6"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            onClick={() => go(1)}
            aria-label="Next"
            className="absolute right-2 top-1/2 z-40 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface/80 text-ink-secondary backdrop-blur transition-colors hover:border-brand/50 hover:text-ink-emphasis md:right-6"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>

        {/* Dots */}
        <div className="mt-8 flex justify-center gap-2">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.title}
              aria-label={`Show ${slide.title}`}
              onClick={() => goTo(i)}
              className={cn(
                "h-2 rounded-full transition-all",
                i === active ? "w-6 bg-brand" : "w-2 bg-muted hover:bg-ink-muted",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
