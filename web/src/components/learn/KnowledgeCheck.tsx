'use client';

import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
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
      className="rounded-2xl border border-amber-500/20 bg-[#11141d] p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id={`check-heading-${stepSlug}`}
          className="font-display text-xl font-semibold text-stone-100 flex items-center gap-2"
        >
          <HelpCircle className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <span>Formative Knowledge Check</span>
        </h2>
        {isAlreadyCompleted && (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-mono text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Step Completed</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset className="space-y-3">
          <legend className="text-sm sm:text-base font-medium text-stone-100 leading-relaxed mb-2">
            {check.question}
          </legend>

          <div className="space-y-2.5">
            {check.options.map((option, index) => {
              const inputId = `${radioGroupName}-opt-${index}`;
              const isSelected = selectedIndex === index;
              const isSubmittedChoice = submittedIndex === index;

              let borderClass = 'border-stone-800 bg-[#0b0e15] hover:border-amber-500/40';
              if (isSubmittedChoice && isCorrect) {
                borderClass = 'border-emerald-500/50 bg-emerald-950/25';
              } else if (isSubmittedChoice && !isCorrect) {
                borderClass = 'border-red-500/50 bg-red-950/25';
              } else if (isSelected) {
                borderClass = 'border-amber-400/60 bg-amber-500/10';
              }

              return (
                <label
                  key={inputId}
                  htmlFor={inputId}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs sm:text-sm text-stone-200 cursor-pointer transition-colors ${borderClass}`}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name={radioGroupName}
                    value={index}
                    checked={isSelected}
                    disabled={isSubmitted}
                    onChange={() => setSelectedIndex(index)}
                    className="mt-1 h-4 w-4 accent-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
              className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-[#0b0e15] px-4 py-2 text-xs font-semibold text-stone-200 hover:border-amber-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
            className={`flex items-start gap-3 rounded-xl border p-4 text-xs sm:text-sm leading-relaxed ${
              isCorrect
                ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-100'
                : 'border-red-500/40 bg-red-950/25 text-red-100'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <p>{feedbackText}</p>
          </div>
        )}
      </div>
    </section>
  );
}
