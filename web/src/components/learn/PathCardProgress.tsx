'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLearningProgress } from './useLearningProgress';

interface PathCardProgressProps {
  pathSlug: string;
  pathTitle: string;
  stepSlugs: string[];
}

export function PathCardProgress({ pathSlug, pathTitle, stepSlugs }: PathCardProgressProps) {
  const store = useLearningProgress();
  const pathState = store.paths[pathSlug];
  const validSlugs = new Set(stepSlugs);
  const completedSet = new Set(
    (pathState?.completedStepSlugs ?? []).filter((s) => validSlugs.has(s))
  );
  const completedCount = completedSet.size;
  const totalCount = stepSlugs.length;
  const isComplete = totalCount > 0 && completedCount === totalCount;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const lastVisited = pathState?.lastVisitedStepSlug;
  const resumeSlug =
    lastVisited && validSlugs.has(lastVisited) && !completedSet.has(lastVisited)
      ? lastVisited
      : stepSlugs.find((slug) => !completedSet.has(slug)) ?? stepSlugs[0];

  const ctaHref =
    completedCount > 0 || pathState?.lastVisitedStepSlug
      ? `/learn/${pathSlug}/${resumeSlug}`
      : `/learn/${pathSlug}`;
  const ctaLabel = isComplete
    ? 'Review Path'
    : completedCount > 0 || pathState?.lastVisitedStepSlug
      ? 'Resume Path'
      : 'Start Path';

  return (
    <div className="space-y-3 pt-4 border-t border-archive-rule-subtle">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-archive-muted tabular-nums">
          <span>
            {completedCount} of {totalCount} steps complete
          </span>
          {isComplete && (
            <span className="inline-flex items-center gap-1 text-archive-verdigris font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Completed</span>
            </span>
          )}
        </div>
        <div
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={totalCount}
          aria-label={`Progress for ${pathTitle}`}
          aria-valuetext={`${completedCount} of ${totalCount} steps complete`}
          className="h-1.5 w-full bg-archive-surface overflow-hidden"
        >
          <div
            className="h-full bg-archive-prussian transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <Link
        href={ctaHref}
        className="w-full inline-flex items-center justify-center gap-2 bg-archive-prussian px-4 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-raised"
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
