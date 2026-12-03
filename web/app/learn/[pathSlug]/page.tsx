import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { LEARNING_PATHS, getLearningPathBySlug } from '@/src/data/learningPaths';
import { getExhibitById } from '@/src/data/exhibitCatalog';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';

interface LearningPathPageProps {
  params: Promise<{ pathSlug: string }>;
}

export async function generateStaticParams() {
  return LEARNING_PATHS.map((path) => ({
    pathSlug: path.slug,
  }));
}

export async function generateMetadata({ params }: LearningPathPageProps): Promise<Metadata> {
  const { pathSlug } = await params;
  const path = getLearningPathBySlug(pathSlug);

  if (!path) {
    return {
      title: 'Learning Path Not Found',
      description: 'The requested guided learning path was not found.',
      robots: { index: false, follow: true },
    };
  }

  return {
    title: path.title,
    description: path.description,
    alternates: {
      canonical: `/learn/${path.slug}`,
    },
  };
}

export default async function LearningPathDetailPage({ params }: LearningPathPageProps) {
  const { pathSlug } = await params;
  const path = getLearningPathBySlug(pathSlug);

  if (!path) {
    notFound();
  }

  const nextPath = path.recommendedNextPathSlug
    ? getLearningPathBySlug(path.recommendedNextPathSlug)
    : undefined;
  const firstStep = path.steps[0];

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
                className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Guided Learning Paths</span>
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-stone-200">
              {path.title}
            </li>
          </ol>
        </nav>

        <header className="rounded-2xl border border-amber-500/20 bg-gradient-to-b from-[#131722] to-[#0e111a] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-amber-300 capitalize">
              {path.difficulty}
            </span>
            <span className="inline-flex items-center gap-1.5 text-stone-300">
              <Clock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>~{path.estimatedMinutes} min</span>
            </span>
            <span className="text-stone-400">{path.steps.length} steps</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-wide text-stone-100">
              {path.title}
            </h1>
            <p className="text-sm sm:text-base text-amber-200/85">{path.subtitle}</p>
          </div>

          <p className="text-sm sm:text-base text-stone-300 leading-relaxed">{path.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl border border-stone-800 bg-[#0b0e15] p-4 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Prerequisites</span>
              </h2>
              <ul className="space-y-1 text-xs text-stone-300 list-disc list-inside">
                {path.prerequisites.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-stone-800 bg-[#0b0e15] p-4 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Learning Outcomes</span>
              </h2>
              <ul className="space-y-1 text-xs text-stone-300">
                {path.learningOutcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-2">
                    <span className="text-amber-400" aria-hidden="true">
                      •
                    </span>
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {firstStep && (
            <div className="pt-1">
              <Link
                href={`/learn/${path.slug}/${firstStep.slug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <span>Begin Step 1: {firstStep.title}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </header>

        <section aria-labelledby="steps-heading" className="space-y-4">
          <h2 id="steps-heading" className="font-display text-2xl font-semibold text-stone-100">
            Curriculum Steps
          </h2>
          <ol className="space-y-3">
            {path.steps.map((step, index) => {
              const exhibit = getExhibitById(step.exhibitId);
              return (
                <li key={step.slug}>
                  <Link
                    href={`/learn/${path.slug}/${step.slug}`}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-[#11141d] p-5 hover:border-amber-500/45 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                        <span className="text-amber-400">
                          Step {index + 1} of {path.steps.length}
                        </span>
                        {exhibit && (
                          <span className="text-stone-400">• Exhibit: {exhibit.name}</span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-300">{step.learningObjective}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 shrink-0">
                      <span>Open lesson</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <section
          id="completion-summary"
          aria-labelledby="next-path-heading"
          className="rounded-2xl border border-amber-500/20 bg-[#11141d] p-6 space-y-3"
        >
          <h2 id="next-path-heading" className="font-display text-xl font-semibold text-stone-100">
            {nextPath ? 'Recommended Next Path' : 'Path Completion'}
          </h2>
          {nextPath ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-amber-300">{nextPath.title}</p>
                <p className="text-xs text-stone-300">{nextPath.subtitle}</p>
              </div>
              <Link
                href={`/learn/${nextPath.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-[#0b0e15] px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 shrink-0"
              >
                <span>Continue to Next Path</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-stone-300">
                You have reached the capstone path. Explore all 25 exhibits in the 2D Catalogue or
                experiment interactively in the 3D Museum.
              </p>
              <Link
                href="/exhibits"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-[#0b0e15] px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 shrink-0"
              >
                <span>Browse Exhibit Catalogue</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
