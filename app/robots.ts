import type { MetadataRoute } from 'next'
import { APP_URL } from '@/lib/site-config'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/admin/',
          '/profile',
          '/api/',
          '/sign-in',
          '/sign-up',
          '/verify-email',
          '/reset-password',
        ],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  }
}