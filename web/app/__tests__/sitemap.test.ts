import sitemap from '../sitemap';
import robots from '../robots';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';

describe('Sitemap and Robots (ARJ-15)', () => {
  it('includes /, /exhibits, /3d, and all 25 /exhibits/[slug] routes', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith('/'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/exhibits'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/3d'))).toBe(true);

    for (const exhibit of EXHIBIT_CATALOG) {
      expect(urls.some((u) => u.endsWith(`/exhibits/${exhibit.slug}`))).toBe(true);
    }

    expect(entries).toHaveLength(3 + EXHIBIT_CATALOG.length);
  });

  it('returns valid robots configuration referencing sitemap.xml', () => {
    const config = robots();
    expect(config.sitemap).toContain('/sitemap.xml');
  });
});
