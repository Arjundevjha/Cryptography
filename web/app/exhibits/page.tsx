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
    <div className="min-h-screen flex flex-col bg-[#090b10] text-stone-100">
      <SiteHeader activeRoute="exhibits" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-8 focus:outline-none"
      >
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-amber-400">
            2D Archival Catalogue
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-wide text-stone-100">
            Cryptographic Exhibits
          </h1>
          <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
            Explore all {EXHIBIT_CATALOG.length} exhibits across Classical Ciphers, Historical
            Rotor Systems, and Modern Cryptography. Each entry links to its 2D briefing and
            interactive 3D museum gallery.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-2xl border border-stone-800 bg-[#11141d] p-8 text-sm text-stone-400">
              Loading exhibit catalogue...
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
