'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import {
  ALPHABET,
  ENIGMA_PRESETS,
  REFLECTOR_IDS,
  ROTOR_IDS,
  ROTOR_SPECS,
  formatPlugboardPairs,
  indexToLetter,
  parsePlugboardInput,
  traceMessage,
  type EnigmaConfig,
  type EnigmaPreset,
  type ReflectorId,
  type RotorId,
  type SignalHop,
} from '@/src/lib/enigmaEngine';

const QWERTZ_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
  ['P', 'Y', 'X', 'C', 'V', 'B', 'N', 'M', 'L'],
] as const;

const COL = {
  reflector: { x: 24, w: 112, cx: 80 },
  rotorL: { x: 166, w: 128, cx: 230 },
  rotorM: { x: 324, w: 128, cx: 388 },
  rotorR: { x: 482, w: 128, cx: 546 },
  plugboard: { x: 640, w: 124, cx: 702 },
  terminal: { x: 794, w: 122, cx: 855 },
} as const;

const BOX_TOP = 32;
const BOX_HEIGHT = 286;

function fwdY(letterIndex: number): number {
  return 134 + (letterIndex / 25) * 58;
}

function revY(letterIndex: number): number {
  return 228 + (letterIndex / 25) * 58;
}

function formatFiveGroups(text: string): string {
  if (!text) return '—';
  return text.replace(/(.{5})/g, '$1 ').trim();
}

function positionsToString(pos: [number, number, number]): string {
  return `${indexToLetter(pos[0])}${indexToLetter(pos[1])}${indexToLetter(pos[2])}`;
}

export function EnigmaCircuitVisualizer() {
  const defaultPreset = ENIGMA_PRESETS[0];

  const [config, setConfig] = useState<EnigmaConfig>(defaultPreset.config);
  const [plugboardDraft, setPlugboardDraft] = useState<string>(
    formatPlugboardPairs(defaultPreset.config.plugboard)
  );
  const [plugboardError, setPlugboardError] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState<string>(defaultPreset.samplePlaintext);
  const [selectedStepIndex, setSelectedStepIndex] = useState<number>(0);
  const [activeHopNumber, setActiveHopNumber] = useState<number | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>(defaultPreset.id);

  const result = useMemo(
    () => traceMessage(config, messageInput),
    [config, messageInput]
  );

  const clampedStepIndex =
    result.traces.length > 0
      ? Math.min(Math.max(selectedStepIndex, 0), result.traces.length - 1)
      : -1;

  const activeTrace =
    clampedStepIndex >= 0 ? result.traces[clampedStepIndex] : null;

  const displayedPositions: [number, number, number] = activeTrace
    ? activeTrace.positionsAfter
    : config.positions;

  const activeHop: SignalHop | null = useMemo(() => {
    if (!activeTrace) return null;
    if (activeHopNumber !== null) {
      return (
        activeTrace.hops.find((h) => h.hopNumber === activeHopNumber) ??
        activeTrace.hops[4]
      );
    }
    return null;
  }, [activeTrace, activeHopNumber]);

  const applyPreset = (preset: EnigmaPreset) => {
    setConfig(preset.config);
    setPlugboardDraft(formatPlugboardPairs(preset.config.plugboard));
    setPlugboardError(null);
    setMessageInput(preset.samplePlaintext);
    setActivePresetId(preset.id);
    setActiveHopNumber(null);
    // For the double-step demo, land directly on keypress #3 where the anomaly triggers
    setSelectedStepIndex(preset.id === 'double-step-adu' ? 2 : 0);
  };

  const handleRotorChange = (slot: 0 | 1 | 2, rotorId: RotorId) => {
    setConfig((prev) => {
      const nextRotors: [RotorId, RotorId, RotorId] = [...prev.rotors];
      nextRotors[slot] = rotorId;
      return { ...prev, rotors: nextRotors };
    });
    setActivePresetId('');
  };

  const handlePositionChange = (slot: 0 | 1 | 2, nextVal: number) => {
    const normalized = ((nextVal % 26) + 26) % 26;
    setConfig((prev) => {
      const nextPositions: [number, number, number] = [...prev.positions];
      nextPositions[slot] = normalized;
      return { ...prev, positions: nextPositions };
    });
    setActivePresetId('');
  };

  const handleRingChange = (slot: 0 | 1 | 2, nextVal: number) => {
    const normalized = ((nextVal % 26) + 26) % 26;
    setConfig((prev) => {
      const nextRings: [number, number, number] = [...prev.rings];
      nextRings[slot] = normalized;
      return { ...prev, rings: nextRings };
    });
    setActivePresetId('');
  };

  const handleReflectorChange = (reflector: ReflectorId) => {
    setConfig((prev) => ({ ...prev, reflector }));
    setActivePresetId('');
  };

  const handlePlugboardChange = (raw: string) => {
    const upper = raw.toUpperCase().replace(/[^A-Z\s,;]/g, '');
    setPlugboardDraft(upper);
    const { pairs, error } = parsePlugboardInput(upper);
    setPlugboardError(error);
    if (!error) {
      setConfig((prev) => ({ ...prev, plugboard: pairs }));
      setActivePresetId('');
    }
  };

  const handleKeyPress = (letter: string) => {
    const cleaned = messageInput.toUpperCase().replace(/[^A-Z]/g, '');
    if (cleaned.length >= 40) return;
    const nextText = `${cleaned}${letter}`;
    setMessageInput(nextText);
    setSelectedStepIndex(nextText.length - 1);
    setActiveHopNumber(null);
  };

  const handleMessageInputChange = (raw: string) => {
    const cleaned = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 40);
    setMessageInput(cleaned);
    if (cleaned.length > 0) {
      setSelectedStepIndex(cleaned.length - 1);
    } else {
      setSelectedStepIndex(0);
    }
    setActiveHopNumber(null);
  };

  const handleVerifyReciprocity = () => {
    if (!result.ciphertext) return;
    setMessageInput(result.ciphertext);
    setSelectedStepIndex(0);
    setActiveHopNumber(null);
  };

  const handleClearTape = () => {
    setMessageInput('');
    setSelectedStepIndex(0);
    setActiveHopNumber(null);
  };

  // Precompute SVG path coordinates when a trace is active
  const svgPaths = useMemo(() => {
    if (!activeTrace) return null;
    const [h1, h2, h3, h4, h5, h6, h7, h8, h9] = activeTrace.hops;

    const keyY = fwdY(h1.inputIndex);
    const pbFwdOutY = fwdY(h1.outputIndex);
    const rRFwdOutY = fwdY(h2.outputIndex);
    const rMFwdOutY = fwdY(h3.outputIndex);
    const rLFwdOutY = fwdY(h4.outputIndex);

    const refOutY = revY(h5.outputIndex);
    const rLRevOutY = revY(h6.outputIndex);
    const rMRevOutY = revY(h7.outputIndex);
    const rRRevOutY = revY(h8.outputIndex);
    const lampY = revY(h9.outputIndex);

    return {
      h1,
      h2,
      h3,
      h4,
      h5,
      h6,
      h7,
      h8,
      h9,
      keyY,
      pbFwdOutY,
      rRFwdOutY,
      rMFwdOutY,
      rLFwdOutY,
      refOutY,
      rLRevOutY,
      rMRevOutY,
      rRRevOutY,
      lampY,
    };
  }, [activeTrace]);

  const isHopHighlighted = (hopNum: number) =>
    activeHopNumber === null || activeHopNumber === hopNum;

  const hopStrokeWidth = (hopNum: number) =>
    activeHopNumber === hopNum ? 3.5 : activeHopNumber === null ? 2.4 : 1.5;

  const hopOpacity = (hopNum: number) =>
    isHopHighlighted(hopNum) ? 1 : 0.25;

  const rotorMeta = [
    { slot: 0 as const, label: 'Left', ariaLabel: 'Left Rotor', short: 'L', col: COL.rotorL },
    { slot: 1 as const, label: 'Middle', ariaLabel: 'Middle Rotor', short: 'M', col: COL.rotorM },
    { slot: 2 as const, label: 'Right', ariaLabel: 'Right Rotor', short: 'R', col: COL.rotorR },
  ];

  return (
    <section
      aria-labelledby="enigma-circuit-heading"
      data-testid="enigma-circuit-visualizer"
      className="space-y-5 border-b border-archive-rule pb-10"
    >
      {/* Section Header */}
      <div className="space-y-1.5">
        <h2
          id="enigma-circuit-heading"
          className="font-display text-2xl sm:text-3xl font-medium text-archive-ink"
        >
          Inside the Mechanism: Live Electrical Signal Path
        </h2>
        <p className="text-sm text-archive-secondary leading-relaxed max-w-[68ch]">
          Every keypress mechanically advances the rotors before closing a 9-stage circuit
          through the Steckerbrett plugboard, three scrambled rotors, the Umkehrwalze reflector,
          and back to the lampboard.
        </p>
      </div>

      {/* Archival Technical Plate Container */}
      <div className="border border-archive-rule bg-archive-raised">
        {/* 1. Presets & Machine Controls Bar */}
        <div className="border-b border-archive-rule bg-archive-surface px-4 py-3.5 space-y-3.5">
          {/* Presets Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Historical Enigma presets">
              <span className="text-[11px] font-medium text-archive-muted mr-1">
                Presets:
              </span>
              {ENIGMA_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`px-2.5 py-1 text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                      selected
                        ? 'border-archive-prussian bg-archive-prussian text-archive-raised'
                        : 'border-archive-rule bg-archive-raised text-archive-ink hover:border-archive-ink'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleVerifyReciprocity}
                disabled={!result.ciphertext}
                title="Feed the ciphertext back into the machine with identical initial settings to recover the original plaintext"
                className="inline-flex items-center gap-1.5 border border-archive-prussian bg-archive-raised px-2.5 py-1 text-xs font-medium text-archive-prussian hover:bg-archive-prussian-tint disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Verify Reciprocity</span>
              </button>
              <button
                type="button"
                onClick={handleClearTape}
                disabled={!messageInput}
                className="inline-flex items-center gap-1 border border-archive-rule bg-archive-raised px-2.5 py-1 text-xs font-medium text-archive-secondary hover:border-archive-ink hover:text-archive-ink disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Rotor, Reflector & Plugboard Configuration Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 pt-2 border-t border-archive-rule-subtle">
            {/* Reflector */}
            <div className="lg:col-span-2 border border-archive-rule bg-archive-raised p-2.5 space-y-1.5">
              <label
                htmlFor="enigma-reflector-select"
                className="block text-[11px] font-medium text-archive-muted"
              >
                Reflector
              </label>
              <select
                id="enigma-reflector-select"
                value={config.reflector}
                onChange={(e) => handleReflectorChange(e.target.value as ReflectorId)}
                className="w-full border border-archive-rule bg-archive-paper px-2 py-1 font-mono text-xs text-archive-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                {REFLECTOR_IDS.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-archive-muted leading-tight">
                Fixed involution
              </p>
            </div>

            {/* 3 Rotors */}
            {rotorMeta.map(({ slot, label, ariaLabel }) => {
              const rotorId = config.rotors[slot];
              const spec = ROTOR_SPECS[rotorId];
              const startPos = config.positions[slot];
              const ringVal = config.rings[slot];
              const isStartAtNotch = startPos === spec.notchIndex;

              return (
                <div
                  key={label}
                  className="lg:col-span-2 border border-archive-rule bg-archive-raised p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-1 whitespace-nowrap">
                    <label
                      htmlFor={`enigma-rotor-${slot}`}
                      className="text-[11px] font-medium text-archive-muted"
                    >
                      {label}
                    </label>
                    <span
                      className={`font-mono text-[10px] ${
                        isStartAtNotch
                          ? 'font-semibold text-archive-vermilion'
                          : 'text-archive-muted'
                      }`}
                    >
                      Notch {spec.notch}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      id={`enigma-rotor-${slot}`}
                      aria-label={`${ariaLabel} wheel`}
                      value={rotorId}
                      onChange={(e) =>
                        handleRotorChange(slot, e.target.value as RotorId)
                      }
                      className="border border-archive-rule bg-archive-paper px-1.5 py-1 font-mono text-xs text-archive-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                    >
                      {ROTOR_IDS.map((id) => (
                        <option key={id} value={id}>
                          {id}
                        </option>
                      ))}
                    </select>

                    {/* Initial Window Letter Stepper */}
                    <div className="flex items-center border border-archive-rule bg-archive-paper">
                      <button
                        type="button"
                        aria-label={`Decrement ${ariaLabel} start position`}
                        onClick={() => handlePositionChange(slot, startPos - 1)}
                        className="px-1.5 py-1 text-xs text-archive-secondary hover:bg-archive-surface focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-archive-prussian"
                      >
                        −
                      </button>
                      <span
                        data-testid={`rotor-start-pos-${slot}`}
                        className="flex-1 text-center font-mono text-xs font-semibold text-archive-ink tabular-nums"
                      >
                        {indexToLetter(startPos)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increment ${ariaLabel} start position`}
                        onClick={() => handlePositionChange(slot, startPos + 1)}
                        className="px-1.5 py-1 text-xs text-archive-secondary hover:bg-archive-surface focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-archive-prussian"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Ring Setting */}
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <label
                      htmlFor={`enigma-ring-${slot}`}
                      className="text-archive-muted"
                    >
                      Ring:
                    </label>
                    <select
                      id={`enigma-ring-${slot}`}
                      aria-label={`${ariaLabel} ring setting`}
                      value={ringVal}
                      onChange={(e) =>
                        handleRingChange(slot, Number(e.target.value))
                      }
                      className="border border-archive-rule-subtle bg-archive-paper px-1 py-0.5 font-mono text-[10px] text-archive-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-archive-prussian"
                    >
                      {Array.from({ length: 26 }, (_, idx) => (
                        <option key={idx} value={idx}>
                          {ALPHABET[idx]} ({String(idx + 1).padStart(2, '0')})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}

            {/* Plugboard (Steckerbrett) */}
            <div className="sm:col-span-2 lg:col-span-4 border border-archive-rule bg-archive-raised p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="enigma-plugboard-input"
                  className="text-[11px] font-medium text-archive-muted"
                >
                  Plugboard (Steckerbrett)
                </label>
                <span className="font-mono text-[10px] text-archive-muted tabular-nums">
                  {config.plugboard.length}/10 pairs
                </span>
              </div>
              <input
                id="enigma-plugboard-input"
                type="text"
                value={plugboardDraft}
                onChange={(e) => handlePlugboardChange(e.target.value)}
                placeholder="e.g. AB CD EF"
                aria-invalid={Boolean(plugboardError)}
                className="w-full border border-archive-rule bg-archive-paper px-2 py-1 font-mono text-xs text-archive-ink placeholder:text-archive-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              />
              {plugboardError ? (
                <p
                  role="alert"
                  className="text-[10px] text-archive-vermilion leading-tight"
                >
                  {plugboardError}
                </p>
              ) : (
                <p className="text-[10px] text-archive-muted leading-tight">
                  Space-separated letter pairs swapped on entry &amp; exit.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 2. Live Interactive SVG Circuit Schematic */}
        <div className="bg-archive-paper px-3 py-4 sm:px-5 sm:py-5 border-b border-archive-rule">
          {/* Active Step Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {activeTrace ? (
                <>
                  <span className="font-mono font-semibold text-archive-ink tabular-nums">
                    Step {activeTrace.stepIndex + 1} of {result.traces.length}
                  </span>
                  <span className="text-archive-muted" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono">
                    <span className="text-archive-prussian font-semibold">
                      Key {activeTrace.inputChar}
                    </span>
                    <span className="text-archive-muted mx-1.5">→</span>
                    <span className="text-archive-vermilion font-semibold">
                      Lamp {activeTrace.outputChar}
                    </span>
                  </span>
                  <span className="text-archive-muted" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-archive-secondary tabular-nums">
                    Rotors {positionsToString(activeTrace.positionsBefore)} →{' '}
                    <strong className="text-archive-ink">
                      {positionsToString(activeTrace.positionsAfter)}
                    </strong>
                  </span>
                  {activeTrace.wasDoubleStep && (
                    <span
                      data-testid="double-step-indicator"
                      className="border border-archive-vermilion bg-archive-vermilion-tint px-2 py-0.5 font-mono text-[11px] font-semibold text-archive-vermilion"
                    >
                      Double-Step Triggered
                    </span>
                  )}
                </>
              ) : (
                <span className="text-archive-muted italic">
                  Press any key below or type in the message tape to trace a live electrical circuit.
                </span>
              )}
            </div>

            {activeHopNumber !== null && (
              <button
                type="button"
                onClick={() => setActiveHopNumber(null)}
                className="text-[11px] font-medium text-archive-prussian hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                Show full path
              </button>
            )}
          </div>

          {/* Responsive SVG Wrapper */}
          <div className="overflow-x-auto -mx-1 px-1">
            <svg
              viewBox="0 0 940 356"
              role="img"
              aria-label={
                activeTrace
                  ? `Enigma electrical signal path for key ${activeTrace.inputChar} illuminating lamp ${activeTrace.outputChar} with rotors at ${positionsToString(activeTrace.positionsAfter)}`
                  : 'Enigma machine electrical schematic awaiting keypress'
              }
              className="w-full min-w-[680px] h-auto block select-none"
            >
              {/* Archival Plate Frame */}
              <rect
                x="1"
                y="1"
                width="938"
                height="354"
                fill="#FAF9F5"
                stroke="#D4CFC2"
                strokeWidth="1"
              />

              {/* Subtle Horizontal Drafting Rules */}
              <line x1="16" y1="126" x2="924" y2="126" stroke="#E3DFD3" strokeWidth="0.75" strokeDasharray="3 4" />
              <line x1="16" y1="210" x2="924" y2="210" stroke="#D4CFC2" strokeWidth="0.75" strokeDasharray="2 4" />
              <line x1="16" y1="296" x2="924" y2="296" stroke="#E3DFD3" strokeWidth="0.75" strokeDasharray="3 4" />

              {/* Top Plate Direction Header (above column housings, never obscured) */}
              <text
                x="24"
                y="21"
                fill="#5F6670"
                fontSize="9.5"
                fontFamily="var(--font-mono), monospace"
                letterSpacing="0.04em"
              >
                PLATE I · ENIGMA I / M3 CIRCUIT SCHEMATIC
              </text>
              <text
                x="916"
                y="21"
                textAnchor="end"
                fontSize="9.5"
                fontFamily="var(--font-mono), monospace"
                fontWeight="600"
              >
                <tspan fill="#1B3B6F">← FORWARD (KEY TO REFLECTOR)</tspan>
                <tspan fill="#5F6670">  ·  </tspan>
                <tspan fill="#A82E24">RETURN (REFLECTOR TO LAMP) →</tspan>
              </text>

              {/* Column 1: Reflector */}
              <g>
                <rect
                  x={COL.reflector.x}
                  y={BOX_TOP}
                  width={COL.reflector.w}
                  height={BOX_HEIGHT}
                  fill={activeHopNumber === 5 ? '#F8EAE8' : '#F6F4EE'}
                  stroke={activeHopNumber === 5 ? '#A82E24' : '#B7B1A2'}
                  strokeWidth={activeHopNumber === 5 ? '1.5' : '1'}
                />
                <text
                  x={COL.reflector.cx}
                  y={BOX_TOP + 18}
                  textAnchor="middle"
                  fill="#5F6670"
                  fontSize="9.5"
                  fontFamily="var(--font-sans), sans-serif"
                  fontWeight="600"
                  letterSpacing="0.06em"
                >
                  REFLECTOR
                </text>
                <text
                  x={COL.reflector.cx}
                  y={BOX_TOP + 38}
                  textAnchor="middle"
                  fill="#14161A"
                  fontSize="13"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="600"
                >
                  {config.reflector}
                </text>
                <text
                  x={COL.reflector.cx}
                  y={BOX_TOP + 54}
                  textAnchor="middle"
                  fill="#5F6670"
                  fontSize="9"
                  fontFamily="var(--font-mono), monospace"
                >
                  U(x) ≠ x
                </text>
              </g>

              {/* Columns 2–4: Left, Middle, Right Rotors */}
              {rotorMeta.map(({ slot, short, col }) => {
                const rotorId = config.rotors[slot];
                const spec = ROTOR_SPECS[rotorId];
                const pos = displayedPositions[slot];
                const atNotch = pos === spec.notchIndex;
                const didStep = activeTrace ? activeTrace.stepped[slot] : false;
                const isDouble = Boolean(activeTrace?.wasDoubleStep && slot === 1);
                const fwdHopNum = slot === 2 ? 2 : slot === 1 ? 3 : 4;
                const revHopNum = slot === 0 ? 6 : slot === 1 ? 7 : 8;
                const isStageFocused =
                  activeHopNumber === fwdHopNum || activeHopNumber === revHopNum;

                return (
                  <g key={short}>
                    <rect
                      x={col.x}
                      y={BOX_TOP}
                      width={col.w}
                      height={BOX_HEIGHT}
                      fill={
                        activeHopNumber === fwdHopNum
                          ? '#E8EEF6'
                          : activeHopNumber === revHopNum
                            ? '#F8EAE8'
                            : '#F6F4EE'
                      }
                      stroke={
                        isStageFocused
                          ? activeHopNumber === fwdHopNum
                            ? '#1B3B6F'
                            : '#A82E24'
                          : '#B7B1A2'
                      }
                      strokeWidth={isStageFocused ? '1.5' : '1'}
                    />

                    {/* Rotor Title */}
                    <text
                      x={col.cx}
                      y={BOX_TOP + 18}
                      textAnchor="middle"
                      fill="#5F6670"
                      fontSize="9.5"
                      fontFamily="var(--font-sans), sans-serif"
                      fontWeight="600"
                      letterSpacing="0.06em"
                    >
                      {slot === 0 ? 'LEFT' : slot === 1 ? 'MIDDLE' : 'RIGHT'} · {rotorId}
                    </text>

                    {/* Mechanical Window Box */}
                    <rect
                      x={col.cx - 22}
                      y={BOX_TOP + 26}
                      width="44"
                      height="30"
                      fill="#FAF9F5"
                      stroke={didStep ? '#1B3B6F' : '#14161A'}
                      strokeWidth={didStep ? '1.5' : '1'}
                    />
                    <text
                      x={col.cx}
                      y={BOX_TOP + 47}
                      textAnchor="middle"
                      fill="#14161A"
                      fontSize="16"
                      fontFamily="var(--font-mono), monospace"
                      fontWeight="700"
                    >
                      {indexToLetter(pos)}
                    </text>

                    {/* Notch & Step Sub-caption */}
                    <text
                      x={col.cx}
                      y={BOX_TOP + 70}
                      textAnchor="middle"
                      fill={isDouble || atNotch ? '#A82E24' : '#5F6670'}
                      fontSize="9"
                      fontFamily="var(--font-mono), monospace"
                      fontWeight={isDouble || atNotch ? '600' : '400'}
                    >
                      {isDouble
                        ? `2× STEP · NOTCH ${spec.notch}`
                        : atNotch
                          ? `AT NOTCH ${spec.notch}`
                          : `RING ${indexToLetter(config.rings[slot])} · NOTCH ${spec.notch}`}
                    </text>

                    {/* Subtle Internal Rotor Drum Lines */}
                    {[0, 1, 2, 3, 4].map((tick) => (
                      <line
                        key={tick}
                        x1={col.x + 12}
                        y1={142 + tick * 34}
                        x2={col.x + col.w - 12}
                        y2={142 + tick * 34}
                        stroke="#E3DFD3"
                        strokeWidth="0.6"
                      />
                    ))}
                  </g>
                );
              })}

              {/* Column 5: Plugboard */}
              <g>
                <rect
                  x={COL.plugboard.x}
                  y={BOX_TOP}
                  width={COL.plugboard.w}
                  height={BOX_HEIGHT}
                  fill={
                    activeHopNumber === 1
                      ? '#E8EEF6'
                      : activeHopNumber === 9
                        ? '#F8EAE8'
                        : '#F6F4EE'
                  }
                  stroke={
                    activeHopNumber === 1
                      ? '#1B3B6F'
                      : activeHopNumber === 9
                        ? '#A82E24'
                        : '#B7B1A2'
                  }
                  strokeWidth={
                    activeHopNumber === 1 || activeHopNumber === 9 ? '1.5' : '1'
                  }
                />
                <text
                  x={COL.plugboard.cx}
                  y={BOX_TOP + 18}
                  textAnchor="middle"
                  fill="#5F6670"
                  fontSize="9.5"
                  fontFamily="var(--font-sans), sans-serif"
                  fontWeight="600"
                  letterSpacing="0.06em"
                >
                  PLUGBOARD
                </text>
                <text
                  x={COL.plugboard.cx}
                  y={BOX_TOP + 38}
                  textAnchor="middle"
                  fill="#14161A"
                  fontSize="11.5"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="600"
                >
                  Steckerbrett
                </text>
                <text
                  x={COL.plugboard.cx}
                  y={BOX_TOP + 54}
                  textAnchor="middle"
                  fill="#5F6670"
                  fontSize="9"
                  fontFamily="var(--font-mono), monospace"
                >
                  {config.plugboard.length === 0
                    ? 'Direct (0 cables)'
                    : `${config.plugboard.length} cable${config.plugboard.length === 1 ? '' : 's'} active`}
                </text>
              </g>

              {/* Column 6: Keyboard & Lampboard Terminal */}
              <g>
                <rect
                  x={COL.terminal.x}
                  y={BOX_TOP}
                  width={COL.terminal.w}
                  height={BOX_HEIGHT}
                  fill="#ECE9E0"
                  stroke="#B7B1A2"
                  strokeWidth="1"
                />
                <text
                  x={COL.terminal.cx}
                  y={BOX_TOP + 18}
                  textAnchor="middle"
                  fill="#5F6670"
                  fontSize="9.5"
                  fontFamily="var(--font-sans), sans-serif"
                  fontWeight="600"
                  letterSpacing="0.06em"
                >
                  KEY / LAMP
                </text>
                <text
                  x={COL.terminal.cx}
                  y={BOX_TOP + 38}
                  textAnchor="middle"
                  fill="#1B3B6F"
                  fontSize="10"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="600"
                >
                  INPUT KEY
                </text>
                <text
                  x={COL.terminal.cx}
                  y={BOX_TOP + 272}
                  textAnchor="middle"
                  fill="#A82E24"
                  fontSize="10"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="600"
                >
                  LAMPBOARD
                </text>
              </g>

              {/* Live Signal Wires & Interactive Hop Nodes */}
              {svgPaths && (
                <g>
                  {/* Hop 1: Key -> Plugboard (In) -> Right Rotor entry */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(1)}
                    onMouseEnter={() => setActiveHopNumber(1)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 1 ? null : 1))
                    }
                  >
                    <path
                      d={`M ${COL.terminal.cx} ${svgPaths.keyY} L ${COL.plugboard.x + COL.plugboard.w} ${svgPaths.keyY} C ${COL.plugboard.cx + 16} ${svgPaths.keyY}, ${COL.plugboard.cx - 16} ${svgPaths.pbFwdOutY}, ${COL.plugboard.x} ${svgPaths.pbFwdOutY} L ${COL.rotorR.x + COL.rotorR.w} ${svgPaths.pbFwdOutY}`}
                      fill="none"
                      stroke="#1B3B6F"
                      strokeWidth={hopStrokeWidth(1)}
                    />
                    {/* Key Terminal Badge */}
                    <circle
                      cx={COL.terminal.cx}
                      cy={svgPaths.keyY}
                      r="16"
                      fill="#1B3B6F"
                    />
                    <text
                      x={COL.terminal.cx}
                      y={svgPaths.keyY + 5}
                      textAnchor="middle"
                      fill="#FAF9F5"
                      fontSize="14"
                      fontFamily="var(--font-mono), monospace"
                      fontWeight="700"
                    >
                      {svgPaths.h1.inputLetter}
                    </text>
                  </g>

                  {/* Hop 2: Right Rotor Forward */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(2)}
                    onMouseEnter={() => setActiveHopNumber(2)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 2 ? null : 2))
                    }
                  >
                    <path
                      d={`M ${COL.rotorR.x + COL.rotorR.w} ${svgPaths.pbFwdOutY} C ${COL.rotorR.cx + 22} ${svgPaths.pbFwdOutY}, ${COL.rotorR.cx - 22} ${svgPaths.rRFwdOutY}, ${COL.rotorR.x} ${svgPaths.rRFwdOutY} L ${COL.rotorM.x + COL.rotorM.w} ${svgPaths.rRFwdOutY}`}
                      fill="none"
                      stroke="#1B3B6F"
                      strokeWidth={hopStrokeWidth(2)}
                    />
                  </g>

                  {/* Hop 3: Middle Rotor Forward */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(3)}
                    onMouseEnter={() => setActiveHopNumber(3)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 3 ? null : 3))
                    }
                  >
                    <path
                      d={`M ${COL.rotorM.x + COL.rotorM.w} ${svgPaths.rRFwdOutY} C ${COL.rotorM.cx + 22} ${svgPaths.rRFwdOutY}, ${COL.rotorM.cx - 22} ${svgPaths.rMFwdOutY}, ${COL.rotorM.x} ${svgPaths.rMFwdOutY} L ${COL.rotorL.x + COL.rotorL.w} ${svgPaths.rMFwdOutY}`}
                      fill="none"
                      stroke="#1B3B6F"
                      strokeWidth={hopStrokeWidth(3)}
                    />
                  </g>

                  {/* Hop 4: Left Rotor Forward */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(4)}
                    onMouseEnter={() => setActiveHopNumber(4)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 4 ? null : 4))
                    }
                  >
                    <path
                      d={`M ${COL.rotorL.x + COL.rotorL.w} ${svgPaths.rMFwdOutY} C ${COL.rotorL.cx + 22} ${svgPaths.rMFwdOutY}, ${COL.rotorL.cx - 22} ${svgPaths.rLFwdOutY}, ${COL.rotorL.x} ${svgPaths.rLFwdOutY} L ${COL.reflector.x + COL.reflector.w} ${svgPaths.rLFwdOutY}`}
                      fill="none"
                      stroke="#1B3B6F"
                      strokeWidth={hopStrokeWidth(4)}
                    />
                  </g>

                  {/* Hop 5: Reflector U-Turn */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(5)}
                    onMouseEnter={() => setActiveHopNumber(5)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 5 ? null : 5))
                    }
                  >
                    {/* Upper half of U-turn (Prussian blue) */}
                    <path
                      d={`M ${COL.reflector.x + COL.reflector.w} ${svgPaths.rLFwdOutY} C ${COL.reflector.x + 28} ${svgPaths.rLFwdOutY}, ${COL.reflector.x + 28} ${(svgPaths.rLFwdOutY + svgPaths.refOutY) / 2}, ${COL.reflector.x + 56} ${(svgPaths.rLFwdOutY + svgPaths.refOutY) / 2}`}
                      fill="none"
                      stroke="#1B3B6F"
                      strokeWidth={hopStrokeWidth(5)}
                    />
                    {/* Lower half of U-turn (Vermilion) */}
                    <path
                      d={`M ${COL.reflector.x + 56} ${(svgPaths.rLFwdOutY + svgPaths.refOutY) / 2} C ${COL.reflector.x + 28} ${(svgPaths.rLFwdOutY + svgPaths.refOutY) / 2}, ${COL.reflector.x + 28} ${svgPaths.refOutY}, ${COL.reflector.x + COL.reflector.w} ${svgPaths.refOutY}`}
                      fill="none"
                      stroke="#A82E24"
                      strokeWidth={hopStrokeWidth(5)}
                    />
                    <rect
                      x={COL.reflector.cx - 26}
                      y={(svgPaths.rLFwdOutY + svgPaths.refOutY) / 2 - 11}
                      width="52"
                      height="22"
                      rx="11"
                      fill="#FAF9F5"
                      stroke="#A82E24"
                      strokeWidth="1.2"
                    />
                    <text
                      x={COL.reflector.cx}
                      y={(svgPaths.rLFwdOutY + svgPaths.refOutY) / 2 + 4}
                      textAnchor="middle"
                      fill="#14161A"
                      fontSize="10.5"
                      fontFamily="var(--font-mono), monospace"
                      fontWeight="700"
                    >
                      {svgPaths.h5.inputLetter}↔{svgPaths.h5.outputLetter}
                    </text>
                  </g>

                  {/* Hop 6: Left Rotor Return */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(6)}
                    onMouseEnter={() => setActiveHopNumber(6)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 6 ? null : 6))
                    }
                  >
                    <path
                      d={`M ${COL.reflector.x + COL.reflector.w} ${svgPaths.refOutY} L ${COL.rotorL.x} ${svgPaths.refOutY} C ${COL.rotorL.cx - 22} ${svgPaths.refOutY}, ${COL.rotorL.cx + 22} ${svgPaths.rLRevOutY}, ${COL.rotorL.x + COL.rotorL.w} ${svgPaths.rLRevOutY} L ${COL.rotorM.x} ${svgPaths.rLRevOutY}`}
                      fill="none"
                      stroke="#A82E24"
                      strokeWidth={hopStrokeWidth(6)}
                    />
                  </g>

                  {/* Hop 7: Middle Rotor Return */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(7)}
                    onMouseEnter={() => setActiveHopNumber(7)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 7 ? null : 7))
                    }
                  >
                    <path
                      d={`M ${COL.rotorM.x} ${svgPaths.rLRevOutY} C ${COL.rotorM.cx - 22} ${svgPaths.rLRevOutY}, ${COL.rotorM.cx + 22} ${svgPaths.rMRevOutY}, ${COL.rotorM.x + COL.rotorM.w} ${svgPaths.rMRevOutY} L ${COL.rotorR.x} ${svgPaths.rMRevOutY}`}
                      fill="none"
                      stroke="#A82E24"
                      strokeWidth={hopStrokeWidth(7)}
                    />
                  </g>

                  {/* Hop 8: Right Rotor Return */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(8)}
                    onMouseEnter={() => setActiveHopNumber(8)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 8 ? null : 8))
                    }
                  >
                    <path
                      d={`M ${COL.rotorR.x} ${svgPaths.rMRevOutY} C ${COL.rotorR.cx - 22} ${svgPaths.rMRevOutY}, ${COL.rotorR.cx + 22} ${svgPaths.rRRevOutY}, ${COL.rotorR.x + COL.rotorR.w} ${svgPaths.rRRevOutY} L ${COL.plugboard.x} ${svgPaths.rRRevOutY}`}
                      fill="none"
                      stroke="#A82E24"
                      strokeWidth={hopStrokeWidth(8)}
                    />
                  </g>

                  {/* Hop 9: Plugboard (Out) -> Lampboard */}
                  <g
                    className="cursor-pointer"
                    opacity={hopOpacity(9)}
                    onMouseEnter={() => setActiveHopNumber(9)}
                    onMouseLeave={() => setActiveHopNumber(null)}
                    onClick={() =>
                      setActiveHopNumber((prev) => (prev === 9 ? null : 9))
                    }
                  >
                    <path
                      d={`M ${COL.plugboard.x} ${svgPaths.rRRevOutY} C ${COL.plugboard.cx - 16} ${svgPaths.rRRevOutY}, ${COL.plugboard.cx + 16} ${svgPaths.lampY}, ${COL.plugboard.x + COL.plugboard.w} ${svgPaths.lampY} L ${COL.terminal.cx} ${svgPaths.lampY}`}
                      fill="none"
                      stroke="#A82E24"
                      strokeWidth={hopStrokeWidth(9)}
                    />
                    {/* Illuminated Lamp Terminal Badge */}
                    <circle
                      cx={COL.terminal.cx}
                      cy={svgPaths.lampY}
                      r="18"
                      fill="#F8EAE8"
                      stroke="#A82E24"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx={COL.terminal.cx}
                      cy={svgPaths.lampY}
                      r="14"
                      fill="#A82E24"
                    />
                    <text
                      x={COL.terminal.cx}
                      y={svgPaths.lampY + 5}
                      textAnchor="middle"
                      fill="#FAF9F5"
                      fontSize="14"
                      fontFamily="var(--font-mono), monospace"
                      fontWeight="700"
                    >
                      {svgPaths.h9.outputLetter}
                    </text>
                  </g>

                  {/* Intermediate Contact Letter Nodes (Forward — Prussian Blue) */}
                  {[
                    { x: 625, y: svgPaths.pbFwdOutY, letter: svgPaths.h1.outputLetter, hop: 1 },
                    { x: 467, y: svgPaths.rRFwdOutY, letter: svgPaths.h2.outputLetter, hop: 2 },
                    { x: 309, y: svgPaths.rMFwdOutY, letter: svgPaths.h3.outputLetter, hop: 3 },
                    { x: 151, y: svgPaths.rLFwdOutY, letter: svgPaths.h4.outputLetter, hop: 4 },
                  ].map((node) => (
                    <g
                      key={`fwd-node-${node.hop}`}
                      className="cursor-pointer"
                      opacity={hopOpacity(node.hop)}
                      onMouseEnter={() => setActiveHopNumber(node.hop)}
                      onMouseLeave={() => setActiveHopNumber(null)}
                      onClick={() =>
                        setActiveHopNumber((prev) =>
                          prev === node.hop ? null : node.hop
                        )
                      }
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="11.5"
                        fill="#FAF9F5"
                        stroke="#1B3B6F"
                        strokeWidth={activeHopNumber === node.hop ? '2.2' : '1.4'}
                      />
                      <text
                        x={node.x}
                        y={node.y + 4}
                        textAnchor="middle"
                        fill="#1B3B6F"
                        fontSize="11"
                        fontFamily="var(--font-mono), monospace"
                        fontWeight="700"
                      >
                        {node.letter}
                      </text>
                    </g>
                  ))}

                  {/* Intermediate Contact Letter Nodes (Return — Vermilion) */}
                  {[
                    { x: 151, y: svgPaths.refOutY, letter: svgPaths.h5.outputLetter, hop: 5 },
                    { x: 309, y: svgPaths.rLRevOutY, letter: svgPaths.h6.outputLetter, hop: 6 },
                    { x: 467, y: svgPaths.rMRevOutY, letter: svgPaths.h7.outputLetter, hop: 7 },
                    { x: 625, y: svgPaths.rRRevOutY, letter: svgPaths.h8.outputLetter, hop: 8 },
                  ].map((node) => (
                    <g
                      key={`rev-node-${node.hop}`}
                      className="cursor-pointer"
                      opacity={hopOpacity(node.hop)}
                      onMouseEnter={() => setActiveHopNumber(node.hop)}
                      onMouseLeave={() => setActiveHopNumber(null)}
                      onClick={() =>
                        setActiveHopNumber((prev) =>
                          prev === node.hop ? null : node.hop
                        )
                      }
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="11.5"
                        fill="#FAF9F5"
                        stroke="#A82E24"
                        strokeWidth={activeHopNumber === node.hop ? '2.2' : '1.4'}
                      />
                      <text
                        x={node.x}
                        y={node.y + 4}
                        textAnchor="middle"
                        fill="#A82E24"
                        fontSize="11"
                        fontFamily="var(--font-mono), monospace"
                        fontWeight="700"
                      >
                        {node.letter}
                      </text>
                    </g>
                  ))}
                </g>
              )}

              {/* Bottom Plate Legend */}
              <g>
                <circle cx="32" cy="338" r="4" fill="#1B3B6F" />
                <text
                  x="42"
                  y="341"
                  fill="#434952"
                  fontSize="10"
                  fontFamily="var(--font-sans), sans-serif"
                >
                  Forward current (Key → Reflector)
                </text>
                <circle cx="242" cy="338" r="4" fill="#A82E24" />
                <text
                  x="252"
                  y="341"
                  fill="#434952"
                  fontSize="10"
                  fontFamily="var(--font-sans), sans-serif"
                >
                  Return current (Reflector → Lampboard)
                </text>
                <text
                  x="916"
                  y="341"
                  textAnchor="end"
                  fill="#5F6670"
                  fontSize="10"
                  fontFamily="var(--font-sans), sans-serif"
                >
                  Hover or click any hop to isolate its transformation
                </text>
              </g>
            </svg>
          </div>

          {/* Mobile scroll cue */}
          <p className="sm:hidden text-[10px] font-mono text-archive-muted mt-1.5 text-right">
            Swipe schematic horizontally to inspect all 6 stages →
          </p>

          {/* 9-Hop Interactive Breadcrumb Strip & Detail Readout */}
          {activeTrace && (
            <div className="mt-4 space-y-2.5">
              <div
                role="group"
                aria-label="9-hop electrical signal stages"
                className="grid grid-cols-3 sm:grid-cols-9 gap-1"
              >
                {activeTrace.hops.map((hop) => {
                  const selected = activeHopNumber === hop.hopNumber;
                  const isReturn = hop.direction === 'return';
                  const isReflect = hop.direction === 'reflect';
                  return (
                    <button
                      key={hop.id}
                      type="button"
                      onMouseEnter={() => setActiveHopNumber(hop.hopNumber)}
                      onFocus={() => setActiveHopNumber(hop.hopNumber)}
                      onClick={() =>
                        setActiveHopNumber((prev) =>
                          prev === hop.hopNumber ? null : hop.hopNumber
                        )
                      }
                      aria-pressed={selected}
                      className={`px-1.5 py-1.5 border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                        selected
                          ? isReturn || isReflect
                            ? 'border-archive-vermilion bg-archive-vermilion text-archive-raised'
                            : 'border-archive-prussian bg-archive-prussian text-archive-raised'
                          : 'border-archive-rule bg-archive-raised text-archive-ink hover:border-archive-ink'
                      }`}
                    >
                      <div
                        className={`text-[9px] font-mono leading-none ${
                          selected ? 'opacity-85' : 'text-archive-muted'
                        }`}
                      >
                        {hop.hopNumber}. {hop.shortLabel}
                      </div>
                      <div
                        className={`font-mono text-xs font-semibold mt-1 leading-none ${
                          selected
                            ? 'text-archive-raised'
                            : isReturn || isReflect
                              ? 'text-archive-vermilion'
                              : 'text-archive-prussian'
                        }`}
                      >
                        {hop.inputLetter}→{hop.outputLetter}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div
                data-testid="enigma-hop-inspector"
                className="border border-archive-rule bg-archive-raised px-3.5 py-2.5 text-xs text-archive-secondary flex flex-wrap items-center justify-between gap-2"
              >
                {activeHop ? (
                  <div>
                    <span
                      className={`font-mono font-semibold mr-2 ${
                        activeHop.direction === 'forward'
                          ? 'text-archive-prussian'
                          : 'text-archive-vermilion'
                      }`}
                    >
                      Hop {activeHop.hopNumber}/9 · {activeHop.componentLabel}:
                    </span>
                    <span className="text-archive-ink">{activeHop.detail}</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-y-0.5">
                    <span className="font-mono font-semibold text-archive-ink mr-2">
                      Full 9-Hop Circuit:
                    </span>
                    <span className="font-mono text-archive-prussian">
                      {activeTrace.inputChar}
                    </span>
                    {activeTrace.hops.map((hop) => (
                      <span key={hop.id} className="font-mono whitespace-nowrap">
                        <span className="text-archive-muted mx-1">→</span>
                        <span
                          className={
                            hop.direction === 'forward'
                              ? 'text-archive-prussian'
                              : 'text-archive-vermilion'
                          }
                        >
                          {hop.outputLetter}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 3. Message Tape, Step-by-Step Replay & German QWERTZ Keyboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-archive-rule">
          {/* Left: Text Stream & Replay Tape */}
          <div className="lg:col-span-6 p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="enigma-plaintext-input"
                  className="block text-xs font-medium text-archive-ink"
                >
                  Message Input (A–Z)
                </label>
                <input
                  id="enigma-plaintext-input"
                  type="text"
                  value={messageInput}
                  onChange={(e) => handleMessageInputChange(e.target.value)}
                  placeholder="Type letters e.g. ENIGMA"
                  maxLength={40}
                  className="w-full border border-archive-rule bg-archive-paper px-3 py-2 font-mono text-sm uppercase tracking-wider text-archive-ink placeholder:text-archive-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                />
              </div>

              <div className="space-y-1">
                <span className="block text-xs font-medium text-archive-ink">
                  Ciphertext Output (5-Letter Groups)
                </span>
                <div
                  data-testid="enigma-ciphertext-output"
                  className="w-full border border-archive-rule bg-archive-surface px-3 py-2 font-mono text-sm font-semibold tracking-wider text-archive-vermilion min-h-[38px] tabular-nums break-all"
                >
                  {formatFiveGroups(result.ciphertext)}
                </div>
              </div>
            </div>

            {/* Interactive Character Tape */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-archive-secondary">
                  Message Tape — click any step to inspect its rotor state
                </span>
                {result.traces.length > 0 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Previous character step"
                      disabled={clampedStepIndex <= 0}
                      onClick={() => {
                        setSelectedStepIndex((i) => Math.max(0, i - 1));
                        setActiveHopNumber(null);
                      }}
                      className="border border-archive-rule bg-archive-paper p-1 text-archive-ink hover:border-archive-ink disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next character step"
                      disabled={clampedStepIndex >= result.traces.length - 1}
                      onClick={() => {
                        setSelectedStepIndex((i) =>
                          Math.min(result.traces.length - 1, i + 1)
                        );
                        setActiveHopNumber(null);
                      }}
                      className="border border-archive-rule bg-archive-paper p-1 text-archive-ink hover:border-archive-ink disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                    >
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {result.traces.length > 0 ? (
                <div
                  role="list"
                  aria-label="Enciphered message tape"
                  className="flex flex-wrap gap-1.5"
                >
                  {result.traces.map((trace) => {
                    const isSelected = trace.stepIndex === clampedStepIndex;
                    return (
                      <button
                        key={`${trace.stepIndex}-${trace.inputChar}`}
                        type="button"
                        role="listitem"
                        aria-current={isSelected ? 'step' : undefined}
                        onClick={() => {
                          setSelectedStepIndex(trace.stepIndex);
                          setActiveHopNumber(null);
                        }}
                        className={`min-w-[46px] px-2 py-1.5 border text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                          isSelected
                            ? 'border-archive-prussian bg-archive-prussian-tint'
                            : 'border-archive-rule bg-archive-paper hover:border-archive-ink'
                        }`}
                      >
                        <div className="font-mono text-xs leading-tight">
                          <span className="font-semibold text-archive-prussian">
                            {trace.inputChar}
                          </span>
                          <span className="text-archive-muted text-[10px] mx-0.5">
                            →
                          </span>
                          <span className="font-semibold text-archive-vermilion">
                            {trace.outputChar}
                          </span>
                        </div>
                        <div className="font-mono text-[9px] text-archive-muted tabular-nums mt-0.5">
                          {positionsToString(trace.positionsAfter)}
                        </div>
                        {trace.wasDoubleStep && (
                          <div className="font-mono text-[8px] font-semibold text-archive-vermilion leading-none mt-0.5">
                            2×
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="border border-dashed border-archive-rule bg-archive-paper px-3 py-4 text-xs text-archive-muted text-center">
                  Tape is empty — type above or press a key on the QWERTZ keyboard.
                </p>
              )}
            </div>
          </div>

          {/* Right: Interactive German QWERTZ Keyboard & Lampboard */}
          <div className="lg:col-span-6 p-4 sm:p-5 space-y-3 bg-archive-surface/40">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-archive-ink">
                Enigma I QWERTZ Keyboard &amp; Lampboard
              </span>
              <span className="text-[11px] font-mono text-archive-muted">
                <span className="text-archive-prussian font-semibold">■ Key</span>
                <span className="mx-1.5">/</span>
                <span className="text-archive-vermilion font-semibold">■ Lamp</span>
              </span>
            </div>

            <div className="space-y-2 py-1" role="group" aria-label="Enigma QWERTZ keyboard">
              {QWERTZ_ROWS.map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className="flex justify-center gap-1 sm:gap-1.5"
                >
                  {row.map((letter) => {
                    const isInput = activeTrace?.inputChar === letter;
                    const isLamp = activeTrace?.outputChar === letter;

                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => handleKeyPress(letter)}
                        aria-label={`Press Enigma key ${letter}`}
                        className={`w-8 h-9 sm:w-9 sm:h-10 rounded-full border font-mono text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                          isLamp
                            ? 'border-archive-vermilion bg-archive-vermilion text-archive-raised shadow-sm'
                            : isInput
                              ? 'border-archive-prussian bg-archive-prussian text-archive-raised'
                              : 'border-archive-rule bg-archive-raised text-archive-ink hover:border-archive-ink hover:bg-archive-paper'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <p className="text-[11px] text-archive-muted leading-relaxed">
              Notice that the Prussian blue input key and the vermilion illuminated lamp can
              never occupy the same position on any keypress.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Cryptanalytic Flaw Callout */}
      <aside
        aria-labelledby="enigma-self-encrypt-heading"
        data-testid="enigma-self-encrypt-callout"
        className="border border-archive-rule border-l-2 border-l-archive-vermilion bg-archive-surface px-5 py-4 space-y-2"
      >
        <h3
          id="enigma-self-encrypt-heading"
          className="font-display text-lg font-medium text-archive-ink"
        >
          Why Enigma Can Never Encrypt a Letter to Itself
        </h3>
        <p className="text-sm text-archive-secondary leading-relaxed max-w-[72ch]">
          Because the reflector (<em className="font-display">Umkehrwalze</em>) wires the 26
          contacts into 13 disjoint pairs (<span className="font-mono text-xs text-archive-ink">U(x) ≠ x</span>{' '}
          and <span className="font-mono text-xs text-archive-ink">U(U(x)) = x</span>), the
          forward and return passes are exact inverses:{' '}
          <span className="font-mono text-xs text-archive-prussian">
            E = T⁻¹ · U · T
          </span>{' '}
          where <span className="font-mono text-xs text-archive-ink">T = R_L · R_M · R_R · P</span>.
          If a letter ever mapped to itself (<span className="font-mono text-xs text-archive-ink">E(x) = x</span>),
          then <span className="font-mono text-xs text-archive-ink">U(T(x)) = T(x)</span> — impossible
          without a wire looping back onto its own contact. This made decryption effortless using
          the same machine settings, but handed Bletchley Park a decisive shortcut: analysts slid
          known-plaintext <em>cribs</em> (such as weather headers) across ciphertext and immediately
          discarded every position where a crib letter aligned with itself.
        </p>
      </aside>
    </section>
  );
}
