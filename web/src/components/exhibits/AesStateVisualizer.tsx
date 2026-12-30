'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Check,
  Flame,
  Grid2x2,
} from 'lucide-react';
import {
  AES_PRESETS,
  type AesOperation,
  coordsToIndex,
  flipBit,
  formatBinary,
  formatByte,
  formatHexBlock,
  getMixColumnBreakdown,
  getSBoxLookup,
  hammingDistance,
  indexToCoords,
  parseHexBlock,
  popcount8,
  traceAes128,
} from '@/src/lib/aes128Tracer';

type VisualizerMode = 'inspect' | 'avalanche';

const OPERATION_NOTES: Record<
  AesOperation,
  { role: string; summary: string }
> = {
  Input: {
    role: 'Initial State',
    summary:
      'The 16-byte plaintext block is arranged column-by-column into a 4×4 byte state matrix before any key material is applied.',
  },
  SubBytes: {
    role: 'Confusion (Non-Linear)',
    summary:
      'Each byte is independently replaced using the 256-entry Rijndael S-Box (multiplicative inverse in GF(2⁸) followed by an affine map), breaking linear relationships.',
  },
  ShiftRows: {
    role: 'Row Diffusion',
    summary:
      'Rows 0, 1, 2, and 3 are cyclically shifted left by 0, 1, 2, and 3 bytes respectively, dispersing each column across all four columns.',
  },
  MixColumns: {
    role: 'Column Diffusion',
    summary:
      'Each 4-byte column is multiplied by a fixed MDS matrix in GF(2⁸). Every output byte depends on all four bytes of its column.',
  },
  AddRoundKey: {
    role: 'Key Mixing',
    summary:
      'Each state byte is combined via bitwise XOR with the corresponding byte of the expanded 128-bit round key for this round.',
  },
};

const ROW_INDICES = [0, 1, 2, 3] as const;
const COL_INDICES = [0, 1, 2, 3] as const;
const BIT_POSITIONS = [7, 6, 5, 4, 3, 2, 1, 0] as const;

export function AesStateVisualizer() {
  const defaultPreset = AES_PRESETS[0];

  const [mode, setMode] = useState<VisualizerMode>('inspect');
  const [plaintextInput, setPlaintextInput] = useState<string>(defaultPreset.plaintextHex);
  const [keyInput, setKeyInput] = useState<string>(defaultPreset.keyHex);
  const [validPlaintext, setValidPlaintext] = useState<number[]>(
    () => parseHexBlock(defaultPreset.plaintextHex)!
  );
  const [validKey, setValidKey] = useState<number[]>(
    () => parseHexBlock(defaultPreset.keyHex)!
  );

  const [stepIndex, setStepIndex] = useState<number>(2);
  const [selectedCell, setSelectedCell] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Avalanche flip coordinates (defaults to Byte 0, LSB b0)
  const [flipByteIndex, setFlipByteIndex] = useState<number>(0);
  const [flipBitPos, setFlipBitPos] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const plaintextValid = parseHexBlock(plaintextInput) !== null;
  const keyValid = parseHexBlock(keyInput) !== null;

  const traceA = useMemo(
    () => traceAes128(validPlaintext, validKey),
    [validPlaintext, validKey]
  );

  const flippedPlaintext = useMemo(
    () => flipBit(validPlaintext, flipByteIndex, flipBitPos),
    [validPlaintext, flipByteIndex, flipBitPos]
  );

  const traceB = useMemo(
    () => traceAes128(flippedPlaintext, validKey),
    [flippedPlaintext, validKey]
  );

  const avalancheCurve = useMemo(
    () =>
      traceA.steps.map((stepA, idx) =>
        hammingDistance(stepA.state, traceB.steps[idx].state)
      ),
    [traceA, traceB]
  );

  const totalSteps = traceA.steps.length;
  const safeStepIndex = Math.min(Math.max(stepIndex, 0), totalSteps - 1);
  const currentStepA = traceA.steps[safeStepIndex];
  const currentStepB = traceB.steps[safeStepIndex];

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

  // Determine if current plaintext + key match an official preset
  const matchedPreset = useMemo(() => {
    const ptHex = formatHexBlock(validPlaintext);
    const kHex = formatHexBlock(validKey);
    const ctHex = formatHexBlock(traceA.ciphertext);
    return (
      AES_PRESETS.find(
        (p) =>
          p.plaintextHex === ptHex &&
          p.keyHex === kHex &&
          p.expectedCiphertextHex === ctHex
      ) ?? null
    );
  }, [validPlaintext, validKey, traceA.ciphertext]);

  const roundSteps = useMemo(
    () => traceA.steps.filter((s) => s.round === currentStepA.round),
    [traceA.steps, currentStepA.round]
  );

  const handlePlaintextChange = (value: string) => {
    setPlaintextInput(value);
    const parsed = parseHexBlock(value);
    if (parsed) {
      setValidPlaintext(parsed);
    }
  };

  const handleKeyChange = (value: string) => {
    setKeyInput(value);
    const parsed = parseHexBlock(value);
    if (parsed) {
      setValidKey(parsed);
    }
  };

  const applyPreset = (presetId: string) => {
    const preset = AES_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setIsPlaying(false);
    setPlaintextInput(preset.plaintextHex);
    setKeyInput(preset.keyHex);
    setValidPlaintext(parseHexBlock(preset.plaintextHex)!);
    setValidKey(parseHexBlock(preset.keyHex)!);
  };

  const jumpToRound = (round: number) => {
    setIsPlaying(false);
    const target = traceA.steps.find((s) => s.round === round);
    if (target) {
      setStepIndex(target.index);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setIsPlaying(false);
      setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setIsPlaying(false);
      setStepIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === ' ') {
      e.preventDefault();
      if (safeStepIndex >= totalSteps - 1) {
        setStepIndex(0);
        setIsPlaying(true);
      } else {
        setIsPlaying((prev) => !prev);
      }
    }
  };

  const { row: selRow, col: selCol } = indexToCoords(selectedCell);
  const changedSet = useMemo(
    () => new Set(currentStepA.changedIndices),
    [currentStepA.changedIndices]
  );

  // Avalanche stats for the active step
  const activeHamming = avalancheCurve[safeStepIndex];
  const activePercent = ((activeHamming / 128) * 100).toFixed(1);
  const alteredBytesCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < 16; i++) {
      if (currentStepA.state[i] !== currentStepB.state[i]) count++;
    }
    return count;
  }, [currentStepA.state, currentStepB.state]);

  // Selected cell details
  const prevByte = currentStepA.prevState[selectedCell];
  const currByte = currentStepA.state[selectedCell];
  const sboxLookup = getSBoxLookup(prevByte);
  const mixBreakdown =
    currentStepA.operation === 'MixColumns'
      ? getMixColumnBreakdown(currentStepA.prevState, selRow, selCol)
      : null;
  const shiftSourceCol = (selCol + selRow) % 4;

  const flipCoords = indexToCoords(flipByteIndex);

  return (
    <section
      ref={containerRef}
      aria-labelledby="aes-visualizer-heading"
      onKeyDown={handleKeyDown}
      data-testid="aes-state-visualizer"
      className="border border-archive-rule bg-archive-raised"
    >
      {/* Plate Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-archive-rule p-5 sm:px-6">
        <div className="space-y-1">
          <h2
            id="aes-visualizer-heading"
            className="font-display text-2xl font-medium text-archive-ink leading-snug"
          >
            Inside the Block: AES-128 State Matrix
          </h2>
          <p className="text-xs sm:text-sm text-archive-secondary max-w-[60ch]">
            Inspect all 41 deterministic state transitions across 10 rounds, or flip a single
            plaintext bit to observe avalanche diffusion.
          </p>
        </div>

        {/* Mode Segmented Toggle */}
        <div
          role="group"
          aria-label="Visualizer mode"
          className="inline-flex shrink-0 border border-archive-rule bg-archive-paper self-start"
        >
          <button
            type="button"
            aria-pressed={mode === 'inspect'}
            onClick={() => setMode('inspect')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian ${
              mode === 'inspect'
                ? 'bg-archive-prussian text-archive-raised'
                : 'text-archive-secondary hover:bg-archive-wash hover:text-archive-ink'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>State Inspector</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === 'avalanche'}
            onClick={() => setMode('avalanche')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-l border-archive-rule transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-vermilion ${
              mode === 'avalanche'
                ? 'bg-archive-vermilion text-archive-raised'
                : 'text-archive-secondary hover:bg-archive-wash hover:text-archive-ink'
            }`}
          >
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Avalanche Mode</span>
          </button>
        </div>
      </div>

      {/* Presets & Block Inputs */}
      <div className="border-b border-archive-rule bg-archive-paper/60 p-4 sm:px-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-archive-muted mr-1">
              Test Vectors:
            </span>
            {AES_PRESETS.map((preset) => {
              const isSelected = matchedPreset?.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                    isSelected
                      ? 'border-archive-prussian bg-archive-prussian-tint text-archive-prussian'
                      : 'border-archive-rule bg-archive-raised text-archive-secondary hover:border-archive-ink hover:text-archive-ink'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {matchedPreset && (
            <span
              data-testid="kat-verified-badge"
              className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-archive-verdigris bg-archive-verdigris-tint border border-archive-verdigris/30 px-2 py-0.5 tabular-nums"
            >
              <Check className="w-3 h-3" aria-hidden="true" />
              <span>KAT Verified</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="aes-plaintext-input"
              className="block text-[11px] font-medium text-archive-muted mb-1"
            >
              Plaintext Block (16 bytes / 32 hex)
            </label>
            <input
              id="aes-plaintext-input"
              type="text"
              value={plaintextInput}
              onChange={(e) => handlePlaintextChange(e.target.value)}
              spellCheck={false}
              aria-invalid={!plaintextValid}
              className={`w-full border bg-archive-raised px-2.5 py-1.5 font-mono text-xs tabular-nums text-archive-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                plaintextValid ? 'border-archive-rule' : 'border-archive-vermilion'
              }`}
            />
            {!plaintextValid && (
              <p className="mt-1 text-[11px] text-archive-vermilion">
                Enter exactly 32 hexadecimal characters (0–9, a–f).
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="aes-key-input"
              className="block text-[11px] font-medium text-archive-muted mb-1"
            >
              Cipher Key (128-bit / 32 hex)
            </label>
            <input
              id="aes-key-input"
              type="text"
              value={keyInput}
              onChange={(e) => handleKeyChange(e.target.value)}
              spellCheck={false}
              aria-invalid={!keyValid}
              className={`w-full border bg-archive-raised px-2.5 py-1.5 font-mono text-xs tabular-nums text-archive-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                keyValid ? 'border-archive-rule' : 'border-archive-vermilion'
              }`}
            />
            {!keyValid && (
              <p className="mt-1 text-[11px] text-archive-vermilion">
                Enter exactly 32 hexadecimal characters (0–9, a–f).
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs border-t border-archive-rule-subtle">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="text-[11px] font-medium text-archive-muted">
              Round 10 Ciphertext:
            </span>
            <code
              data-testid="aes-ciphertext-output"
              className="font-mono text-xs text-archive-prussian font-medium tabular-nums break-all"
            >
              {formatHexBlock(traceA.ciphertext)}
            </code>
          </div>
          {matchedPreset && (
            <span className="text-[11px] text-archive-muted">{matchedPreset.citation}</span>
          )}
        </div>
      </div>

      {/* Transport Controls & Round Scrubber */}
      <div className="border-b border-archive-rule p-4 sm:px-6 space-y-3 bg-archive-raised">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(0);
              }}
              aria-label="Reset to input state"
              className="inline-flex items-center gap-1 border border-archive-rule bg-archive-paper px-2.5 py-1.5 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              disabled={safeStepIndex === 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((prev) => Math.max(prev - 1, 0));
              }}
              aria-label="Previous step"
              className="inline-flex items-center gap-1 border border-archive-rule bg-archive-paper px-2.5 py-1.5 text-xs font-medium text-archive-ink hover:border-archive-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (safeStepIndex >= totalSteps - 1) {
                  setStepIndex(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((prev) => !prev);
                }
              }}
              aria-label={isPlaying ? 'Pause playback' : 'Play through rounds'}
              className="inline-flex items-center gap-1.5 bg-archive-prussian px-3 py-1.5 text-xs font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              disabled={safeStepIndex === totalSteps - 1}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
              }}
              aria-label="Next step"
              className="inline-flex items-center gap-1 border border-archive-rule bg-archive-paper px-2.5 py-1.5 text-xs font-medium text-archive-ink hover:border-archive-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <p
            aria-live="polite"
            data-testid="aes-step-status"
            className="font-mono text-xs font-medium text-archive-ink tabular-nums"
          >
            Step {safeStepIndex + 1}/{totalSteps} · Round {currentStepA.round} —{' '}
            <span className="text-archive-prussian">{currentStepA.operation}</span>
          </p>
        </div>

        {/* Round Scrubber (R0..R10) */}
        <div className="space-y-2">
          <div
            role="tablist"
            aria-label="AES rounds 0 through 10"
            className="grid grid-cols-6 sm:grid-cols-11 border border-archive-rule bg-archive-paper"
          >
            {Array.from({ length: 11 }, (_, r) => {
              const isActive = currentStepA.round === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => jumpToRound(r)}
                  className={`py-1.5 text-center font-mono text-[11px] font-medium tabular-nums border-r border-b sm:border-b-0 border-archive-rule last:border-r-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian ${
                    isActive
                      ? 'bg-archive-prussian text-archive-raised'
                      : 'text-archive-secondary hover:bg-archive-wash hover:text-archive-ink'
                  }`}
                >
                  R{r}
                </button>
              );
            })}
          </div>

          {/* Sub-step Selector for active round */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-archive-muted mr-1">
              Round {currentStepA.round} Sub-steps:
            </span>
            {roundSteps.map((step) => {
              const isActive = step.index === safeStepIndex;
              return (
                <button
                  key={step.index}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(step.index);
                  }}
                  className={`px-2.5 py-1 text-xs font-mono border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                    isActive
                      ? 'border-archive-ink bg-archive-ink text-archive-raised'
                      : 'border-archive-rule bg-archive-paper text-archive-secondary hover:border-archive-ink hover:text-archive-ink'
                  }`}
                >
                  {step.operation}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Interactive Stage */}
      {mode === 'inspect' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] divide-y lg:divide-y-0 lg:divide-x divide-archive-rule">
          {/* Left: 4x4 State Matrix (+ Round Key on AddRoundKey) */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-medium text-archive-ink">
                State Matrix (4×4 Bytes)
              </h3>
              <span className="font-mono text-[11px] text-archive-muted tabular-nums">
                {currentStepA.changedIndices.length}/16 bytes updated
              </span>
            </div>

            {/* Matrix Grid */}
            <div className="overflow-x-auto">
              <div className="min-w-[260px]">
                {/* Column Headers */}
                <div className="grid grid-cols-[2.75rem_repeat(4,minmax(0,1fr))] gap-1.5 mb-1.5">
                  <div className="text-[10px] font-mono text-archive-muted self-end pb-0.5">
                    {currentStepA.operation === 'ShiftRows' ? 'shift' : 'r \\ c'}
                  </div>
                  {COL_INDICES.map((c) => {
                    const isActiveCol =
                      currentStepA.operation === 'MixColumns' && c === selCol;
                    return (
                      <div
                        key={c}
                        className={`text-center font-mono text-[11px] tabular-nums py-0.5 ${
                          isActiveCol
                            ? 'text-archive-prussian font-semibold bg-archive-prussian-tint'
                            : 'text-archive-muted'
                        }`}
                      >
                        c{c}
                      </div>
                    );
                  })}
                </div>

                {/* 4 Rows */}
                <div className="space-y-1.5">
                  {ROW_INDICES.map((r) => (
                    <div
                      key={r}
                      className="grid grid-cols-[2.75rem_repeat(4,minmax(0,1fr))] gap-1.5 items-stretch"
                    >
                      {/* Row Header / ShiftRows offset */}
                      <div className="flex flex-col items-start justify-center font-mono text-[11px] text-archive-muted tabular-nums">
                        <span>r{r}</span>
                        {currentStepA.operation === 'ShiftRows' && (
                          <span
                            className={`text-[10px] ${
                              r > 0 ? 'text-archive-prussian font-semibold' : 'text-archive-muted'
                            }`}
                          >
                            ←{r}
                          </span>
                        )}
                      </div>

                      {COL_INDICES.map((c) => {
                        const idx = coordsToIndex(r, c);
                        const val = currentStepA.state[idx];
                        const prev = currentStepA.prevState[idx];
                        const isSelected = idx === selectedCell;
                        const isChanged = changedSet.has(idx);
                        const isMixColHighlighted =
                          currentStepA.operation === 'MixColumns' && c === selCol;
                        const isShiftRowMoved =
                          currentStepA.operation === 'ShiftRows' && r > 0;

                        let cellTone = 'bg-archive-paper border-archive-rule text-archive-ink';
                        if (isSelected) {
                          cellTone =
                            'bg-archive-prussian-tint border-archive-prussian text-archive-prussian ring-2 ring-archive-prussian ring-inset';
                        } else if (isMixColHighlighted) {
                          cellTone =
                            'bg-archive-prussian-tint/60 border-archive-prussian/40 text-archive-ink';
                        } else if (isChanged || isShiftRowMoved) {
                          cellTone =
                            'bg-archive-surface/80 border-archive-prussian/35 text-archive-ink';
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedCell(idx)}
                            aria-pressed={isSelected}
                            aria-label={`Row ${r} Column ${c}, byte ${formatByte(val)}`}
                            data-testid={`state-cell-${r}-${c}`}
                            className={`border px-2 py-2.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${cellTone}`}
                          >
                            <div className="font-mono text-base sm:text-lg font-medium tabular-nums leading-none">
                              {formatByte(val)}
                            </div>
                            <div className="mt-1 font-mono text-[10px] text-archive-muted tabular-nums leading-none">
                              {currentStepA.operation === 'Input'
                                ? `#${idx}`
                                : currentStepA.operation === 'ShiftRows'
                                  ? `from c${(c + r) % 4}`
                                  : prev !== val
                                    ? `${formatByte(prev)}→`
                                    : 'same'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Round Key K_r Matrix (shown on AddRoundKey steps) */}
            {currentStepA.roundKey && (
              <div className="border-t border-archive-rule pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-medium text-archive-verdigris">
                    Expanded Round Key K<sub>{currentStepA.round}</sub>
                  </h4>
                  <span className="font-mono text-[11px] text-archive-muted tabular-nums">
                    XORed cell-by-cell with state
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 max-w-xs">
                  {ROW_INDICES.map((r) =>
                    COL_INDICES.map((c) => {
                      const idx = coordsToIndex(r, c);
                      const rkByte = currentStepA.roundKey![idx];
                      const isSel = idx === selectedCell;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedCell(idx)}
                          className={`border px-2 py-1.5 font-mono text-xs tabular-nums text-center transition-colors ${
                            isSel
                              ? 'border-archive-verdigris bg-archive-verdigris-tint text-archive-verdigris font-semibold'
                              : 'border-archive-rule bg-archive-paper text-archive-secondary hover:border-archive-ink'
                          }`}
                        >
                          {formatByte(rkByte)}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Operation Ledger & Selected Byte Inspector */}
          <div className="p-5 sm:p-6 space-y-5 bg-archive-paper/40">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-medium text-archive-ink">
                  {currentStepA.operation}
                </h3>
                <span className="font-mono text-[11px] text-archive-prussian font-medium">
                  {OPERATION_NOTES[currentStepA.operation].role}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-archive-secondary leading-relaxed">
                {OPERATION_NOTES[currentStepA.operation].summary}
              </p>
            </div>

            {/* Selected Cell Inspector */}
            <div
              data-testid="aes-cell-inspector"
              className="border border-archive-rule bg-archive-raised p-4 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-archive-rule-subtle pb-2">
                <span className="font-mono text-xs font-semibold text-archive-ink tabular-nums">
                  Selected Cell (r{selRow}, c{selCol}) · Byte #{selectedCell}
                </span>
                <span className="font-mono text-xs text-archive-prussian font-semibold tabular-nums">
                  0x{formatByte(currByte)}
                </span>
              </div>

              {currentStepA.operation === 'Input' && (
                <div className="space-y-1.5 font-mono text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-archive-muted">Hexadecimal:</span>
                    <span className="text-archive-ink">0x{formatByte(currByte)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-archive-muted">Decimal:</span>
                    <span className="text-archive-ink">{currByte}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-archive-muted">Binary (8-bit):</span>
                    <span className="text-archive-prussian">{formatBinary(currByte)}</span>
                  </div>
                </div>
              )}

              {currentStepA.operation === 'SubBytes' && (
                <div className="space-y-2 text-xs">
                  <div className="font-mono text-archive-ink bg-archive-prussian-tint border border-archive-prussian/30 px-3 py-2 tabular-nums">
                    S-Box[row 0x{sboxLookup.rowNibble.toString(16)}][col 0x
                    {sboxLookup.colNibble.toString(16)}] ={' '}
                    <strong className="text-archive-prussian">
                      0x{formatByte(sboxLookup.outputByte)}
                    </strong>
                  </div>
                  <div className="space-y-1 font-mono text-[11px] tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-archive-muted">Input (0x{formatByte(prevByte)}):</span>
                      <span className="text-archive-secondary">{formatBinary(prevByte)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-archive-muted">Output (0x{formatByte(currByte)}):</span>
                      <span className="text-archive-prussian font-medium">
                        {formatBinary(currByte)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-archive-rule-subtle">
                      <span className="text-archive-muted">Bits flipped in byte:</span>
                      <span className="text-archive-ink">{popcount8(prevByte ^ currByte)} / 8</span>
                    </div>
                  </div>
                </div>
              )}

              {currentStepA.operation === 'ShiftRows' && (
                <div className="space-y-2 text-xs">
                  <p className="text-archive-secondary leading-relaxed">
                    Row <span className="font-mono font-semibold text-archive-ink">r{selRow}</span>{' '}
                    rotates left by{' '}
                    <span className="font-mono font-semibold text-archive-prussian">
                      {selRow} {selRow === 1 ? 'byte' : 'bytes'}
                    </span>
                    .
                  </p>
                  <div className="font-mono text-xs bg-archive-surface px-3 py-2 border border-archive-rule tabular-nums">
                    (r{selRow}, c{shiftSourceCol}) → (r{selRow}, c{selCol}) :{' '}
                    <strong className="text-archive-prussian">0x{formatByte(currByte)}</strong>
                  </div>
                </div>
              )}

              {currentStepA.operation === 'MixColumns' && mixBreakdown && (
                <div className="space-y-2 text-xs">
                  <p className="text-archive-secondary leading-relaxed">
                    Column <span className="font-mono font-semibold text-archive-ink">c{selCol}</span>{' '}
                    dot-product in GF(2⁸) (mod x⁸ + x⁴ + x³ + x + 1):
                  </p>
                  <div className="font-mono text-[11px] bg-archive-surface border border-archive-rule p-2.5 space-y-1 tabular-nums overflow-x-auto">
                    <div className="text-archive-secondary">
                      {mixBreakdown.coefficients
                        .map(
                          (coeff, i) =>
                            `0${coeff}·${formatByte(mixBreakdown.columnInputs[i])}`
                        )
                        .join(' ⊕ ')}
                    </div>
                    <div className="text-archive-ink">
                      = {mixBreakdown.products.map((p) => formatByte(p)).join(' ⊕ ')}
                    </div>
                    <div className="text-archive-prussian font-semibold">
                      = 0x{formatByte(mixBreakdown.result)} ({formatBinary(mixBreakdown.result)})
                    </div>
                  </div>
                </div>
              )}

              {currentStepA.operation === 'AddRoundKey' && currentStepA.roundKey && (
                <div className="space-y-1.5 font-mono text-xs tabular-nums">
                  <div className="flex justify-between text-archive-secondary">
                    <span>Prev (0x{formatByte(prevByte)}):</span>
                    <span>{formatBinary(prevByte)}</span>
                  </div>
                  <div className="flex justify-between text-archive-verdigris">
                    <span>
                      ⊕ K<sub>{currentStepA.round}</sub> (0x
                      {formatByte(currentStepA.roundKey[selectedCell])}):
                    </span>
                    <span>{formatBinary(currentStepA.roundKey[selectedCell])}</span>
                  </div>
                  <div className="flex justify-between border-t border-archive-rule pt-1.5 text-archive-prussian font-semibold">
                    <span>State (0x{formatByte(currByte)}):</span>
                    <span>{formatBinary(currByte)}</span>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-archive-muted pt-1">
                Click any byte in the 4×4 matrix to inspect its exact transformation. Use{' '}
                <kbd className="border border-archive-rule px-1 bg-archive-paper font-mono">←</kbd>{' '}
                <kbd className="border border-archive-rule px-1 bg-archive-paper font-mono">→</kbd>{' '}
                or{' '}
                <kbd className="border border-archive-rule px-1 bg-archive-paper font-mono">
                  Space
                </kbd>{' '}
                to scrub.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Avalanche Effect Mode */
        <div className="p-5 sm:p-6 space-y-6">
          {/* Bit-Flip Selector & Live Telemetry */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 border border-archive-rule bg-archive-paper p-4">
            {/* Interactive Bit-Flip Picker */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-medium text-archive-ink">
                  Single-Bit Perturbation
                </h3>
                <span className="font-mono text-xs text-archive-vermilion font-medium tabular-nums">
                  Byte #{flipByteIndex} (r{flipCoords.row}, c{flipCoords.col}) · b{flipBitPos}
                </span>
              </div>
              <p className="text-xs text-archive-secondary">
                Click any cell in State A to choose the perturbed byte, then toggle which bit to
                flip:
              </p>
              <div className="grid grid-cols-8 gap-1 max-w-xs">
                {BIT_POSITIONS.map((bit) => {
                  const origBit = (validPlaintext[flipByteIndex] >> bit) & 1;
                  const isFlipped = bit === flipBitPos;
                  return (
                    <button
                      key={bit}
                      type="button"
                      onClick={() => setFlipBitPos(bit)}
                      aria-pressed={isFlipped}
                      aria-label={`Flip bit b${bit}`}
                      className={`py-1.5 border font-mono text-xs tabular-nums text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-vermilion ${
                        isFlipped
                          ? 'border-archive-vermilion bg-archive-vermilion text-archive-raised font-semibold'
                          : 'border-archive-rule bg-archive-raised text-archive-ink hover:border-archive-ink'
                      }`}
                    >
                      <div className="text-[9px] opacity-75">b{bit}</div>
                      <div>{isFlipped ? origBit ^ 1 : origBit}</div>
                    </button>
                  );
                })}
              </div>
              <div className="font-mono text-[11px] text-archive-muted tabular-nums">
                Plaintext byte #{flipByteIndex}: 0x{formatByte(validPlaintext[flipByteIndex])} →{' '}
                <span className="text-archive-vermilion font-semibold">
                  0x{formatByte(flippedPlaintext[flipByteIndex])}
                </span>{' '}
                (1 bit changed out of 128)
              </div>
            </div>

            {/* Live Hamming Distance Meter */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-medium text-archive-ink">
                  Avalanche Diffusion
                </h3>
                <span
                  data-testid="avalanche-hamming-readout"
                  className="font-mono text-sm font-semibold text-archive-vermilion tabular-nums"
                >
                  {activeHamming} / 128 bits ({activePercent}%)
                </span>
              </div>

              {/* Progress Bar with 50% Ideal Line */}
              <div className="relative h-4 border border-archive-rule bg-archive-raised overflow-hidden">
                <div
                  className="h-full bg-archive-vermilion transition-all duration-200"
                  style={{ width: `${(activeHamming / 128) * 100}%` }}
                />
                <div
                  aria-hidden="true"
                  title="50% Ideal Strict Avalanche Criterion"
                  className="absolute top-0 bottom-0 left-1/2 w-px border-l border-dashed border-archive-ink/70"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-archive-muted tabular-nums">
                <span>{alteredBytesCount} / 16 bytes altered</span>
                <span>Target: ~64 bits (50%)</span>
              </div>

              {/* Compact SVG Avalanche Curve across all 41 steps */}
              <div className="pt-1">
                <svg
                  viewBox="0 0 410 58"
                  className="w-full h-14 overflow-visible"
                  role="img"
                  aria-label={`Avalanche bit-flip curve across 41 AES steps; currently ${activeHamming} of 128 bits flipped`}
                >
                  {/* 50% horizontal reference line (y = 26) */}
                  <line
                    x1={0}
                    y1={26}
                    x2={410}
                    y2={26}
                    stroke="#5F6670"
                    strokeDasharray="3 3"
                    strokeWidth={0.8}
                  />
                  {avalancheCurve.map((bits, idx) => {
                    const barHeight = Math.max(1.5, (bits / 128) * 48);
                    const isCurrent = idx === safeStepIndex;
                    return (
                      <rect
                        key={idx}
                        x={idx * 10 + 1}
                        y={50 - barHeight}
                        width={7.5}
                        height={barHeight}
                        fill={isCurrent ? '#A82E24' : '#1B3B6F'}
                        opacity={isCurrent ? 1 : 0.45}
                        className="cursor-pointer"
                        onClick={() => {
                          setIsPlaying(false);
                          setStepIndex(idx);
                        }}
                      >
                        <title>
                          Step {idx + 1} (R{traceA.steps[idx].round} {traceA.steps[idx].operation}):{' '}
                          {bits}/128 bits ({((bits / 128) * 100).toFixed(1)}%)
                        </title>
                      </rect>
                    );
                  })}
                  <text x={0} y={58} fontSize={8} fill="#5F6670" fontFamily="monospace">
                    R0
                  </text>
                  <text x={196} y={58} fontSize={8} fill="#5F6670" fontFamily="monospace">
                    R5
                  </text>
                  <text x={386} y={58} fontSize={8} fill="#5F6670" fontFamily="monospace">
                    R10
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* Side-by-Side State A vs State B Matrices */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* State A */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-medium text-archive-ink">
                  State A — Original Input
                </h3>
                <span className="font-mono text-[11px] text-archive-muted">
                  Click byte to move flip
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {ROW_INDICES.map((r) =>
                  COL_INDICES.map((c) => {
                    const idx = coordsToIndex(r, c);
                    const valA = currentStepA.state[idx];
                    const valB = currentStepB.state[idx];
                    const diffBits = popcount8(valA ^ valB);
                    const isFlipOrigin = idx === flipByteIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setFlipByteIndex(idx);
                          setSelectedCell(idx);
                        }}
                        className={`border px-2 py-2 text-center font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                          isFlipOrigin
                            ? 'border-archive-prussian bg-archive-prussian-tint text-archive-prussian ring-1 ring-archive-prussian'
                            : diffBits > 0
                              ? 'border-archive-vermilion/40 bg-archive-paper text-archive-ink'
                              : 'border-archive-rule bg-archive-paper text-archive-muted'
                        }`}
                      >
                        <div className="text-sm sm:text-base font-medium tabular-nums">
                          {formatByte(valA)}
                        </div>
                        <div className="text-[10px] text-archive-muted tabular-nums">
                          {isFlipOrigin ? 'origin' : `r${r}c${c}`}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* State B */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-medium text-archive-vermilion">
                  State B — 1-Bit Flipped Input
                </h3>
                <span className="font-mono text-[11px] text-archive-vermilion tabular-nums">
                  Vermilion = bits differ
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {ROW_INDICES.map((r) =>
                  COL_INDICES.map((c) => {
                    const idx = coordsToIndex(r, c);
                    const valA = currentStepA.state[idx];
                    const valB = currentStepB.state[idx];
                    const diffBits = popcount8(valA ^ valB);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedCell(idx)}
                        data-testid={`avalanche-cell-b-${r}-${c}`}
                        className={`border px-2 py-2 text-center font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-vermilion ${
                          diffBits > 0
                            ? 'border-archive-vermilion bg-archive-vermilion-tint text-archive-vermilion font-medium'
                            : 'border-archive-rule bg-archive-paper text-archive-muted'
                        }`}
                      >
                        <div className="text-sm sm:text-base tabular-nums">{formatByte(valB)}</div>
                        <div className="text-[10px] tabular-nums">
                          {diffBits > 0 ? `${diffBits}b diff` : 'equal'}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Selected Byte Bitwise XOR Diff Strip */}
          <div className="border border-archive-rule bg-archive-paper px-4 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs tabular-nums">
            <span className="text-archive-muted">
              Cell (r{selRow}, c{selCol}) XOR Diff:
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-archive-ink">
                A: {formatByte(currentStepA.state[selectedCell])} (
                {formatBinary(currentStepA.state[selectedCell])})
              </span>
              <span className="text-archive-vermilion">
                B: {formatByte(currentStepB.state[selectedCell])} (
                {formatBinary(currentStepB.state[selectedCell])})
              </span>
              <span className="font-semibold text-archive-vermilion">
                A⊕B: {formatByte(currentStepA.state[selectedCell] ^ currentStepB.state[selectedCell])}{' '}
                ({popcount8(currentStepA.state[selectedCell] ^ currentStepB.state[selectedCell])}{' '}
                bits)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Plate Footer */}
      <div className="border-t border-archive-rule bg-archive-surface/60 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-archive-muted">
        <span>
          Standard: NIST FIPS 197 (AES-128, 4×4 column-major state, 10 rounds).
        </span>
        <span>Educational visualization only — do not use for sensitive secrets.</span>
      </div>
    </section>
  );
}
