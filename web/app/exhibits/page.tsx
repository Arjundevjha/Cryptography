import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { ExhibitCatalogueClient } from '@/src/components/catalogue/ExhibitCatalogueClient';

export const metadata: Metadata = {
  title: 'Exhibit Catalogue',
  description:
    'Search and filter all 25 classical, historical, and modern cryptographic exhibits without requiring WebGL.',
  alternates: {
    canonical: '/exhibits',
  },
};

export default function ExhibitsCataloguePage() {
  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="exhibits" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-8 focus:outline-none"
      >
        <header className="border-b border-archive-ink pb-6 space-y-3 max-w-3xl">
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink">
            Cryptographic Exhibits
          </h1>
          <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[65ch]">
            All {EXHIBIT_CATALOG.length} exhibits across Classical Ciphers, Historical Rotor
            Systems, and Modern Cryptography. Each entry opens a complete 2D briefing and links
            directly to its interactive 3D gallery room.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="border border-archive-rule bg-archive-raised p-8 text-sm text-archive-muted">
              Loading exhibit catalogue…
            </div>
          }
        >
          <ExhibitCatalogueClient exhibits={EXHIBIT_CATALOG} />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
