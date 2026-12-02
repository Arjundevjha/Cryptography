import type { MetadataRoute } from 'next';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';
import { getSiteUrl } from '@/src/lib/siteUrl';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/exhibits`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/3d`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];

  const exhibitRoutes: MetadataRoute.Sitemap = EXHIBIT_CATALOG.map((exhibit) => ({
    url: `${baseUrl}/exhibits/${exhibit.slug}`,
    changeFrequency: 'monthly',
    priority: exhibit.contentStatus === 'sourced' ? 0.8 : 0.6,
  }));

  return [...staticRoutes, ...exhibitRoutes];
}
