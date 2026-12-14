import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LEARNING_PATHS, getLearningPathBySlug } from '@/src/data/learningPaths';
import { getExhibitById } from '@/src/data/exhibitCatalog';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { PathOverviewClient } from '@/src/components/learn/PathOverviewClient';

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
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="learn" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 space-y-10 focus:outline-none"
      >
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-archive-muted">
            <li>
              <Link
                href="/learn"
                className="inline-flex items-center gap-1.5 text-archive-secondary hover:text-archive-prussian hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Guided Learning Paths</span>
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-archive-ink font-medium">
              {path.title}
            </li>
          </ol>
        </nav>

        <header className="border-b border-archive-ink pb-8 space-y-5">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink leading-tight">
              {path.title}
            </h1>
            <p className="font-display italic text-base sm:text-lg text-archive-secondary">
              {path.subtitle}
            </p>
          </div>

          <dl className="flex flex-wrap gap-x-6 gap-y-2 border-y border-archive-rule py-3 text-xs">
            <div>
              <dt className="inline text-archive-muted mr-1.5">Level:</dt>
              <dd className="inline font-medium text-archive-prussian capitalize">
                {path.difficulty}
              </dd>
            </div>
            <div>
              <dt className="inline text-archive-muted mr-1.5">Duration:</dt>
              <dd className="inline font-mono text-archive-ink tabular-nums">
                ~{path.estimatedMinutes} min
              </dd>
            </div>
            <div>
              <dt className="inline text-archive-muted mr-1.5">Length:</dt>
              <dd className="inline font-mono text-archive-ink tabular-nums">
                {path.steps.length} steps
              </dd>
            </div>
          </dl>

          <p className="text-base text-archive-secondary leading-relaxed max-w-[68ch]">
            {path.description}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 border border-archive-rule bg-archive-raised divide-y md:divide-y-0 md:divide-x divide-archive-rule">
            <div className="p-5 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-archive-muted">
                Prerequisites
              </h2>
              <ul className="space-y-1.5 text-xs sm:text-sm text-archive-secondary list-disc pl-4">
                {path.prerequisites.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-archive-muted">
                Learning Outcomes
              </h2>
              <ul className="space-y-1.5 text-xs sm:text-sm text-archive-secondary list-disc pl-4">
                {path.learningOutcomes.map((outcome) => (
                  <li key={outcome}>{outcome}</li>
                ))}
              </ul>
            </div>
          </div>

          {firstStep && (
            <div className="pt-1">
              <Link
                href={`/learn/${path.slug}/${firstStep.slug}`}
                className="inline-flex items-center gap-2 bg-archive-prussian px-5 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-paper"
              >
                <span>Begin Step 1: {firstStep.title}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </header>

        <PathOverviewClient
          pathSlug={path.slug}
          pathTitle={path.title}
          steps={path.steps.map((step) => ({
            slug: step.slug,
            title: step.title,
            learningObjective: step.learningObjective,
            exhibitName: getExhibitById(step.exhibitId)?.name,
          }))}
          recommendedNextPath={
            nextPath
              ? {
                  slug: nextPath.slug,
                  title: nextPath.title,
                  subtitle: nextPath.subtitle,
                }
              : undefined
          }
        />
      </main>

      <SiteFooter />
    </div>
  );
}
