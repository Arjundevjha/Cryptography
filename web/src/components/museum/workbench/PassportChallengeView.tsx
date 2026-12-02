'use client';

import React, { useState, useEffect } from 'react';
import { CipherExhibit, ExhibitChallenge } from '../museumData';
import { getExhibitBySlug } from '@/src/data/exhibitCatalog';
import { Award, CheckCircle2, HelpCircle, Send, AlertCircle } from 'lucide-react';
import { playVaultChime } from '../audio/museumAudio';

export const PASSPORT_STORAGE_KEY = 'cryptography-museum-passport-v1';
export const PASSPORT_UPDATED_EVENT = 'museum-passport-updated';

function loadPassportStamps(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PASSPORT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function savePassportStamp(exhibitId: string): string[] {
  const current = loadPassportStamps();
  if (!current.includes(exhibitId)) {
    const updated = [...current, exhibitId];
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(PASSPORT_UPDATED_EVENT));
      } catch {
        // Ignore storage quota errors
      }
    }
    return updated;
  }
  return current;
}

interface PassportChallengeViewProps {
  exhibit: CipherExhibit;
}

export function PassportChallengeView({ exhibit }: PassportChallengeViewProps) {
  const challenge: ExhibitChallenge =
    exhibit.challenge ||
    getExhibitBySlug(exhibit.id)?.challenge || {
      prompt: `Verify your mastery of ${exhibit.name} by entering its core cipher name.`,
      ciphertext: exhibit.subtitle,
      hint: `Check the exhibit title: ${exhibit.name}`,
      answer: exhibit.name.toUpperCase(),
    };

  const [answerInput, setAnswerInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [stamps, setStamps] = useState<string[]>([]);

  useEffect(() => {
    setStamps(loadPassportStamps());
    setAnswerInput('');
    setShowHint(false);
    setStatus('idle');
  }, [exhibit.id]);

  const isUnlocked = stamps.includes(exhibit.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedUser = answerInput.trim().toUpperCase();
    const normalizedTarget = challenge.answer.trim().toUpperCase();
    if (!normalizedUser) return;

    if (normalizedUser === normalizedTarget) {
      const updated = savePassportStamp(exhibit.id);
      setStamps(updated);
      setStatus('success');
      playVaultChime();
    } else {
      setStatus('error');
    }
  };

  return (
    <div className="space-y-3" data-testid={`passport-challenge-${exhibit.id}`}>
      <div className="flex items-center justify-between p-3 rounded-xl bg-[#221f1c] border border-stone-800">
        <div className="flex items-center gap-2">
          <Award className={`w-4 h-4 ${isUnlocked ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className="text-xs font-display font-semibold text-stone-100">
            Museum Passport Stamp
          </span>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
            isUnlocked
              ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-300'
              : 'bg-stone-900 border border-stone-700 text-stone-400'
          }`}
        >
          {isUnlocked ? 'STAMP UNLOCKED' : `${stamps.length} COLLECTED`}
        </span>
      </div>

      <div className="p-3.5 rounded-xl bg-[#111520] border border-amber-500/25 space-y-2.5">
        <p className="text-xs text-stone-200 font-sans leading-relaxed">{challenge.prompt}</p>
        <div className="p-2.5 rounded-lg bg-[#090b10] border border-stone-800 font-mono text-xs text-amber-300 break-all select-all">
          {challenge.ciphertext}
        </div>

        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="flex items-center gap-1 text-[11px] font-sans text-amber-300 hover:text-amber-200 underline focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded"
        >
          <HelpCircle className="w-3 h-3" />
          {showHint ? 'Hide Curatorial Hint' : 'Show Curatorial Hint'}
        </button>

        {showHint && (
          <p className="p-2.5 rounded-lg bg-[#090b10] border border-stone-800 text-[11px] text-stone-300 font-sans">
            {challenge.hint}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-2">
        <label htmlFor={`challenge-answer-${exhibit.id}`} className="block text-xs font-sans font-semibold text-stone-200">
          Your Solution
        </label>
        <div className="flex gap-2">
          <input
            id={`challenge-answer-${exhibit.id}`}
            type="text"
            data-testid={`challenge-input-${exhibit.id}`}
            value={answerInput}
            onChange={(e) => {
              setAnswerInput(e.target.value);
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder="Enter decoded answer..."
            className="flex-1 px-3 py-1.5 rounded-lg bg-[#090b10] border border-stone-800 text-xs font-mono text-stone-100 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
          />
          <button
            type="submit"
            data-testid={`challenge-submit-${exhibit.id}`}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-sans font-bold text-xs flex items-center gap-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
          >
            <Send className="w-3 h-3" /> Verify
          </button>
        </div>
      </form>

      {(status === 'success' || isUnlocked) && (
        <div
          role="status"
          aria-live="polite"
          className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs font-sans flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Challenge solved! Passport stamp recorded for {exhibit.name}.</span>
        </div>
      )}

      {status === 'error' && (
        <div
          role="alert"
          aria-live="assertive"
          className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs font-sans flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>Not quite right — use the Workbench or Hint to verify your answer.</span>
        </div>
      )}
    </div>
  );
}
