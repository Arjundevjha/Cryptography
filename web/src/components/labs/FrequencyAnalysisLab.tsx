'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw, Sparkles, AlertTriangle } from 'lucide-react';
import {
  ALPHABET,
  SUBSTITUTION_DISPATCHES,
  applySubstitutionMapping,
  buildFrequencySeedMapping,
  computeLetterFrequencies,
  computeNgramFrequencies,
  detectMappingConflicts,
  evaluateSubstitutionProgress,
  getNextSubstitutionHint,
  type SubstitutionHint,
} from '@/src/lib/cryptanalysis';

type SortMode = 'frequency' | 'alphabetical';

export function FrequencyAnalysisLab() {
  const [dispatchId, setDispatchId] = useState<string>(SUBSTITUTION_DISPATCHES[0].id);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [selectedCipher, setSelectedCipher] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('frequency');
  const [activeHint, setActiveHint] = useState<SubstitutionHint | null>(null);
  const [draggedPlain, setDraggedPlain] = useState<string | null>(null);
  const [dragOverCipher, setDragOverCipher] = useState<string | null>(null);

  const dispatch = useMemo(
    () =>
      SUBSTITUTION_DISPATCHES.find((d) => d.id === dispatchId) ?? SUBSTITUTION_DISPATCHES[0],
    [dispatchId]
  );

  const frequencies = useMemo(
    () => computeLetterFrequencies(dispatch.ciphertext),
    [dispatch.ciphertext]
  );

  const chartData = useMemo(() => {
    if (sortMode === 'alphabetical') {
      return frequencies;
    }
    return [...frequencies].sort(
      (a, b) => b.observedPercent - a.observedPercent || b.englishPercent - a.englishPercent
    );
  }, [frequencies, sortMode]);

  const topDigrams = useMemo(
    () => computeNgramFrequencies(dispatch.ciphertext, 2, 6),
    [dispatch.ciphertext]
  );
  const topTrigrams = useMemo(
    () => computeNgramFrequencies(dispatch.ciphertext, 3, 5),
    [dispatch.ciphertext]
  );

  const decoded = useMemo(
    () => applySubstitutionMapping(dispatch.ciphertext, mapping),
    [dispatch.ciphertext, mapping]
  );

  const progress = useMemo(
    () =>
      evaluateSubstitutionProgress(dispatch.ciphertext, mapping, dispatch.decryptionKey),
    [dispatch.ciphertext, mapping, dispatch.decryptionKey]
  );

  const conflicts = useMemo(() => detectMappingConflicts(mapping), [mapping]);
  const conflictCipherSet = useMemo(() => {
    const set = new Set<string>();
    for (const cipherList of Object.values(conflicts)) {
      for (const c of cipherList) set.add(c);
    }
    return set;
  }, [conflicts]);

  const usedPlainLetters = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const [c, p] of Object.entries(mapping)) {
      if (!p) continue;
      const arr = map.get(p) ?? [];
      arr.push(c);
      map.set(p, arr);
    }
    return map;
  }, [mapping]);

  // Allow keyboard typing when a cipher tile is selected
  useEffect(() => {
    if (!selectedCipher) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (event.key === 'Escape') {
        setSelectedCipher(null);
        return;
      }
      if (event.key === 'Backspace' || event.key === 'Delete') {
        event.preventDefault();
        setMapping((prev) => {
          const next = { ...prev };
          delete next[selectedCipher];
          return next;
        });
        setActiveHint(null);
        return;
      }
      if (/^[a-zA-Z]$/.test(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const plain = event.key.toUpperCase();
        setMapping((prev) => ({ ...prev, [selectedCipher]: plain }));
        setActiveHint(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCipher]);

  const handleSwitchDispatch = (nextId: string) => {
    setDispatchId(nextId);
    setMapping({});
    setSelectedCipher(null);
    setActiveHint(null);
  };

  const assignLetter = (cipherLetter: string, plainLetter: string) => {
    setMapping((prev) => ({ ...prev, [cipherLetter]: plainLetter }));
    setActiveHint(null);
  };

  const clearLetter = (cipherLetter: string) => {
    setMapping((prev) => {
      const next = { ...prev };
      delete next[cipherLetter];
      return next;
    });
    setActiveHint(null);
  };

  const handleRequestHint = () => {
    const nextHint = getNextSubstitutionHint(
      dispatch.ciphertext,
      mapping,
      dispatch.decryptionKey
    );
    setActiveHint(nextHint);
    if (nextHint) {
      setSelectedCipher(nextHint.cipherLetter);
    }
  };

  const handleApplyHint = () => {
    if (!activeHint) return;
    assignLetter(activeHint.cipherLetter, activeHint.plainLetter);
    setSelectedCipher(activeHint.cipherLetter);
  };

  const handleSeedByFrequency = () => {
    setMapping(buildFrequencySeedMapping(dispatch.ciphertext));
    setActiveHint(null);
  };

  const handleReset = () => {
    setMapping({});
    setSelectedCipher(null);
    setActiveHint(null);
  };

  const maxBarPercent = Math.max(
    14,
    ...frequencies.map((f) => Math.max(f.observedPercent, f.englishPercent))
  );

  return (
    <div className="space-y-8" data-testid="frequency-analysis-lab">
      {/* Top workbench bar: case selector + progress + actions */}
      <div className="border border-archive-rule bg-archive-raised p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {SUBSTITUTION_DISPATCHES.map((item) => {
                const active = item.id === dispatch.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSwitchDispatch(item.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                      active
                        ? 'border-archive-ink bg-archive-ink text-archive-raised'
                        : 'border-archive-rule bg-archive-paper text-archive-secondary hover:border-archive-ink hover:text-archive-ink'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-archive-secondary leading-relaxed max-w-[70ch] pt-1">
              {dispatch.context}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRequestHint}
              data-testid="sub-hint-button"
              className="inline-flex items-center gap-1.5 border border-archive-prussian bg-archive-prussian-tint px-3 py-1.5 text-xs font-medium text-archive-prussian hover:bg-archive-prussian hover:text-archive-raised transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              Forensic Hint
            </button>
            <button
              type="button"
              onClick={handleSeedByFrequency}
              data-testid="sub-seed-button"
              className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-3 py-1.5 text-xs font-medium text-archive-ink hover:border-archive-ink hover:bg-archive-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Auto-Align Frequencies
            </button>
            <button
              type="button"
              onClick={handleReset}
              data-testid="sub-reset-button"
              className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-3 py-1.5 text-xs font-medium text-archive-secondary hover:border-archive-ink hover:text-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {/* Progress strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-archive-rule-subtle pt-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-mono tabular-nums">
            <span className="text-archive-ink">
              Mapped:{' '}
              <strong>
                {progress.mappedCount}/{progress.totalUnique}
              </strong>{' '}
              letters
            </span>
            <span className="text-archive-verdigris">
              Verified correct:{' '}
              <strong>
                {progress.correctCount}/{progress.totalUnique}
              </strong>{' '}
              ({progress.percentComplete}%)
            </span>
            <span className="inline-flex items-center gap-1.5 text-archive-secondary">
              <span className="inline-block h-2 w-2 bg-archive-verdigris" aria-hidden="true" />
              Mapped
              <span className="inline-block h-2 w-2 bg-archive-vermilion ml-2" aria-hidden="true" />
              Unmapped
            </span>
          </div>

          <div
            className="h-2 w-full sm:w-56 bg-archive-surface border border-archive-rule overflow-hidden"
            role="progressbar"
            aria-valuenow={progress.percentComplete}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Substitution recovery progress"
          >
            <div
              className="h-full bg-archive-verdigris transition-all duration-200"
              style={{ width: `${progress.percentComplete}%` }}
            />
          </div>
        </div>
      </div>

      {/* Solved banner */}
      {progress.isSolved && (
        <div
          data-testid="sub-solved-banner"
          role="status"
          className="border border-archive-verdigris bg-archive-verdigris-tint p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="h-5 w-5 text-archive-verdigris shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-archive-verdigris">
                Dispatch Deciphered — Substitution Key Recovered
              </p>
              <p className="text-xs text-archive-ink leading-relaxed">
                Every unique ciphertext symbol has been mapped accurately. Monoalphabetic
                substitution preserves letter frequency and word structure, allowing full recovery
                without brute-forcing 26! keys.
              </p>
            </div>
          </div>
          <Link
            href="/exhibits/substitution"
            className="inline-flex items-center gap-1.5 shrink-0 border border-archive-verdigris bg-archive-verdigris px-3 py-1.5 text-xs font-medium text-archive-raised hover:bg-archive-ink hover:border-archive-ink transition-colors"
          >
            Read Substitution Exhibit
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Active forensic hint */}
      {activeHint && !progress.isSolved && (
        <div
          data-testid="sub-hint-panel"
          className="border border-archive-prussian bg-archive-prussian-tint px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-xs text-archive-ink leading-relaxed">
            <strong className="font-semibold text-archive-prussian">Clue:</strong>{' '}
            {activeHint.reason}
          </p>
          <button
            type="button"
            onClick={handleApplyHint}
            data-testid="sub-apply-hint-button"
            className="shrink-0 border border-archive-prussian bg-archive-prussian px-3 py-1.5 text-xs font-mono font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors"
          >
            Apply {activeHint.cipherLetter} → {activeHint.plainLetter}
          </button>
        </div>
      )}

      {/* Conflict warning */}
      {Object.keys(conflicts).length > 0 && (
        <div
          role="alert"
          className="border border-archive-vermilion bg-archive-vermilion-tint px-4 py-3 flex items-start gap-2.5 text-xs text-archive-ink"
        >
          <AlertTriangle
            className="h-4 w-4 text-archive-vermilion shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <strong className="font-semibold text-archive-vermilion">Mapping Collision:</strong>{' '}
            {Object.entries(conflicts)
              .map(([plain, ciphers]) => `Plain "${plain}" is assigned to both ${ciphers.join(' & ')}`)
              .join('; ')}
            . Monoalphabetic keys are one-to-one.
          </div>
        </div>
      )}

      {/* Live Decoded Dispatch Sheet */}
      <section aria-labelledby="dispatch-preview-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3
            id="dispatch-preview-heading"
            className="font-display text-xl font-medium text-archive-ink"
          >
            Intercepted Dispatch &amp; Live Plaintext Preview
          </h3>
          <span className="text-xs text-archive-muted">
            Click any letter in the dispatch to select it, then pick or type its plaintext match.
          </span>
        </div>

        <div
          data-testid="sub-plaintext-preview"
          className="border border-archive-ink bg-archive-raised p-5 sm:p-6 font-mono text-base sm:text-lg leading-[2.1] tracking-wide break-words"
        >
          {decoded.tokens.map((token) => {
            if (!token.cipherLetter) {
              return (
                <span key={token.index} className="text-archive-secondary">
                  {token.displayChar}
                </span>
              );
            }

            const isSelected = selectedCipher === token.cipherLetter;
            const isConflict = conflictCipherSet.has(token.cipherLetter);
            const colorClass = token.mapped
              ? isConflict
                ? 'text-archive-vermilion bg-archive-vermilion-tint border-b-2 border-archive-vermilion'
                : 'text-archive-verdigris bg-archive-verdigris-tint border-b border-archive-verdigris/50 font-semibold'
              : 'text-archive-vermilion';

            return (
              <button
                key={token.index}
                type="button"
                onClick={() => setSelectedCipher(token.cipherLetter)}
                title={
                  token.mapped
                    ? `Cipher ${token.cipherLetter} → Plain ${token.displayChar}`
                    : `Unmapped cipher letter ${token.cipherLetter}`
                }
                data-cipher-letter={token.cipherLetter}
                data-mapped={token.mapped ? 'true' : 'false'}
                className={`inline-block px-[2px] mx-[0.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${colorClass} ${
                  isSelected
                    ? 'ring-2 ring-archive-prussian bg-archive-prussian-tint text-archive-prussian'
                    : 'hover:bg-archive-surface'
                }`}
              >
                {token.displayChar}
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Mapping Tiles + Plaintext Letter Palette */}
      <section aria-labelledby="mapping-bench-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h3
            id="mapping-bench-heading"
            className="font-display text-xl font-medium text-archive-ink"
          >
            Substitution Key Bench
          </h3>
          <p className="text-xs text-archive-secondary">
            {selectedCipher ? (
              <>
                Selected cipher letter:{' '}
                <strong className="font-mono text-archive-prussian">{selectedCipher}</strong> —
                type A–Z, press Backspace to clear, or click a plaintext chip below.
              </>
            ) : (
              'Select a ciphertext tile below, or drag a plaintext letter chip directly onto a tile.'
            )}
          </p>
        </div>

        {/* Ciphertext tiles (only letters present in this dispatch, sorted alphabetically) */}
        <div className="border border-archive-rule bg-archive-raised p-4 space-y-4">
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-11 gap-1.5">
            {progress.uniqueCipherLetters.map((cLetter) => {
              const assigned = mapping[cLetter];
              const isSelected = selectedCipher === cLetter;
              const isDropTarget = dragOverCipher === cLetter;
              const isConflict = conflictCipherSet.has(cLetter);

              return (
                <div
                  key={cLetter}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverCipher(cLetter);
                  }}
                  onDragLeave={() => setDragOverCipher(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    const plain = e.dataTransfer.getData('text/plain') || draggedPlain;
                    if (plain && /^[A-Z]$/.test(plain)) {
                      assignLetter(cLetter, plain);
                      setSelectedCipher(cLetter);
                    }
                    setDragOverCipher(null);
                    setDraggedPlain(null);
                  }}
                  className={`relative border transition-colors ${
                    isDropTarget
                      ? 'border-archive-prussian bg-archive-prussian-tint'
                      : isSelected
                      ? 'border-archive-prussian bg-archive-prussian-tint'
                      : assigned
                      ? isConflict
                        ? 'border-archive-vermilion bg-archive-vermilion-tint'
                        : 'border-archive-verdigris/60 bg-archive-verdigris-tint'
                      : 'border-archive-rule bg-archive-paper'
                  }`}
                >
                  <button
                    type="button"
                    data-testid={`cipher-tile-${cLetter}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCipher(cLetter)}
                    className="w-full px-2 py-2 flex flex-col items-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian"
                  >
                    <span className="font-mono text-[11px] text-archive-vermilion font-medium">
                      {cLetter}
                    </span>
                    <span className="text-[10px] text-archive-muted leading-none">↓</span>
                    <span
                      className={`font-mono text-sm font-semibold ${
                        assigned
                          ? isConflict
                            ? 'text-archive-vermilion'
                            : 'text-archive-verdigris'
                          : 'text-archive-muted'
                      }`}
                    >
                      {assigned ?? '—'}
                    </span>
                  </button>
                  {assigned && (
                    <button
                      type="button"
                      aria-label={`Clear mapping for ${cLetter}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        clearLetter(cLetter);
                      }}
                      className="absolute top-0.5 right-0.5 px-1 text-[10px] text-archive-muted hover:text-archive-vermilion focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-archive-prussian"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Draggable / Clickable Plaintext Letter Palette */}
          <div className="border-t border-archive-rule-subtle pt-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-archive-ink">
                Plaintext Alphabet (click to assign to{' '}
                <span className="font-mono text-archive-prussian">
                  {selectedCipher ?? 'selected tile'}
                </span>
                , or drag onto any tile)
              </span>
              {selectedCipher && mapping[selectedCipher] && (
                <button
                  type="button"
                  onClick={() => clearLetter(selectedCipher)}
                  className="text-xs text-archive-vermilion hover:underline"
                >
                  Clear {selectedCipher}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1">
              {Array.from(ALPHABET).map((pLetter) => {
                const assignedTo = usedPlainLetters.get(pLetter);
                const isUsed = Boolean(assignedTo && assignedTo.length > 0);
                const isAssignedToSelected =
                  selectedCipher ? mapping[selectedCipher] === pLetter : false;

                return (
                  <button
                    key={pLetter}
                    type="button"
                    draggable
                    data-testid={`plain-chip-${pLetter}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', pLetter);
                      setDraggedPlain(pLetter);
                    }}
                    onDragEnd={() => {
                      setDraggedPlain(null);
                      setDragOverCipher(null);
                    }}
                    onClick={() => {
                      if (selectedCipher) {
                        assignLetter(selectedCipher, pLetter);
                      }
                    }}
                    disabled={!selectedCipher && false}
                    title={
                      isUsed
                        ? `Assigned to cipher ${assignedTo?.join(', ')}`
                        : `Drag or click to map plaintext ${pLetter}`
                    }
                    className={`w-8 h-8 font-mono text-xs font-semibold border transition-colors cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                      isAssignedToSelected
                        ? 'border-archive-verdigris bg-archive-verdigris text-archive-raised'
                        : isUsed
                        ? 'border-archive-rule bg-archive-surface text-archive-muted'
                        : 'border-archive-rule bg-archive-paper text-archive-ink hover:border-archive-prussian hover:bg-archive-prussian-tint hover:text-archive-prussian'
                    }`}
                  >
                    {pLetter}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Frequency Bar Chart & Forensic N-Grams */}
      <section aria-labelledby="freq-chart-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3
              id="freq-chart-heading"
              className="font-display text-xl font-medium text-archive-ink"
            >
              Letter Frequency Comparison (Ciphertext vs. Standard English)
            </h3>
            <p className="text-xs text-archive-secondary mt-0.5">
              Click any bar to select that ciphertext letter. In English prose, E (~12.7%), T
              (~9.1%), A (~8.2%), and O (~7.5%) dominate the left edge.
            </p>
          </div>

          <div
            role="group"
            aria-label="Sort frequency chart"
            className="inline-flex border border-archive-rule bg-archive-paper self-start"
          >
            <button
              type="button"
              aria-pressed={sortMode === 'frequency'}
              onClick={() => setSortMode('frequency')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                sortMode === 'frequency'
                  ? 'bg-archive-ink text-archive-raised'
                  : 'text-archive-secondary hover:text-archive-ink'
              }`}
            >
              By Frequency
            </button>
            <button
              type="button"
              aria-pressed={sortMode === 'alphabetical'}
              onClick={() => setSortMode('alphabetical')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                sortMode === 'alphabetical'
                  ? 'bg-archive-ink text-archive-raised'
                  : 'text-archive-secondary hover:text-archive-ink'
              }`}
            >
              A–Z
            </button>
          </div>
        </div>

        <div className="border border-archive-rule bg-archive-raised p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-5 text-xs text-archive-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 bg-archive-prussian" aria-hidden="true" />
              Observed Ciphertext %
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 bg-archive-rule" aria-hidden="true" />
              Standard English % (for that letter)
            </span>
          </div>

          <div
            data-testid="frequency-bar-chart"
            className="overflow-x-auto pb-1"
          >
            <div className="min-w-[700px] grid grid-cols-[repeat(26,minmax(0,1fr))] gap-1 items-end h-44 pt-4 border-b border-archive-rule">
              {chartData.map((datum) => {
                const observedHeight = Math.round((datum.observedPercent / maxBarPercent) * 100);
                const englishHeight = Math.round((datum.englishPercent / maxBarPercent) * 100);
                const isSelected = selectedCipher === datum.letter;
                const mappedTo = mapping[datum.letter];

                return (
                  <button
                    key={datum.letter}
                    type="button"
                    onClick={() => setSelectedCipher(datum.letter)}
                    title={`Cipher ${datum.letter}: ${datum.observedPercent}% (${datum.count}x) · English ${datum.letter}: ${datum.englishPercent}%`}
                    className={`group flex flex-col items-center justify-end h-full px-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                      isSelected ? 'bg-archive-prussian-tint' : 'hover:bg-archive-surface/70'
                    }`}
                  >
                    <span className="text-[9px] font-mono tabular-nums text-archive-muted mb-1">
                      {datum.observedPercent > 0 ? datum.observedPercent.toFixed(0) : ''}
                    </span>
                    <div className="w-full flex items-end justify-center gap-[1px] h-28">
                      <div
                        className={`w-2 transition-all ${
                          mappedTo ? 'bg-archive-verdigris' : 'bg-archive-prussian'
                        }`}
                        style={{ height: `${Math.max(observedHeight, datum.count > 0 ? 4 : 0)}%` }}
                      />
                      <div
                        className="w-1.5 bg-archive-rule"
                        style={{ height: `${Math.max(englishHeight, 2)}%` }}
                      />
                    </div>
                    <span className="mt-1.5 font-mono text-[11px] font-semibold text-archive-ink">
                      {datum.letter}
                    </span>
                    <span className="font-mono text-[10px] text-archive-verdigris h-3.5 leading-none">
                      {mappedTo ?? ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Forensic N-gram clues */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-archive-rule-subtle pt-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-archive-ink">
                Top Repeated Cipher Trigrams{' '}
                <span className="text-archive-muted font-normal">(English leader: THE, AND, ING)</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {topTrigrams.map((item) => (
                  <span
                    key={item.ngram}
                    className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-2 py-1 font-mono text-xs tabular-nums"
                  >
                    <span className="text-archive-vermilion font-semibold">{item.ngram}</span>
                    <span className="text-archive-muted">×{item.count}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-archive-ink">
                Top Repeated Cipher Digrams{' '}
                <span className="text-archive-muted font-normal">(English leaders: TH, HE, IN, ER)</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {topDigrams.map((item) => (
                  <span
                    key={item.ngram}
                    className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-2 py-1 font-mono text-xs tabular-nums"
                  >
                    <span className="text-archive-vermilion font-semibold">{item.ngram}</span>
                    <span className="text-archive-muted">×{item.count}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
