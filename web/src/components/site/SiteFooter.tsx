import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { ApiStatusDot } from '@/src/components/museum/hud/ApiStatusDot';
import { EDUCATIONAL_DISCLAIMER } from '@/src/data/exhibitCatalog';

export function SiteFooter() {
  return (
    <footer className="border-t border-amber-500/15 bg-[#07090e] text-stone-400">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-5">
        <div
          data-testid="educational-disclaimer"
          className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-950/20 px-4 py-3 text-xs text-amber-200/90"
        >
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-amber-300">Educational Scope:</strong>{' '}
            {EDUCATIONAL_DISCLAIMER} Use audited standard libraries for production cryptography.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/"
              className="hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            >
              Museum Home
            </Link>
            <Link
              href="/exhibits"
              className="hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            >
              Exhibit Catalogue
            </Link>
            <Link
              href="/learn"
              className="hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            >
              Learning Paths
            </Link>
            <Link
              href="/protocols/tls-1-3"
              className="hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            >
              TLS 1.3 Walkthrough
            </Link>
            <Link
              href="/3d"
              className="hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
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
