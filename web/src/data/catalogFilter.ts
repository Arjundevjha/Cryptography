import type { ExhibitCatalogEntry } from './exhibitCatalog';

export interface CatalogFilters {
  query: string;
  category: 'All' | ExhibitCatalogEntry['category'];
  difficulty: 'All' | ExhibitCatalogEntry['difficulty'];
}

export const DEFAULT_CATALOG_FILTERS: CatalogFilters = {
  query: '',
  category: 'All',
  difficulty: 'All',
};

export function filterExhibits(
  exhibits: ExhibitCatalogEntry[],
  filters: CatalogFilters
): ExhibitCatalogEntry[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return exhibits.filter((exhibit) => {
    if (filters.category !== 'All' && exhibit.category !== filters.category) {
      return false;
    }
    if (filters.difficulty !== 'All' && exhibit.difficulty !== filters.difficulty) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      exhibit.name,
      exhibit.summary,
      exhibit.subtitle,
      exhibit.era,
      exhibit.wing,
      ...exhibit.tags,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
