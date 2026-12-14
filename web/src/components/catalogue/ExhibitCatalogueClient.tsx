'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, RotateCcw, ArrowRight } from 'lucide-react';
import type { ExhibitCatalogEntry } from '@/src/data/exhibitCatalog';
import {
  DEFAULT_CATALOG_FILTERS,
  filterExhibits,
  type CatalogFilters,
} from '@/src/data/catalogFilter';

interface ExhibitCatalogueClientProps {
  exhibits: ExhibitCatalogEntry[];
}

const CATEGORIES: Array<CatalogFilters['category']> = ['All', 'Classical', 'Historical', 'Modern'];
const DIFFICULTIES: Array<CatalogFilters['difficulty']> = [
  'All',
  'beginner',
  'intermediate',
  'advanced',
];

function parseCategory(raw: string | null): CatalogFilters['category'] {
  if (raw === 'Classical' || raw === 'Historical' || raw === 'Modern') {
    return raw;
  }
  return 'All';
}

function parseDifficulty(raw: string | null): CatalogFilters['difficulty'] {
  if (raw === 'beginner' || raw === 'intermediate' || raw === 'advanced') {
    return raw;
  }
  return 'All';
}

export function ExhibitCatalogueClient({ exhibits }: ExhibitCatalogueClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [category, setCategory] = useState<CatalogFilters['category']>(() =>
    parseCategory(searchParams.get('category'))
  );
  const [difficulty, setDifficulty] = useState<CatalogFilters['difficulty']>(() =>
    parseDifficulty(searchParams.get('difficulty'))
  );
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchParamsKey = searchParams.toString();

  // Keep UI state synchronized when URL query parameters change externally (Back/Forward or header links).
  useEffect(() => {
    const params = new URLSearchParams(searchParamsKey);
    const nextQ = params.get('q') ?? '';
    const nextCat = parseCategory(params.get('category'));
    const nextDiff = parseDifficulty(params.get('difficulty'));
    setQuery(nextQ);
    setCategory(nextCat);
    setDifficulty(nextDiff);
  }, [searchParamsKey]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const syncUrl = useCallback(
    (next: CatalogFilters) => {
      const params = new URLSearchParams();
      if (next.query.trim()) params.set('q', next.query.trim());
      if (next.category !== 'All') params.set('category', next.category);
      if (next.difficulty !== 'All') params.set('difficulty', next.difficulty);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      syncUrl({ query: value, category, difficulty });
    }, 200);
  };

  const handleCategoryChange = (nextCategory: CatalogFilters['category']) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setCategory(nextCategory);
    syncUrl({ query, category: nextCategory, difficulty });
  };

  const handleDifficultyChange = (nextDifficulty: CatalogFilters['difficulty']) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setDifficulty(nextDifficulty);
    syncUrl({ query, category, difficulty: nextDifficulty });
  };

  const handleReset = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setQuery(DEFAULT_CATALOG_FILTERS.query);
    setCategory(DEFAULT_CATALOG_FILTERS.category);
    setDifficulty(DEFAULT_CATALOG_FILTERS.difficulty);
    syncUrl(DEFAULT_CATALOG_FILTERS);
  };

  const accessionMap = useMemo(() => {
    const map = new Map<string, string>();
    exhibits.forEach((ex, i) => {
      map.set(ex.id, `EX-${String(i + 1).padStart(2, '0')}`);
    });
    return map;
  }, [exhibits]);

  const filtered = useMemo(
    () => filterExhibits(exhibits, { query, category, difficulty }),
    [exhibits, query, category, difficulty]
  );

  const hasActiveFilters = query.trim().length > 0 || category !== 'All' || difficulty !== 'All';

  return (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <section
        aria-label="Search and filter exhibits"
        className="border border-archive-rule bg-archive-raised p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="exhibit-search" className="sr-only">
              Search exhibits
            </label>
            <Search
              className="w-4 h-4 text-archive-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="exhibit-search"
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search by cipher, tag, era, or concept (e.g. Enigma, AEAD, WWII)…"
              className="w-full border border-archive-rule bg-archive-paper pl-10 pr-4 py-2 text-sm text-archive-ink placeholder:text-archive-muted focus:border-archive-prussian focus:outline-none focus:ring-1 focus:ring-archive-prussian"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 border border-archive-rule bg-archive-paper px-4 py-2 text-xs font-medium text-archive-ink hover:border-archive-ink hover:bg-archive-wash transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 border-t border-archive-rule-subtle">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by wing category"
          >
            <span className="text-[11px] font-medium uppercase tracking-wider text-archive-muted mr-1.5">
              Wing
            </span>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1 text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                    active
                      ? 'bg-archive-ink text-archive-raised border-archive-ink'
                      : 'bg-archive-paper text-archive-secondary border-archive-rule hover:border-archive-ink hover:text-archive-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by difficulty"
          >
            <span className="text-[11px] font-medium uppercase tracking-wider text-archive-muted mr-1.5">
              Level
            </span>
            {DIFFICULTIES.map((diff) => {
              const active = difficulty === diff;
              const label = diff === 'All' ? 'All' : diff.charAt(0).toUpperCase() + diff.slice(1);
              return (
                <button
                  key={diff}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleDifficultyChange(diff)}
                  className={`px-3 py-1 text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                    active
                      ? 'bg-archive-prussian text-archive-raised border-archive-prussian'
                      : 'bg-archive-paper text-archive-secondary border-archive-rule hover:border-archive-ink hover:text-archive-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Accessible Live Result Count */}
      <div className="flex items-center justify-between gap-4 border-b border-archive-rule pb-2.5">
        <p role="status" aria-live="polite" className="text-xs font-mono text-archive-muted tabular-nums">
          Showing <span className="text-archive-ink font-semibold">{filtered.length}</span> of{' '}
          {exhibits.length} exhibits
        </p>
      </div>

      {/* Empty State or Exhibit Ledger */}
      {filtered.length === 0 ? (
        <div className="border border-archive-rule bg-archive-raised px-6 py-12 text-center space-y-4">
          <p className="font-display text-lg font-medium text-archive-ink">
            No exhibits match your current search or filters.
          </p>
          <p className="text-xs text-archive-secondary max-w-md mx-auto">
            Try clearing your search terms or resetting the wing and difficulty filters to view all{' '}
            {exhibits.length} archival exhibits.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 bg-archive-prussian px-4 py-2 text-xs font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear search &amp; filters</span>
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-archive-rule border-b border-archive-rule">
          {filtered.map((exhibit) => (
            <li
              key={exhibit.id}
              className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-start hover:bg-archive-surface/50 px-2 -mx-2 transition-colors"
            >
              <div className="lg:col-span-3 space-y-1">
                <div className="flex items-center gap-2 text-[11px] font-mono text-archive-muted tabular-nums">
                  <span>{accessionMap.get(exhibit.id)}</span>
                  <span aria-hidden="true">/</span>
                  <span className="text-archive-prussian font-sans font-medium">
                    {exhibit.category}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="capitalize font-sans">{exhibit.difficulty}</span>
                </div>
                <h2 className="font-display text-xl font-medium text-archive-ink leading-snug">
                  <Link
                    href={`/exhibits/${exhibit.slug}`}
                    className="hover:text-archive-prussian hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                  >
                    {exhibit.name}
                  </Link>
                </h2>
                <p className="text-xs text-archive-muted">{exhibit.timeline}</p>
              </div>

              <div className="lg:col-span-6 space-y-2.5">
                <p className="text-sm text-archive-secondary leading-relaxed max-w-[65ch]">
                  {exhibit.summary}
                </p>
                {exhibit.tags.length > 0 && (
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono text-archive-muted">
                    {exhibit.tags.slice(0, 4).map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-3 flex lg:flex-col lg:items-end justify-between gap-2 pt-1">
                <Link
                  href={`/exhibits/${exhibit.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-archive-prussian hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  <span>Read Exhibit</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={`/3d?exhibit=${encodeURIComponent(exhibit.slug)}`}
                  prefetch={false}
                  className="text-xs text-archive-muted hover:text-archive-ink hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  Open in 3D
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
