import Link from 'next/link';
import { ApiStatusDot } from '@/src/components/museum/hud/ApiStatusDot';
import { EDUCATIONAL_DISCLAIMER } from '@/src/data/exhibitCatalog';

export function SiteFooter() {
  return (
    <footer className="border-t border-archive-ink bg-archive-surface text-archive-secondary">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <div
          data-testid="educational-disclaimer"
          className="border-b border-archive-rule pb-5 text-xs text-archive-secondary leading-relaxed max-w-4xl"
        >
          <strong className="font-semibold text-archive-ink">Educational Scope:</strong>{' '}
          {EDUCATIONAL_DISCLAIMER} Use audited standard libraries for production cryptography.
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/"
              className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              Museum Home
            </Link>
            <Link
              href="/exhibits"
              className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              Exhibit Catalogue
            </Link>
            <Link
              href="/learn"
              className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              Learning Paths
            </Link>
            <Link
              href="/labs"
              className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              Cryptanalysis Labs
            </Link>
            <Link
              href="/protocols"
              className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              Protocol Wing
            </Link>
            <Link
              href="/protocols/tls-1-3"
              className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              TLS 1.3 Walkthrough
            </Link>
            <Link
              href="/protocols/signal"
              className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              Signal Walkthrough
            </Link>
            <Link
              href="/3d"
              className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              3D Gallery
            </Link>
          </div>
          <ApiStatusDot />
        </div>
      </div>
    </footer>
  );
}
