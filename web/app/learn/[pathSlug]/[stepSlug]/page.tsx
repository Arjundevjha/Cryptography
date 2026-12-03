import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  Compass,
  Lightbulb,
  Target,
} from 'lucide-react';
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
    <div className="min-h-screen flex flex-col bg-[#090b10] text-stone-100">
      <SiteHeader activeRoute="learn" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 space-y-8 focus:outline-none"
      >
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-stone-400">
            <li>
              <Link
                href="/learn"
                className="hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              >
                Learn
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/learn/${path.slug}`}
                className="hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              >
                {path.title}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-stone-200">
              Step {stepIndex + 1}
            </li>
          </ol>
        </nav>

        <article className="space-y-8">
          <header className="rounded-2xl border border-amber-500/20 bg-gradient-to-b from-[#131722] to-[#0e111a] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-amber-300">
                Step {stepIndex + 1} of {path.steps.length}
              </span>
              <span className="text-stone-400 capitalize">{path.difficulty}</span>
              {exhibit && <span className="text-stone-400">• {exhibit.name}</span>}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-semibold tracking-wide text-stone-100">
              {step.title}
            </h1>

            <div className="rounded-xl border border-amber-500/20 bg-[#0b0e15] p-4 flex items-start gap-3">
              <Target className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Learning Objective
                </p>
                <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                  {step.learningObjective}
                </p>
              </div>
            </div>
          </header>

          <section aria-labelledby="explanation-heading" className="space-y-3">
            <h2
              id="explanation-heading"
              className="font-display text-xl font-semibold text-stone-100 flex items-center gap-2"
            >
              <BookOpen className="w-5 h-5 text-amber-400" aria-hidden="true" />
              <span>Guided Explanation</span>
            </h2>
            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
              {step.guidedExplanation}
            </p>
          </section>

          <section
            aria-labelledby="worked-example-heading"
            className="rounded-2xl border border-stone-800 bg-[#11141d] p-6 space-y-4"
          >
            <h2
              id="worked-example-heading"
              className="font-display text-xl font-semibold text-stone-100 flex items-center gap-2"
            >
              <Lightbulb className="w-5 h-5 text-amber-400" aria-hidden="true" />
              <span>Worked Example: {step.workedExample.title}</span>
            </h2>

            <div className="rounded-xl border border-stone-800 bg-[#090b10] p-3.5 text-xs sm:text-sm font-mono text-amber-200 overflow-x-auto">
              <span className="text-stone-400">Input: </span>
              {step.workedExample.input}
            </div>

            <ol className="space-y-2 text-xs sm:text-sm text-stone-300 list-decimal list-inside">
              {step.workedExample.walkthrough.map((line) => (
                <li key={line} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ol>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3.5 text-xs sm:text-sm font-mono text-emerald-200 overflow-x-auto">
              <span className="text-emerald-400 font-semibold">Result: </span>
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
              className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h2 id="exhibit-links-heading" className="text-sm font-semibold text-stone-100">
                  Companion Exhibit: {exhibit.name}
                </h2>
                <p className="text-xs text-stone-400">
                  Inspect primary references or test live cipher parameters in the lab.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/exhibits/${exhibit.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-[#0b0e15] px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Read Exhibit Page</span>
                </Link>
                <Link
                  href={threeDHref}
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <Box className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open 3D Lab</span>
                </Link>
              </div>
            </section>
          )}

          <aside
            aria-label="Looking ahead"
            className="rounded-xl border border-stone-800/80 bg-[#0c0f17] p-4 text-xs sm:text-sm text-stone-300 leading-relaxed"
          >
            <strong className="font-semibold text-amber-300">Next concept: </strong>
            {step.nextConceptNote}
          </aside>

          <nav
            aria-label="Lesson step navigation"
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-stone-800"
          >
            {prevStep ? (
              <Link
                href={`/learn/${path.slug}/${prevStep.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-700 bg-[#11141d] px-4 py-2.5 text-xs font-semibold text-stone-200 hover:border-amber-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous: {prevStep.title}</span>
              </Link>
            ) : (
              <Link
                href={`/learn/${path.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-700 bg-[#11141d] px-4 py-2.5 text-xs font-semibold text-stone-200 hover:border-amber-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Path Overview</span>
              </Link>
            )}

            {nextStep ? (
              <Link
                href={`/learn/${path.slug}/${nextStep.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <span>Next: {nextStep.title}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href={`/learn/${path.slug}#completion-summary`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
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
