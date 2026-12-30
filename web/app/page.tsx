import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { EXHIBIT_CATALOG, WING_CATALOG, STATUE_CATALOG } from '@/src/data/exhibitCatalog';
import { LEARNING_PATHS } from '@/src/data/learningPaths';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { HomeCipherSpecimen } from '@/src/components/home/HomeCipherSpecimen';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

const FEATURED_IDS = ['caesar', 'enigma', 'diffie-hellman', 'aes'];

export default function Home() {
  const featured = FEATURED_IDS.map((id) => EXHIBIT_CATALOG.find((e) => e.id === id)).filter(
    (entry): entry is NonNullable<typeof entry> => Boolean(entry)
  );

  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="home" />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Opening Exhibition Spread */}
        <section className="border-b border-archive-ink">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-6">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.025em] text-archive-ink leading-[1.06]">
                  Cryptography Museum
                </h1>
                <p className="text-base sm:text-lg text-archive-secondary leading-relaxed max-w-[58ch]">
                  An interactive archive spanning 2,500 years of secret writing — from Spartan
                  transposition rods and Enigma rotors to elliptic-curve key exchange, AES-GCM, and
                  post-quantum lattices. Inspect {EXHIBIT_CATALOG.length} working cipher exhibits
                  and {STATUE_CATALOG.length} historical pioneers in the 2D catalogue or the 3D
                  gallery.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/exhibits"
                    className="inline-flex items-center gap-2 bg-archive-prussian px-5 py-3 text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-paper"
                  >
                    <span>Browse Exhibits</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/3d"
                    className="inline-flex items-center gap-2 border border-archive-ink bg-archive-raised px-5 py-3 text-sm font-medium text-archive-ink hover:bg-archive-ink hover:text-archive-raised transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-paper"
                  >
                    <span>Explore in 3D</span>
                  </Link>
                </div>

                <dl className="grid grid-cols-3 gap-4 border-t border-archive-rule pt-5 text-xs">
                  <div>
                    <dt className="text-archive-muted">Collection</dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium text-archive-ink tabular-nums">
                      {EXHIBIT_CATALOG.length} Exhibits
                    </dd>
                  </div>
                  <div>
                    <dt className="text-archive-muted">Curricula</dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium text-archive-ink tabular-nums">
                      {LEARNING_PATHS.length} Study Paths
                    </dd>
                  </div>
                  <div>
                    <dt className="text-archive-muted">Standards</dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium text-archive-ink tabular-nums">
                      NIST &amp; RFC 8446
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-5">
                <HomeCipherSpecimen />
              </div>
            </div>
          </div>
        </section>

        {/* Three Curatorial Wings — Ruled Index */}
        <section
          aria-labelledby="wings-heading"
          className="mx-auto max-w-6xl px-4 pt-14 pb-10 sm:px-6 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-archive-ink pb-3">
            <h2
              id="wings-heading"
              className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-archive-ink"
            >
              Three Curatorial Wings
            </h2>
            <Link
              href="/exhibits"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-archive-prussian hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              <span>View full catalogue ({EXHIBIT_CATALOG.length})</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-b border-archive-rule divide-y md:divide-y-0 md:divide-x divide-archive-rule">
            {WING_CATALOG.map((wing) => {
              const count = EXHIBIT_CATALOG.filter((e) => e.category === wing.category).length;
              return (
                <Link
                  key={wing.id}
                  href={`/exhibits?category=${encodeURIComponent(wing.category)}`}
                  className="group block py-6 md:px-6 first:md:pl-0 last:md:pr-0 hover:bg-archive-surface/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian space-y-3"
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-archive-prussian">{wing.category}</span>
                    <span className="font-mono text-archive-muted tabular-nums">
                      {count} exhibits
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-medium text-archive-ink group-hover:text-archive-prussian transition-colors">
                    {wing.name}
                  </h3>
                  <p className="text-sm text-archive-secondary leading-relaxed">
                    {wing.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Exhibits — Accession Ledger */}
        <section
          aria-labelledby="featured-heading"
          className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-5"
        >
          <div className="flex items-baseline justify-between border-b border-archive-rule pb-3">
            <h2
              id="featured-heading"
              className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-archive-ink"
            >
              Featured Exhibits
            </h2>
            <span className="font-mono text-xs text-archive-muted">Selected Dossiers</span>
          </div>

          <div className="divide-y divide-archive-rule border-b border-archive-rule">
            {featured.map((item) => {
              const catalogIndex = EXHIBIT_CATALOG.findIndex((e) => e.id === item.id) + 1;
              const accession = `EX-${String(catalogIndex).padStart(2, '0')}`;
              return (
                <Link
                  key={item.id}
                  href={`/exhibits/${item.slug}`}
                  className="group grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 py-5 items-baseline hover:bg-archive-surface/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian px-2 -mx-2"
                >
                  <span className="md:col-span-1 font-mono text-xs text-archive-muted tabular-nums">
                    {accession}
                  </span>
                  <div className="md:col-span-3">
                    <h3 className="font-display text-lg font-medium text-archive-ink group-hover:text-archive-prussian transition-colors">
                      {item.name}
                    </h3>
                    <span className="text-xs text-archive-muted">{item.category}</span>
                  </div>
                  <p className="md:col-span-6 text-sm text-archive-secondary leading-relaxed">
                    {item.summary}
                  </p>
                  <span className="md:col-span-2 md:text-right inline-flex md:justify-end items-center gap-1 text-xs font-medium text-archive-prussian group-hover:underline">
                    <span>Open briefing</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Guided Study & Protocol Monograph */}
        <section
          aria-label="Study paths and protocol walkthrough"
          className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-archive-ink pt-8 gap-8 lg:gap-12">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-medium text-archive-ink">
                  Guided Learning Paths
                </h2>
                <Link
                  href="/learn"
                  className="text-xs font-medium text-archive-prussian hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  All {LEARNING_PATHS.length} paths →
                </Link>
              </div>
              <div className="divide-y divide-archive-rule border-t border-b border-archive-rule">
                {LEARNING_PATHS.map((path) => (
                  <Link
                    key={path.slug}
                    href={`/learn/${path.slug}`}
                    className="group flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-3.5 hover:bg-archive-surface/60 px-2 -mx-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian"
                  >
                    <span className="font-medium text-sm text-archive-ink group-hover:text-archive-prussian">
                      {path.title}
                    </span>
                    <span className="font-mono text-xs text-archive-muted tabular-nums shrink-0">
                      {path.steps.length} steps · ~{path.estimatedMinutes} min
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 border border-archive-rule bg-archive-raised p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-medium text-archive-ink">
                    Protocol Wing &amp; Forensic Labs
                  </h2>
                  <p className="text-sm text-archive-secondary leading-relaxed">
                    Trace real-world protocol lifecycles or step to the cryptanalysis bench to break
                    reused nonces and monoalphabetic ciphers directly in your browser.
                  </p>
                </div>

                <div className="divide-y divide-archive-rule border-t border-b border-archive-rule text-sm">
                  <Link
                    href="/protocols/tls-1-3"
                    className="group flex items-center justify-between py-2.5 text-archive-ink hover:text-archive-prussian transition-colors"
                  >
                    <span className="font-medium">TLS 1.3 Protocol Walkthrough</span>
                    <ArrowRight className="w-3.5 h-3.5 text-archive-prussian" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/protocols/signal"
                    className="group flex items-center justify-between py-2.5 text-archive-ink hover:text-archive-prussian transition-colors"
                  >
                    <span className="font-medium">Signal Protocol (X3DH &amp; Double Ratchet)</span>
                    <ArrowRight className="w-3.5 h-3.5 text-archive-prussian" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/labs"
                    className="group flex items-center justify-between py-2.5 text-archive-ink hover:text-archive-prussian transition-colors"
                  >
                    <span className="font-medium">Forensic Cryptanalysis Bench</span>
                    <ArrowRight className="w-3.5 h-3.5 text-archive-prussian" aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <div>
                <Link
                  href="/protocols"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-archive-prussian hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  <span>Browse the Protocol Wing</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
