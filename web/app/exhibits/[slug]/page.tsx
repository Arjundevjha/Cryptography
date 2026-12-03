import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  ExternalLink,
  History,
  ShieldAlert,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {
  EXHIBIT_CATALOG,
  getExhibitBySlug,
  getRelatedExhibits,
} from '@/src/data/exhibitCatalog';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';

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

  return (
    <div className="min-h-screen flex flex-col bg-[#090b10] text-stone-100">
      <SiteHeader activeRoute="exhibits" />

      <main id="main-content" tabIndex={-1} className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 focus:outline-none">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-xs text-stone-400">
            <li>
              <Link
                href="/exhibits"
                className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exhibit Catalogue</span>
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-stone-200">
              {exhibit.name}
            </li>
          </ol>
        </nav>

        <article className="space-y-8">
          {/* Header & Primary Action */}
          <header className="rounded-2xl border border-amber-500/20 bg-gradient-to-b from-[#131722] to-[#0e111a] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-amber-300">
                {exhibit.category}
              </span>
              <span className="rounded-md bg-stone-900 border border-stone-800 px-2.5 py-0.5 text-stone-300 capitalize">
                {exhibit.difficulty}
              </span>
              <span className="text-stone-400">{exhibit.timeline}</span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-wide text-stone-100">
                {exhibit.name}
              </h1>
              <p className="text-sm sm:text-base text-amber-200/85">{exhibit.subtitle}</p>
            </div>

            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">{exhibit.summary}</p>

            {exhibit.formula && (
              <div className="rounded-xl border border-stone-800 bg-[#090b10] px-4 py-3 font-mono text-xs sm:text-sm text-amber-300 overflow-x-auto">
                {exhibit.formula}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={threeDHref}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Box className="w-4 h-4" aria-hidden="true" />
                <span>Open in 3D Museum &amp; Lab</span>
              </Link>
              <Link
                href={`/exhibits?category=${encodeURIComponent(exhibit.category)}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-[#11141d] px-4 py-2.5 text-xs font-semibold text-stone-200 hover:border-amber-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span>More in {exhibit.wing}</span>
              </Link>
            </div>
          </header>

          {/* Educational Disclaimer */}
          <div
            data-testid="exhibit-educational-disclaimer"
            className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-950/20 px-4 py-3 text-xs text-amber-200/90"
          >
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong className="font-semibold text-amber-300">Educational Notice:</strong>{' '}
              {exhibit.disclaimer}
            </p>
          </div>

          {/* Modern Security Status */}
          <section
            aria-labelledby="security-status-heading"
            className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 sm:p-6 space-y-2"
          >
            <div className="flex items-center gap-2 text-amber-300">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <h2 id="security-status-heading" className="font-display text-lg font-semibold text-stone-100">
                Modern Security Status
              </h2>
            </div>
            <p className="text-sm text-stone-300 leading-relaxed">{exhibit.modernSecurityStatus}</p>
          </section>

          {/* Learning Objectives */}
          {exhibit.learningObjectives.length > 0 && (
            <section
              aria-labelledby="objectives-heading"
              className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 sm:p-6 space-y-3"
            >
              <div className="flex items-center gap-2 text-amber-300">
                <Target className="w-4 h-4" aria-hidden="true" />
                <h2 id="objectives-heading" className="font-display text-lg font-semibold text-stone-100">
                  Learning Objectives
                </h2>
              </div>
              <ul className="space-y-2">
                {exhibit.learningObjectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2.5 text-sm text-stone-300">
                    <CheckCircle2
                      className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Historical Context */}
          <section
            aria-labelledby="context-heading"
            className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 sm:p-6 space-y-3"
          >
            <div className="flex items-center gap-2 text-amber-300">
              <History className="w-4 h-4" aria-hidden="true" />
              <h2 id="context-heading" className="font-display text-lg font-semibold text-stone-100">
                Historical &amp; Technical Context
              </h2>
            </div>
            <p className="text-sm text-stone-300 leading-relaxed">{exhibit.historicalContext}</p>
          </section>

          {/* How It Works */}
          {exhibit.explanation.length > 0 && (
            <section
              aria-labelledby="how-it-works-heading"
              className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-amber-300">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <h2
                  id="how-it-works-heading"
                  className="font-display text-lg font-semibold text-stone-100"
                >
                  How It Works
                </h2>
              </div>
              <div className="space-y-4">
                {exhibit.explanation.map((section) => (
                  <div key={section.heading} className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-amber-200">{section.heading}</h3>
                    <p className="text-sm text-stone-300 leading-relaxed">{section.body}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Strengths & Limitations */}
          <section
            aria-labelledby="tradeoffs-heading"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <h2 id="tradeoffs-heading" className="sr-only">
              Strengths and Limitations
            </h2>
            <div className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 space-y-3">
              <h3 className="font-display text-base font-semibold text-emerald-300">Strengths</h3>
              <ul className="space-y-2 text-sm text-stone-300 list-disc pl-4">
                {exhibit.strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 space-y-3">
              <h3 className="font-display text-base font-semibold text-rose-300">
                Limitations &amp; Vulnerabilities
              </h3>
              {exhibit.limitations.length > 0 && (
                <ul className="space-y-2 text-sm text-stone-300 list-disc pl-4">
                  {exhibit.limitations.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {exhibit.vulnerabilities &&
                !exhibit.limitations.some(
                  (lim) => lim.toLowerCase() === exhibit.vulnerabilities.toLowerCase()
                ) && (
                  <p className="text-xs text-stone-400 leading-relaxed pt-1 border-t border-stone-800/80">
                    <span className="font-semibold text-stone-300">Cryptanalysis: </span>
                    {exhibit.vulnerabilities}
                  </p>
                )}
            </div>
          </section>

          {/* Primary References */}
          <section
            aria-labelledby="references-heading"
            className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 sm:p-6 space-y-3"
          >
            <h2 id="references-heading" className="font-display text-lg font-semibold text-stone-100">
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
                      className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                    >
                      <span>{ref.title}</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    {ref.publisher && (
                      <span className="text-xs text-stone-400 ml-2">({ref.publisher})</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-stone-400 italic">
                Primary references pending curation for this exhibit. Tracked in the archive
                sourcing queue.
              </p>
            )}
          </section>

          {/* Related Exhibits */}
          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="space-y-4">
              <h2 id="related-heading" className="font-display text-lg font-semibold text-stone-100">
                Related Exhibits
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/exhibits/${rel.slug}`}
                    className="rounded-xl border border-stone-800 bg-[#11141d] p-4 hover:border-amber-500/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <span className="text-[11px] font-mono text-amber-300">{rel.category}</span>
                      <h3 className="font-display text-sm font-semibold text-stone-100 mt-0.5">
                        {rel.name}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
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
