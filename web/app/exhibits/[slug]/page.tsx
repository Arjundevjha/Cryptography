import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import {
  EXHIBIT_CATALOG,
  getExhibitBySlug,
  getRelatedExhibits,
} from '@/src/data/exhibitCatalog';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { EnigmaCircuitVisualizer } from '@/src/components/exhibits/EnigmaCircuitVisualizer';
import { AesStateVisualizer } from '@/src/components/exhibits/AesStateVisualizer';

interface ExhibitDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return EXHIBIT_CATALOG.map((exhibit) => ({
    slug: exhibit.slug,
  }));
}

export async function generateMetadata({ params }: ExhibitDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const exhibit = getExhibitBySlug(slug);

  if (!exhibit) {
    return {
      title: 'Exhibit Not Found',
      description: 'The requested cryptographic exhibit was not found in the museum archive.',
      robots: { index: false, follow: true },
    };
  }

  return {
    title: exhibit.name,
    description: exhibit.summary,
    alternates: {
      canonical: `/exhibits/${exhibit.slug}`,
    },
  };
}

export default async function ExhibitDetailPage({ params }: ExhibitDetailPageProps) {
  const { slug } = await params;
  const exhibit = getExhibitBySlug(slug);

  if (!exhibit) {
    notFound();
  }

  const related = getRelatedExhibits(exhibit);
  const threeDHref = `/3d?exhibit=${encodeURIComponent(exhibit.slug)}`;
  const catalogIndex = EXHIBIT_CATALOG.findIndex((e) => e.id === exhibit.id) + 1;
  const accession = `EX-${String(catalogIndex).padStart(2, '0')}`;

  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="exhibits" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 focus:outline-none"
      >
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex items-center gap-2 text-xs text-archive-muted">
            <li>
              <Link
                href="/exhibits"
                className="inline-flex items-center gap-1.5 text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exhibit Catalogue</span>
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-archive-ink font-medium">
              {exhibit.name}
            </li>
          </ol>
        </nav>

        <article className="space-y-10">
          {/* Dossier Header */}
          <header className="border-b border-archive-ink pb-8 space-y-5">
            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink leading-tight">
                {exhibit.name}
              </h1>
              <p className="font-display italic text-base sm:text-lg text-archive-secondary">
                {exhibit.subtitle}
              </p>
            </div>

            <dl className="flex flex-wrap gap-x-6 gap-y-2 border-y border-archive-rule py-3 text-xs">
              <div>
                <dt className="inline text-archive-muted mr-1.5">Accession:</dt>
                <dd className="inline font-mono text-archive-ink tabular-nums">{accession}</dd>
              </div>
              <div>
                <dt className="inline text-archive-muted mr-1.5">Wing:</dt>
                <dd className="inline font-medium text-archive-prussian">{exhibit.category}</dd>
              </div>
              <div>
                <dt className="inline text-archive-muted mr-1.5">Level:</dt>
                <dd className="inline capitalize text-archive-ink">{exhibit.difficulty}</dd>
              </div>
              <div>
                <dt className="inline text-archive-muted mr-1.5">Era:</dt>
                <dd className="inline text-archive-ink">{exhibit.timeline}</dd>
              </div>
            </dl>

            <p className="text-base text-archive-secondary leading-relaxed max-w-[68ch]">
              {exhibit.summary}
            </p>

            {exhibit.formula && (
              <div className="border border-archive-rule bg-archive-raised px-4 py-3 font-mono text-xs sm:text-sm text-archive-prussian overflow-x-auto">
                {exhibit.formula}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={threeDHref}
                className="inline-flex items-center gap-2 bg-archive-prussian px-5 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-paper"
              >
                <span>Open in 3D Museum &amp; Lab</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/exhibits?category=${encodeURIComponent(exhibit.category)}`}
                className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-raised px-4 py-2.5 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <span>More in {exhibit.wing}</span>
              </Link>
            </div>
          </header>

          {/* Educational Disclaimer */}
          <div
            data-testid="exhibit-educational-disclaimer"
            className="border border-archive-rule bg-archive-surface px-4 py-3 text-xs text-archive-secondary leading-relaxed"
          >
            <strong className="font-semibold text-archive-vermilion">Educational Notice:</strong>{' '}
            {exhibit.disclaimer}
          </div>

          {/* Interactive Archival Plates */}
          {exhibit.slug === 'enigma' && <EnigmaCircuitVisualizer />}
          {exhibit.slug === 'aes' && <AesStateVisualizer />}

          {/* Modern Security Status */}
          <section
            aria-labelledby="security-status-heading"
            className="space-y-2.5 border-b border-archive-rule pb-8"
          >
            <h2
              id="security-status-heading"
              className="font-display text-2xl font-medium text-archive-ink"
            >
              Modern Security Status
            </h2>
            <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[68ch]">
              {exhibit.modernSecurityStatus}
            </p>
          </section>

          {/* Learning Objectives */}
          {exhibit.learningObjectives.length > 0 && (
            <section
              aria-labelledby="objectives-heading"
              className="space-y-3 border-b border-archive-rule pb-8"
            >
              <h2
                id="objectives-heading"
                className="font-display text-2xl font-medium text-archive-ink"
              >
                Learning Objectives
              </h2>
              <ul className="space-y-2 list-disc pl-5 text-sm sm:text-base text-archive-secondary max-w-[68ch]">
                {exhibit.learningObjectives.map((obj) => (
                  <li key={obj} className="leading-relaxed">
                    {obj}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Historical Context */}
          <section
            aria-labelledby="context-heading"
            className="space-y-3 border-b border-archive-rule pb-8"
          >
            <h2
              id="context-heading"
              className="font-display text-2xl font-medium text-archive-ink"
            >
              Historical &amp; Technical Context
            </h2>
            <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[68ch]">
              {exhibit.historicalContext}
            </p>
          </section>

          {/* How It Works */}
          {exhibit.explanation.length > 0 && (
            <section
              aria-labelledby="how-it-works-heading"
              className="space-y-5 border-b border-archive-rule pb-8"
            >
              <h2
                id="how-it-works-heading"
                className="font-display text-2xl font-medium text-archive-ink"
              >
                How It Works
              </h2>
              <div className="space-y-5 max-w-[68ch]">
                {exhibit.explanation.map((section) => (
                  <div key={section.heading} className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-archive-ink">{section.heading}</h3>
                    <p className="text-sm sm:text-base text-archive-secondary leading-relaxed">
                      {section.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Strengths & Limitations */}
          <section
            aria-labelledby="tradeoffs-heading"
            className="grid grid-cols-1 md:grid-cols-2 border border-archive-rule bg-archive-raised divide-y md:divide-y-0 md:divide-x divide-archive-rule"
          >
            <h2 id="tradeoffs-heading" className="sr-only">
              Strengths and Limitations
            </h2>
            <div className="p-6 space-y-3">
              <h3 className="font-display text-lg font-medium text-archive-verdigris">Strengths</h3>
              <ul className="space-y-2 text-sm text-archive-secondary list-disc pl-4">
                {exhibit.strengths.map((item) => (
                  <li key={item} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-6 space-y-3">
              <h3 className="font-display text-lg font-medium text-archive-vermilion">
                Limitations &amp; Vulnerabilities
              </h3>
              {exhibit.limitations.length > 0 && (
                <ul className="space-y-2 text-sm text-archive-secondary list-disc pl-4">
                  {exhibit.limitations.map((item) => (
                    <li key={item} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              {exhibit.vulnerabilities &&
                !exhibit.limitations.some(
                  (lim) => lim.toLowerCase() === exhibit.vulnerabilities.toLowerCase()
                ) && (
                  <p className="text-xs text-archive-muted leading-relaxed pt-3 border-t border-archive-rule-subtle">
                    <span className="font-semibold text-archive-ink">Cryptanalysis: </span>
                    {exhibit.vulnerabilities}
                  </p>
                )}
            </div>
          </section>

          {/* Primary References */}
          <section
            aria-labelledby="references-heading"
            className="space-y-3 border-b border-archive-rule pb-8"
          >
            <h2
              id="references-heading"
              className="font-display text-2xl font-medium text-archive-ink"
            >
              Primary References &amp; Further Reading
            </h2>
            {exhibit.references.length > 0 ? (
              <ul className="space-y-2.5">
                {exhibit.references.map((ref) => (
                  <li key={ref.url} className="text-sm">
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-archive-prussian hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                    >
                      <span>{ref.title}</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    {ref.publisher && (
                      <span className="text-xs text-archive-muted ml-2">({ref.publisher})</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-archive-muted italic">
                Primary references pending curation for this exhibit. Tracked in the archive
                sourcing queue.
              </p>
            )}
          </section>

          {/* Related Exhibits */}
          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="space-y-4">
              <h2
                id="related-heading"
                className="font-display text-2xl font-medium text-archive-ink"
              >
                Related Exhibits
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 border border-archive-rule bg-archive-raised divide-y sm:divide-y-0 sm:divide-x divide-archive-rule">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/exhibits/${rel.slug}`}
                    className="group p-4 hover:bg-archive-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="text-[11px] font-medium text-archive-muted">
                        {rel.category}
                      </span>
                      <h3 className="font-display text-base font-medium text-archive-ink group-hover:text-archive-prussian mt-0.5">
                        {rel.name}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-prussian group-hover:underline">
                      <span>View</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
