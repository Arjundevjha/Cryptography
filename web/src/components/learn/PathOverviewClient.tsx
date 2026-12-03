'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Lock, RotateCcw } from 'lucide-react';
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
    <div className="space-y-8">
      {/* Local Progress & Privacy Controls */}
      <section
        aria-label="Learning progress"
        className="rounded-2xl border border-amber-500/20 bg-[#11141d] p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-mono text-amber-300">
              Progress: {completedCount} of {totalCount} steps complete
            </p>
            <p className="text-xs text-stone-400 inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>Stored locally in this browser only — no accounts or tracking.</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {resumeSlug && (
              <Link
                href={`/learn/${pathSlug}/${resumeSlug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-[#0b0e15] px-3.5 py-2 text-xs font-semibold text-stone-300 hover:border-amber-400/50 hover:text-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="inline-flex items-center rounded-xl border border-stone-700 bg-[#0b0e15] px-3 py-2 text-xs font-semibold text-stone-300 hover:text-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Curriculum Steps with Status Badges */}
      <section aria-labelledby="steps-heading" className="space-y-4">
        <h2 id="steps-heading" className="font-display text-2xl font-semibold text-stone-100">
          Curriculum Steps
        </h2>
        <ol className="space-y-3">
          {steps.map((step, index) => {
            const stepDone = completedSet.has(step.slug);
            const isLastVisited = !stepDone && pathState?.lastVisitedStepSlug === step.slug;

            return (
              <li key={step.slug}>
                <Link
                  href={`/learn/${pathSlug}/${step.slug}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-[#11141d] p-5 hover:border-amber-500/45 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="text-amber-400">
                        Step {index + 1} of {steps.length}
                      </span>
                      {step.exhibitName && (
                        <span className="text-stone-400">• Exhibit: {step.exhibitName}</span>
                      )}
                      {stepDone ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-emerald-300">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          <span>Completed</span>
                        </span>
                      ) : isLastVisited ? (
                        <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-amber-300">
                          Current
                        </span>
                      ) : (
                        <span className="rounded-md bg-stone-900 border border-stone-800 px-2 py-0.5 text-stone-400">
                          Up next
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-300">{step.learningObjective}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 shrink-0">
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
        className={`rounded-2xl border p-6 space-y-3 ${
          isComplete
            ? 'border-emerald-500/40 bg-emerald-950/20'
            : 'border-amber-500/20 bg-[#11141d]'
        }`}
      >
        {isComplete && (
          <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Path Complete — {pathTitle}</span>
          </p>
        )}
        <h2 id="next-path-heading" className="font-display text-xl font-semibold text-stone-100">
          {recommendedNextPath ? 'Recommended Next Path' : 'Path Completion'}
        </h2>
        {recommendedNextPath ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-300">{recommendedNextPath.title}</p>
              <p className="text-xs text-stone-300">{recommendedNextPath.subtitle}</p>
            </div>
            <Link
              href={`/learn/${recommendedNextPath.slug}`}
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
    </div>
  );
}
