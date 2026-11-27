import type { MetadataRoute } from 'next';
import { PROFILE } from '@/shared/config';

/** Generates crawler rules and points to the canonical sitemap URL. */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = PROFILE.siteUrl.replace(/\/$/, '');

  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
