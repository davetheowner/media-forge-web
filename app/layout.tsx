import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, JetBrains_Mono } from 'next/font/google'
import { APP_URL } from '@/lib/site-config'
import { CookieBanner } from '@/components/cookie-banner'
import './globals.css'

const display = Bricolage_Grotesque({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

const mono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),

  title: {
    default: 'Media Forge — Multi-Account Social Distribution',
    template: '%s | Media Forge',
  },
  description:
    'Media Forge lets you publish content to hundreds of TikTok, Instagram, and YouTube accounts simultaneously. Isolated browser profiles per account, proxy support, and bulk scheduling keep every account independently managed.',

  // Canonical URL
  alternates: {
    canonical: '/',
  },

  // Keywords
  keywords: [
    'social media automation',
    'multi-account posting',
    'TikTok bulk upload',
    'Instagram mass posting',
    'proxy manager',
    'social media scheduler',
    'bulk social media',
    'media forge',
    'multi-account management software',
  ],

  // Open Graph
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Media Forge',
    title: 'Media Forge — Post to every account from one click',
    description:
      'Upload a video once and publish it to all your TikTok, YouTube Shorts and Instagram Reels accounts. Every account runs in its own isolated browser and proxy.',
    images: [
      {
        url: '/og-cover.png',
        width: 1200,
        height: 630,
        alt: 'Media Forge: post to every account, from one click',
        type: 'image/png',
      },
    ],
  },

  // Twitter / X Card
  twitter: {
    card: 'summary_large_image',
    title: 'Media Forge — Post to every account from one click',
    description:
      'Upload a video once and publish it to all your TikTok, YouTube Shorts and Instagram Reels accounts. Every account runs in its own isolated browser and proxy.',
    images: ['/og-cover.png'],
  },

  // Favicon / Icons (served from /app/favicon.ico via Next.js convention)
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    shortcut: '/favicon.ico',
  },

  // Web app manifest
  manifest: '/manifest.webmanifest',

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // Misc
  generator: 'Next.js',
  applicationName: 'Media Forge',
  referrer: 'origin-when-cross-origin',
  authors: [{ name: 'Media Forge', url: APP_URL }],
  creator: 'Media Forge',
  publisher: 'Media Forge',
  category: 'software',

  // Structured data supplied through Next.js metadata.
  other: {
    'script:ld+json': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Media Forge',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Windows',
      description:
        'Multi-account social media distribution software with isolated browser profiles, per-account proxy support, and bulk scheduling.',
      url: APP_URL,
      logo: `${APP_URL}/logo.png`,
      image: `${APP_URL}/og-cover.png`,
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'USD',
        lowPrice: '19.99',
        offerCount: '4',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Media Forge',
        url: APP_URL,
        logo: { '@type': 'ImageObject', url: `${APP_URL}/logo.png` },
      },
    }),
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`dark ${display.variable} ${mono.variable} bg-background`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        {children}
        <CookieBanner />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
