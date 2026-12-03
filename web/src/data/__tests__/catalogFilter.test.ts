import { EXHIBIT_CATALOG } from '../exhibitCatalog';
import { filterExhibits, DEFAULT_CATALOG_FILTERS } from '../catalogFilter';

describe('catalogFilter', () => {
  it('returns all 25 exhibits when query and filters are empty', () => {
    const results = filterExhibits(EXHIBIT_CATALOG, DEFAULT_CATALOG_FILTERS);
    expect(results).toHaveLength(25);
  });

  it('performs case-insensitive search across name, summary, subtitle, tags, and era', () => {
    const byName = filterExhibits(EXHIBIT_CATALOG, {
      ...DEFAULT_CATALOG_FILTERS,
      query: 'CAESAR',
    });
    expect(byName.some((e) => e.id === 'caesar')).toBe(true);

    const byTag = filterExhibits(EXHIBIT_CATALOG, {
      ...DEFAULT_CATALOG_FILTERS,
      query: 'bletchley-park',
    });
    expect(byTag.map((e) => e.id)).toContain('enigma');

    const byEra = filterExhibits(EXHIBIT_CATALOG, {
      ...DEFAULT_CATALOG_FILTERS,
      query: 'world war ii',
    });
    expect(byEra.map((e) => e.id)).toEqual(expect.arrayContaining(['enigma', 'lorenz']));
  });

  it('combines category and difficulty filters predictably', () => {
    const modernAdvanced = filterExhibits(EXHIBIT_CATALOG, {
      query: '',
      category: 'Modern',
      difficulty: 'advanced',
    });
    expect(modernAdvanced.length).toBeGreaterThan(0);
    for (const item of modernAdvanced) {
      expect(item.category).toBe('Modern');
      expect(item.difficulty).toBe('advanced');
    }
  });

  it('returns an empty array when no exhibits match', () => {
    const results = filterExhibits(EXHIBIT_CATALOG, {
      query: 'zzzz-no-such-cipher-xyz',
      category: 'All',
      difficulty: 'All',
    });
    expect(results).toEqual([]);
  });
});
