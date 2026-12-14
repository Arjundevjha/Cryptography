import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LEARNING_PATHS, getLearningStep } from '@/src/data/learningPaths';
import { getExhibitById } from '@/src/data/exhibitCatalog';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { StepInteractiveClient } from '@/src/components/learn/StepInteractiveClient';

interface LearningStepPageProps {
  params: Promise<{ pathSlug: string; stepSlug: string }>;
}

export async function generateStaticParams() {
  return LEARNING_PATHS.flatMap((path) =>
    path.steps.map((step) => ({
      pathSlug: path.slug,
      stepSlug: step.slug,
    }))
  );
}

export async function generateMetadata({ params }: LearningStepPageProps): Promise<Metadata> {
  const { pathSlug, stepSlug } = await params;
  const resolved = getLearningStep(pathSlug, stepSlug);

  if (!resolved) {
    return {
      title: 'Lesson Step Not Found',
      description: 'The requested learning path step was not found.',
      robots: { index: false, follow: true },
    };
  }

  return {
    title: `${resolved.step.title} — ${resolved.path.title}`,
    description: resolved.step.learningObjective,
    alternates: {
      canonical: `/learn/${resolved.path.slug}/${resolved.step.slug}`,
    },
  };
}

export default async function LearningStepPage({ params }: LearningStepPageProps) {
  const { pathSlug, stepSlug } = await params;
  const resolved = getLearningStep(pathSlug, stepSlug);

  if (!resolved) {
    notFound();
  }

  const { path, step, stepIndex, prevStep, nextStep } = resolved;
  const exhibit = getExhibitById(step.exhibitId);
  const threeDHref = exhibit ? `/3d?exhibit=${encodeURIComponent(exhibit.slug)}` : '/3d';

  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="learn" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 space-y-8 focus:outline-none"
      >
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-archive-muted">
            <li>
              <Link
                href="/learn"
                className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                Learn
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/learn/${path.slug}`}
                className="text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                {path.title}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-archive-ink font-medium tabular-nums">
              Step {stepIndex + 1}
            </li>
          </ol>
        </nav>

        <article className="space-y-10">
          <header className="border-b border-archive-ink pb-8 space-y-5">
            <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink leading-tight">
              {step.title}
            </h1>

            <dl className="flex flex-wrap gap-x-6 gap-y-2 border-y border-archive-rule py-2.5 text-xs">
              <div>
                <dt className="sr-only">Progress</dt>
                <dd className="inline font-mono text-archive-ink tabular-nums">
                  Step {stepIndex + 1} of {path.steps.length}
                </dd>
              </div>
              <div>
                <dt className="inline text-archive-muted mr-1.5">Level:</dt>
                <dd className="inline capitalize text-archive-prussian font-medium">
                  {path.difficulty}
                </dd>
              </div>
              {exhibit && (
                <div>
                  <dt className="inline text-archive-muted mr-1.5">Exhibit:</dt>
                  <dd className="inline text-archive-ink">{exhibit.name}</dd>
                </div>
              )}
            </dl>

            <div className="border border-archive-rule bg-archive-raised p-4 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-archive-prussian">
                Learning Objective
              </p>
              <p className="text-sm text-archive-ink leading-relaxed">{step.learningObjective}</p>
            </div>
          </header>

          <section aria-labelledby="explanation-heading" className="space-y-3">
            <h2
              id="explanation-heading"
              className="font-display text-2xl font-medium text-archive-ink"
            >
              Guided Explanation
            </h2>
            <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[68ch]">
              {step.guidedExplanation}
            </p>
          </section>

          <section
            aria-labelledby="worked-example-heading"
            className="border border-archive-rule bg-archive-raised p-6 space-y-4"
          >
            <h2
              id="worked-example-heading"
              className="font-display text-2xl font-medium text-archive-ink"
            >
              Worked Example: {step.workedExample.title}
            </h2>

            <div className="border border-archive-rule bg-archive-paper p-3.5 text-xs sm:text-sm font-mono text-archive-ink overflow-x-auto">
              <span className="text-archive-muted">Input: </span>
              {step.workedExample.input}
            </div>

            <ol className="space-y-2 text-sm text-archive-secondary list-decimal pl-5 max-w-[68ch]">
              {step.workedExample.walkthrough.map((line) => (
                <li key={line} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ol>

            <div className="border border-archive-verdigris/40 bg-archive-verdigris-tint p-3.5 text-xs sm:text-sm font-mono text-archive-verdigris overflow-x-auto">
              <span className="font-semibold">Result: </span>
              {step.workedExample.output}
            </div>
          </section>

          <StepInteractiveClient
            pathSlug={path.slug}
            stepSlug={step.slug}
            allStepSlugs={path.steps.map((s) => s.slug)}
            knowledgeCheck={step.knowledgeCheck}
          />

          {exhibit && (
            <section
              aria-labelledby="exhibit-links-heading"
              className="border border-archive-rule bg-archive-raised p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h2 id="exhibit-links-heading" className="text-sm font-semibold text-archive-ink">
                  Companion Exhibit: {exhibit.name}
                </h2>
                <p className="text-xs text-archive-secondary">
                  Inspect primary references or test live cipher parameters in the lab.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/exhibits/${exhibit.slug}`}
                  className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-4 py-2 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  <span>Read Exhibit Page</span>
                </Link>
                <Link
                  href={threeDHref}
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 bg-archive-prussian px-4 py-2 text-xs font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  <span>Open 3D Lab</span>
                </Link>
              </div>
            </section>
          )}

          <aside
            aria-label="Looking ahead"
            className="border-y border-archive-rule py-4 text-sm text-archive-secondary leading-relaxed"
          >
            <strong className="font-semibold text-archive-ink">Next concept: </strong>
            {step.nextConceptNote}
          </aside>

          <nav
            aria-label="Lesson step navigation"
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2"
          >
            {prevStep ? (
              <Link
                href={`/learn/${path.slug}/${prevStep.slug}`}
                className="inline-flex items-center justify-center gap-2 border border-archive-rule bg-archive-raised px-4 py-2.5 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous: {prevStep.title}</span>
              </Link>
            ) : (
              <Link
                href={`/learn/${path.slug}`}
                className="inline-flex items-center justify-center gap-2 border border-archive-rule bg-archive-raised px-4 py-2.5 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Path Overview</span>
              </Link>
            )}

            {nextStep ? (
              <Link
                href={`/learn/${path.slug}/${nextStep.slug}`}
                className="inline-flex items-center justify-center gap-2 bg-archive-prussian px-5 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <span>Next: {nextStep.title}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href={`/learn/${path.slug}#completion-summary`}
                className="inline-flex items-center justify-center gap-2 bg-archive-prussian px-5 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <span>Finish Path &amp; View Summary</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </nav>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
