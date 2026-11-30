import type { MetadataRoute } from 'next';
import { PROFILE } from '@/shared/config';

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
