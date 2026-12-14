'use client';

import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { KnowledgeCheckItem } from '@/src/data/learningPaths';

interface KnowledgeCheckProps {
  check: KnowledgeCheckItem;
  stepSlug: string;
  isAlreadyCompleted?: boolean;
  onComplete?: () => void;
}

export function KnowledgeCheck({
  check,
  stepSlug,
  isAlreadyCompleted = false,
  onComplete,
}: KnowledgeCheckProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [submittedIndex, setSubmittedIndex] = useState<number | null>(null);

  const isSubmitted = submittedIndex !== null;
  const isCorrect = submittedIndex === check.correctIndex;
  const feedbackText = submittedIndex !== null ? check.feedback[submittedIndex] : null;
  const radioGroupName = `knowledge-check-${stepSlug}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIndex === null) return;
    setSubmittedIndex(selectedIndex);
    if (selectedIndex === check.correctIndex) {
      onComplete?.();
    }
  };

  const handleReset = () => {
    setSelectedIndex(null);
    setSubmittedIndex(null);
  };

  return (
    <section
      aria-labelledby={`check-heading-${stepSlug}`}
      className="border border-archive-ink bg-archive-raised p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-archive-rule pb-3">
        <h2
          id={`check-heading-${stepSlug}`}
          className="font-display text-2xl font-medium text-archive-ink"
        >
          Formative Knowledge Check
        </h2>
        {isAlreadyCompleted && (
          <span className="inline-flex items-center gap-1 border border-archive-verdigris/30 bg-archive-verdigris-tint px-2.5 py-0.5 text-xs font-medium text-archive-verdigris">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Step Completed</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset className="space-y-3">
          <legend className="text-sm sm:text-base font-medium text-archive-ink leading-relaxed mb-2">
            {check.question}
          </legend>

          <div className="space-y-2">
            {check.options.map((option, index) => {
              const inputId = `${radioGroupName}-opt-${index}`;
              const isSelected = selectedIndex === index;
              const isSubmittedChoice = submittedIndex === index;

              let borderClass = 'border-archive-rule bg-archive-paper hover:border-archive-ink';
              if (isSubmittedChoice && isCorrect) {
                borderClass = 'border-archive-verdigris bg-archive-verdigris-tint';
              } else if (isSubmittedChoice && !isCorrect) {
                borderClass = 'border-archive-vermilion bg-archive-vermilion-tint';
              } else if (isSelected) {
                borderClass = 'border-archive-prussian bg-archive-prussian-tint';
              }

              return (
                <label
                  key={inputId}
                  htmlFor={inputId}
                  className={`flex items-start gap-3 border p-3.5 text-sm text-archive-ink cursor-pointer transition-colors ${borderClass}`}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name={radioGroupName}
                    value={index}
                    checked={isSelected}
                    disabled={isSubmitted}
                    onChange={() => setSelectedIndex(index)}
                    className="mt-1 h-4 w-4 accent-archive-prussian focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                  />
                  <span className="leading-relaxed">{option}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          {!isSubmitted ? (
            <button
              type="submit"
              disabled={selectedIndex === null}
              className="inline-flex items-center justify-center bg-archive-prussian px-5 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover disabled:opacity-45 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-4 py-2 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Try Again</span>
            </button>
          )}
        </div>
      </form>

      <div aria-live="polite" className="min-h-[1rem]">
        {feedbackText && (
          <div
            className={`flex items-start gap-3 border p-4 text-sm leading-relaxed ${
              isCorrect
                ? 'border-archive-verdigris/40 bg-archive-verdigris-tint text-archive-ink'
                : 'border-archive-vermilion/40 bg-archive-vermilion-tint text-archive-ink'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2
                className="w-4 h-4 text-archive-verdigris shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <XCircle
                className="w-4 h-4 text-archive-vermilion shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <p>{feedbackText}</p>
          </div>
        )}
      </div>
    </section>
  );
}
