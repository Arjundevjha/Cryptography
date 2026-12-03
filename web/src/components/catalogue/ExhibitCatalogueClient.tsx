'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, RotateCcw, ArrowRight, Box, Tag } from 'lucide-react';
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
        className="rounded-2xl border border-amber-500/20 bg-[#12151f]/90 p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="exhibit-search" className="sr-only">
              Search exhibits
            </label>
            <Search
              className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="exhibit-search"
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search by cipher, tag, era, or concept (e.g. Enigma, AEAD, WWII)..."
              className="w-full rounded-xl border border-stone-700/80 bg-[#090b10] pl-10 pr-4 py-2.5 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-4 py-2.5 text-xs font-semibold text-stone-200 hover:border-amber-400/60 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by wing category">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mr-1">
              Wing:
            </span>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    active
                      ? 'bg-amber-500 text-stone-950 font-semibold'
                      : 'bg-[#090b10] text-stone-300 border border-stone-800 hover:border-amber-500/40 hover:text-amber-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by difficulty">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mr-1">
              Level:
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
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    active
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/60 font-semibold'
                      : 'bg-[#090b10] text-stone-300 border border-stone-800 hover:border-amber-500/40 hover:text-amber-200'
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
      <div className="flex items-center justify-between gap-4">
        <p role="status" aria-live="polite" className="text-xs font-mono text-stone-400">
          Showing <span className="text-amber-300 font-semibold">{filtered.length}</span> of{' '}
          {exhibits.length} exhibits
        </p>
      </div>

      {/* Empty State or Exhibit Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-stone-800 bg-[#11141d] px-6 py-12 text-center space-y-4">
          <p className="text-base font-medium text-stone-200">
            No exhibits match your current search or filters.
          </p>
          <p className="text-xs text-stone-400 max-w-md mx-auto">
            Try clearing your search terms or resetting the wing and difficulty filters to view all{' '}
            {exhibits.length} archival exhibits.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear search &amp; filters</span>
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((exhibit) => (
            <li
              key={exhibit.id}
              className="flex flex-col justify-between rounded-2xl border border-amber-500/15 bg-[#11141d]/90 p-5 hover:border-amber-500/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="rounded-md bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-amber-300">
                    {exhibit.category}
                  </span>
                  <span className="text-stone-400 capitalize">{exhibit.difficulty}</span>
                </div>

                <div>
                  <h2 className="font-display text-lg font-semibold text-stone-100 tracking-wide">
                    <Link
                      href={`/exhibits/${exhibit.slug}`}
                      className="hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                    >
                      {exhibit.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-amber-200/75 mt-0.5">{exhibit.timeline}</p>
                </div>

                <p className="text-sm text-stone-300 leading-relaxed">{exhibit.summary}</p>

                {exhibit.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {exhibit.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-md bg-stone-900 border border-stone-800 px-2 py-0.5 text-[11px] text-stone-400"
                      >
                        <Tag className="w-2.5 h-2.5" aria-hidden="true" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-stone-800/80 flex items-center justify-between gap-3">
                <Link
                  href={`/exhibits/${exhibit.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1 py-0.5"
                >
                  <span>Read Exhibit</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={`/3d?exhibit=${encodeURIComponent(exhibit.slug)}`}
                  prefetch={false}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-400 hover:text-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1.5 py-0.5"
                >
                  <Box className="w-3 h-3" aria-hidden="true" />
                  <span>Open in 3D</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
