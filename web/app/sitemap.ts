import type { MetadataRoute } from 'next';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://cryptography-museum.vercel.app');

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/exhibits`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/3d`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];

  const exhibitRoutes: MetadataRoute.Sitemap = EXHIBIT_CATALOG.map((exhibit) => ({
    url: `${BASE_URL}/exhibits/${exhibit.slug}`,
    changeFrequency: 'monthly',
    priority: exhibit.contentStatus === 'sourced' ? 0.8 : 0.6,
  }));

  return [...staticRoutes, ...exhibitRoutes];
}
