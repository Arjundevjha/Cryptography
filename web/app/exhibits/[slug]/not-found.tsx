import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';

export default function ExhibitNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="exhibits" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto flex max-w-2xl flex-col items-start justify-center px-4 py-16 space-y-5 focus:outline-none"
      >
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-archive-ink">
          Exhibit Not Found
        </h1>
        <p className="text-sm sm:text-base text-archive-secondary leading-relaxed">
          The requested cryptographic exhibit could not be located in the museum catalogue. Browse
          all {EXHIBIT_CATALOG.length} exhibits or return to the museum overview.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/exhibits"
            className="inline-flex items-center gap-2 bg-archive-prussian px-5 py-2.5 text-xs font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
          >
            <span>Browse All Exhibits</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-archive-rule bg-archive-raised px-5 py-2.5 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
