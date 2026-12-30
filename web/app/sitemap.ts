import type { MetadataRoute } from 'next';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';
import { LEARNING_PATHS } from '@/src/data/learningPaths';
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
      url: `${baseUrl}/learn`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/labs`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/protocols`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/protocols/tls-1-3`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/protocols/signal`,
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

  const learningPathRoutes: MetadataRoute.Sitemap = LEARNING_PATHS.flatMap((path) => [
    {
      url: `${baseUrl}/learn/${path.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    ...path.steps.map((step) => ({
      url: `${baseUrl}/learn/${path.slug}/${step.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]);

  return [...staticRoutes, ...exhibitRoutes, ...learningPathRoutes];
}
