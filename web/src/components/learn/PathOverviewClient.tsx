'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { resetPathProgress } from '@/src/lib/learningProgress';
import { useLearningProgress } from './useLearningProgress';

interface StepSummary {
  slug: string;
  title: string;
  learningObjective: string;
  exhibitName?: string;
}

interface PathOverviewClientProps {
  pathSlug: string;
  pathTitle: string;
  steps: StepSummary[];
  recommendedNextPath?: {
    slug: string;
    title: string;
    subtitle: string;
  };
}

export function PathOverviewClient({
  pathSlug,
  pathTitle,
  steps,
  recommendedNextPath,
}: PathOverviewClientProps) {
  const store = useLearningProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const pathState = store.paths[pathSlug];
  const validSlugs = new Set(steps.map((s) => s.slug));
  const completedSet = new Set(
    (pathState?.completedStepSlugs ?? []).filter((s) => validSlugs.has(s))
  );
  const completedCount = completedSet.size;
  const totalCount = steps.length;
  const isComplete = totalCount > 0 && completedCount === totalCount;

  const lastVisited = pathState?.lastVisitedStepSlug;
  const resumeSlug =
    lastVisited && validSlugs.has(lastVisited) && !completedSet.has(lastVisited)
      ? lastVisited
      : steps.find((s) => !completedSet.has(s.slug))?.slug ?? steps[0]?.slug;

  const hasAnyProgress = completedCount > 0 || Boolean(pathState?.lastVisitedStepSlug);

  const handleConfirmReset = () => {
    resetPathProgress(pathSlug);
    setConfirmReset(false);
  };

  return (
    <div className="space-y-10">
      {/* Local Progress & Privacy Controls */}
      <section
        aria-label="Learning progress"
        className="border border-archive-rule bg-archive-raised p-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-archive-ink font-medium tabular-nums">
              Progress: {completedCount} of {totalCount} steps complete
            </p>
            <p className="text-xs text-archive-muted">
              Stored locally in this browser only — no accounts or tracking.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {resumeSlug && (
              <Link
                href={`/learn/${pathSlug}/${resumeSlug}`}
                className="inline-flex items-center gap-2 bg-archive-prussian px-4 py-2 text-xs font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <span>
                  {isComplete ? 'Review Path' : hasAnyProgress ? 'Resume Lesson' : 'Begin Step 1'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}

            {hasAnyProgress && !confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-3.5 py-2 text-xs font-medium text-archive-secondary hover:border-archive-ink hover:text-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset progress</span>
              </button>
            )}

            {confirmReset && (
              <div className="flex items-center gap-2" role="group" aria-label="Confirm reset">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="inline-flex items-center gap-1.5 bg-archive-vermilion px-3.5 py-2 text-xs font-medium text-archive-raised hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-vermilion"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="inline-flex items-center border border-archive-rule bg-archive-paper px-3 py-2 text-xs font-medium text-archive-secondary hover:text-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Curriculum Steps — Ruled Syllabus */}
      <section aria-labelledby="steps-heading" className="space-y-4">
        <h2
          id="steps-heading"
          className="font-display text-2xl font-medium text-archive-ink border-b border-archive-ink pb-2.5"
        >
          Curriculum Steps
        </h2>
        <ol className="divide-y divide-archive-rule border-b border-archive-rule">
          {steps.map((step, index) => {
            const stepDone = completedSet.has(step.slug);
            const isLastVisited = !stepDone && pathState?.lastVisitedStepSlug === step.slug;

            return (
              <li key={step.slug}>
                <Link
                  href={`/learn/${pathSlug}/${step.slug}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 px-2 -mx-2 hover:bg-archive-surface/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                      <span className="text-archive-prussian font-medium">
                        Step {index + 1} of {steps.length}
                      </span>
                      {step.exhibitName && (
                        <span className="text-archive-muted font-sans">
                          · Exhibit: {step.exhibitName}
                        </span>
                      )}
                      {stepDone ? (
                        <span className="inline-flex items-center gap-1 border border-archive-verdigris/30 bg-archive-verdigris-tint px-2 py-0.5 text-archive-verdigris font-sans font-medium">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          <span>Completed</span>
                        </span>
                      ) : isLastVisited ? (
                        <span className="border border-archive-prussian/30 bg-archive-prussian-tint px-2 py-0.5 text-archive-prussian font-sans font-medium">
                          Current
                        </span>
                      ) : (
                        <span className="border border-archive-rule bg-archive-paper px-2 py-0.5 text-archive-muted font-sans">
                          Up next
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-medium text-archive-ink group-hover:text-archive-prussian transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-sm text-archive-secondary max-w-[65ch]">
                      {step.learningObjective}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-prussian group-hover:underline shrink-0">
                    <span>{stepDone ? 'Review lesson' : 'Open lesson'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Completion Summary & Recommended Next Path */}
      <section
        id="completion-summary"
        aria-labelledby="next-path-heading"
        className={`border p-6 space-y-3 ${
          isComplete
            ? 'border-archive-verdigris/40 bg-archive-verdigris-tint'
            : 'border-archive-rule bg-archive-raised'
        }`}
      >
        {isComplete && (
          <p className="inline-flex items-center gap-2 text-xs font-medium text-archive-verdigris">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Path Complete — {pathTitle}</span>
          </p>
        )}
        <h2 id="next-path-heading" className="font-display text-xl font-medium text-archive-ink">
          {recommendedNextPath ? 'Recommended Next Path' : 'Path Completion'}
        </h2>
        {recommendedNextPath ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-archive-ink">{recommendedNextPath.title}</p>
              <p className="text-xs text-archive-secondary">{recommendedNextPath.subtitle}</p>
            </div>
            <Link
              href={`/learn/${recommendedNextPath.slug}`}
              className="inline-flex items-center justify-center gap-2 border border-archive-ink bg-archive-paper px-4 py-2.5 text-xs font-medium text-archive-ink hover:bg-archive-ink hover:text-archive-raised transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian shrink-0"
            >
              <span>Continue to Next Path</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-archive-secondary">
              You have reached the capstone path. Explore all 25 exhibits in the 2D Catalogue or
              experiment interactively in the 3D Museum.
            </p>
            <Link
              href="/exhibits"
              className="inline-flex items-center justify-center gap-2 border border-archive-ink bg-archive-paper px-4 py-2.5 text-xs font-medium text-archive-ink hover:bg-archive-ink hover:text-archive-raised transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian shrink-0"
            >
              <span>Browse Exhibit Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
