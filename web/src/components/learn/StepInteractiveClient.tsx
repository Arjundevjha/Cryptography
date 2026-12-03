'use client';

import { useEffect } from 'react';
import { Lock } from 'lucide-react';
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
    <div className="space-y-3">
      <KnowledgeCheck
        check={knowledgeCheck}
        stepSlug={stepSlug}
        isAlreadyCompleted={isCompleted}
        onComplete={handleComplete}
      />
      <p className="text-[11px] text-stone-400 inline-flex items-center gap-1.5">
        <Lock className="w-3 h-3 text-amber-400 shrink-0" aria-hidden="true" />
        <span>Your lesson progress is saved locally in this browser only.</span>
      </p>
    </div>
  );
}
