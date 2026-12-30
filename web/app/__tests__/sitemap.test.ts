import sitemap from '../sitemap';
import robots from '../robots';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';
import { LEARNING_PATHS } from '@/src/data/learningPaths';

describe('Sitemap and Robots (ARJ-15 / ARJ-18)', () => {
  it('includes /, /exhibits, /learn, /labs, /protocols/tls-1-3, /3d, all 25 exhibits, and all learning path routes', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith('/'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/exhibits'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/learn'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/labs'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/protocols'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/protocols/tls-1-3'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/protocols/signal'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/3d'))).toBe(true);

    for (const exhibit of EXHIBIT_CATALOG) {
      expect(urls.some((u) => u.endsWith(`/exhibits/${exhibit.slug}`))).toBe(true);
    }

    let totalSteps = 0;
    for (const path of LEARNING_PATHS) {
      expect(urls.some((u) => u.endsWith(`/learn/${path.slug}`))).toBe(true);
      for (const step of path.steps) {
        totalSteps += 1;
        expect(urls.some((u) => u.endsWith(`/learn/${path.slug}/${step.slug}`))).toBe(true);
      }
    }

    expect(entries).toHaveLength(
      8 + EXHIBIT_CATALOG.length + LEARNING_PATHS.length + totalSteps
    );
  });

  it('returns valid robots configuration referencing sitemap.xml', () => {
    const config = robots();
    expect(config.sitemap).toContain('/sitemap.xml');
  });
});
