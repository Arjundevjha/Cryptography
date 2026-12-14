'use client';

import { useEffect } from 'react';
import type { KnowledgeCheckItem } from '@/src/data/learningPaths';
import { markStepCompleted, recordStepVisit } from '@/src/lib/learningProgress';
import { KnowledgeCheck } from './KnowledgeCheck';
import { useLearningProgress } from './useLearningProgress';

interface StepInteractiveClientProps {
  pathSlug: string;
  stepSlug: string;
  allStepSlugs: string[];
  knowledgeCheck: KnowledgeCheckItem;
}

export function StepInteractiveClient({
  pathSlug,
  stepSlug,
  allStepSlugs,
  knowledgeCheck,
}: StepInteractiveClientProps) {
  const store = useLearningProgress();
  const isCompleted = Boolean(
    store.paths[pathSlug]?.completedStepSlugs.includes(stepSlug)
  );

  useEffect(() => {
    recordStepVisit(pathSlug, stepSlug);
  }, [pathSlug, stepSlug]);

  const handleComplete = () => {
    markStepCompleted(pathSlug, stepSlug, allStepSlugs);
  };

  return (
    <div className="space-y-2.5">
      <KnowledgeCheck
        check={knowledgeCheck}
        stepSlug={stepSlug}
        isAlreadyCompleted={isCompleted}
        onComplete={handleComplete}
      />
      <p className="text-[11px] text-archive-muted">
        Your lesson progress is saved locally in this browser only.
      </p>
    </div>
  );
}
