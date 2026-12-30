'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  NONCE_REUSE_CASES,
  byteToHex,
  dragCribAtOffset,
  scanCribOffsets,
} from '@/src/lib/cryptanalysis';

type TargetMessage = 1 | 2;

export function CribDraggerLab() {
  const [caseId, setCaseId] = useState<string>(NONCE_REUSE_CASES[0].id);
  const [crib, setCrib] = useState<string>(NONCE_REUSE_CASES[0].suggestedCribs[0]);
  const [targetMessage, setTargetMessage] = useState<TargetMessage>(1);
  const [offset, setOffset] = useState<number>(0);
  const [lockedP1, setLockedP1] = useState<Record<number, string>>({});
  const [lockedP2, setLockedP2] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<boolean>(false);

  const activeCase = useMemo(
    () => NONCE_REUSE_CASES.find((c) => c.id === caseId) ?? NONCE_REUSE_CASES[0],
    [caseId]
  );

  const maxOffset = Math.max(0, activeCase.xorStream.length - Math.max(1, crib.length));
  const safeOffset = Math.min(Math.max(0, offset), maxOffset);

  const dragResult = useMemo(
    () => dragCribAtOffset(activeCase.xorStream, crib, safeOffset),
    [activeCase.xorStream, crib, safeOffset]
  );

  const topHits = useMemo(
    () => scanCribOffsets(activeCase.xorStream, crib, 5),
    [activeCase.xorStream, crib]
  );

  const handleSelectCase = (nextId: string) => {
    const nextCase = NONCE_REUSE_CASES.find((c) => c.id === nextId) ?? NONCE_REUSE_CASES[0];
    setCaseId(nextCase.id);
    setCrib(nextCase.suggestedCribs[0]);
    setTargetMessage(1);
    setOffset(0);
    setLockedP1({});
    setLockedP2({});
    setRevealed(false);
  };

  const handleLockCrib = () => {
    if (!crib || dragResult.bytes.length === 0) return;
    const nextP1 = { ...lockedP1 };
    const nextP2 = { ...lockedP2 };

    for (const b of dragResult.bytes) {
      if (targetMessage === 1) {
        nextP1[b.index] = b.cribChar;
        if (b.printable) nextP2[b.index] = b.recoveredChar;
      } else {
        nextP2[b.index] = b.cribChar;
        if (b.printable) nextP1[b.index] = b.recoveredChar;
      }
    }

    setLockedP1(nextP1);
    setLockedP2(nextP2);
  };

  const handleRevealAll = () => {
    const nextP1: Record<number, string> = {};
    const nextP2: Record<number, string> = {};
    for (let i = 0; i < activeCase.plaintext1.length; i++) {
      nextP1[i] = activeCase.plaintext1[i];
      nextP2[i] = activeCase.plaintext2[i];
    }
    setLockedP1(nextP1);
    setLockedP2(nextP2);
    setRevealed(true);
  };

  const handleClearLocks = () => {
    setLockedP1({});
    setLockedP2({});
    setRevealed(false);
  };

  const lockedCount = Object.keys(lockedP1).length;
  const totalBytes = activeCase.xorStream.length;
  const oppositeMessage: TargetMessage = targetMessage === 1 ? 2 : 1;

  return (
    <div className="space-y-8" data-testid="crib-dragger-lab">
      {/* Case selector + mathematical equation */}
      <div className="border border-archive-rule bg-archive-raised p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {NONCE_REUSE_CASES.map((item) => {
                const active = item.id === activeCase.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectCase(item.id)}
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
            <p className="text-xs text-archive-secondary leading-relaxed max-w-[72ch]">
              {activeCase.scenario}
            </p>
          </div>

          <div className="border border-archive-vermilion bg-archive-vermilion-tint px-3.5 py-2.5 shrink-0 space-y-0.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-archive-vermilion">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              NONCE COLLISION DETECTED
            </div>
            <div className="font-mono text-xs text-archive-ink tabular-nums">
              Nonce: 0x{activeCase.nonceHex}
            </div>
          </div>
        </div>

        {/* Equation strip */}
        <div className="border-t border-archive-rule-subtle pt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="text-archive-ink">
            C₁ ⊕ C₂ = (P₁ ⊕ K) ⊕ (P₂ ⊕ K) ={' '}
            <strong className="text-archive-prussian">P₁ ⊕ P₂</strong>
          </div>
          <div className="text-archive-secondary">
            Guessing crib in P<sub>{targetMessage}</sub> yields{' '}
            <strong className="text-archive-verdigris">
              (P₁ ⊕ P₂) ⊕ crib = P<sub>{oppositeMessage}</sub>
            </strong>
          </div>
        </div>
      </div>

      {/* Interactive Crib Input & Offset Controls */}
      <section aria-labelledby="crib-controls-heading" className="border border-archive-ink bg-archive-raised p-4 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 flex-1 max-w-md">
            <label
              htmlFor="crib-input"
              id="crib-controls-heading"
              className="block text-xs font-semibold text-archive-ink"
            >
              Guessed Word or Phrase (&ldquo;Crib&rdquo;)
            </label>
            <input
              id="crib-input"
              data-testid="crib-input"
              type="text"
              value={crib}
              maxLength={totalBytes}
              onChange={(e) => {
                setCrib(e.target.value);
                setOffset((prev) =>
                  Math.min(prev, Math.max(0, totalBytes - Math.max(1, e.target.value.length)))
                );
              }}
              placeholder="e.g. ATTACK or  THE "
              className="w-full border border-archive-ink bg-archive-paper px-3 py-2 font-mono text-sm text-archive-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-archive-ink">
              Assume Crib Belongs To
            </span>
            <div
              role="group"
              aria-label="Target message for crib"
              className="inline-flex border border-archive-rule bg-archive-paper"
            >
              <button
                type="button"
                aria-pressed={targetMessage === 1}
                onClick={() => setTargetMessage(1)}
                className={`px-3 py-2 text-xs font-medium transition-colors ${
                  targetMessage === 1
                    ? 'bg-archive-prussian text-archive-raised'
                    : 'text-archive-secondary hover:text-archive-ink'
                }`}
              >
                Message 1 (P₁)
              </button>
              <button
                type="button"
                aria-pressed={targetMessage === 2}
                onClick={() => setTargetMessage(2)}
                className={`px-3 py-2 text-xs font-medium transition-colors ${
                  targetMessage === 2
                    ? 'bg-archive-prussian text-archive-raised'
                    : 'text-archive-secondary hover:text-archive-ink'
                }`}
              >
                Message 2 (P₂)
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLockCrib}
            disabled={!crib}
            data-testid="lock-crib-button"
            className="inline-flex items-center justify-center gap-1.5 border border-archive-verdigris bg-archive-verdigris px-4 py-2 text-xs font-medium text-archive-raised hover:bg-archive-ink hover:border-archive-ink disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Lock Crib at Offset {safeOffset}
          </button>
        </div>

        {/* Starter crib chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-archive-muted mr-1">Try a crib:</span>
          {activeCase.suggestedCribs.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setCrib(sample);
                const hits = scanCribOffsets(activeCase.xorStream, sample, 1);
                if (hits.length > 0) setOffset(hits[0].offset);
              }}
              className={`border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
                crib === sample
                  ? 'border-archive-prussian bg-archive-prussian-tint text-archive-prussian font-semibold'
                  : 'border-archive-rule bg-archive-paper text-archive-secondary hover:border-archive-ink hover:text-archive-ink'
              }`}
            >
              &ldquo;{sample}&rdquo;
            </button>
          ))}
        </div>

        {/* Offset slider */}
        <div className="space-y-2 border-t border-archive-rule-subtle pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="crib-offset-slider"
              className="text-xs font-mono font-medium text-archive-ink tabular-nums"
            >
              Byte Offset: <strong>{safeOffset}</strong> / {maxOffset} (bytes {safeOffset}–
              {safeOffset + Math.max(0, crib.length - 1)})
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Slide crib left"
                disabled={safeOffset <= 0}
                onClick={() => setOffset((v) => Math.max(0, v - 1))}
                className="border border-archive-rule bg-archive-paper p-1 text-archive-ink hover:border-archive-ink disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Slide crib right"
                disabled={safeOffset >= maxOffset}
                onClick={() => setOffset((v) => Math.min(maxOffset, v + 1))}
                className="border border-archive-rule bg-archive-paper p-1 text-archive-ink hover:border-archive-ink disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <input
            id="crib-offset-slider"
            data-testid="crib-offset-slider"
            type="range"
            min={0}
            max={maxOffset}
            value={safeOffset}
            onChange={(e) => setOffset(Number(e.target.value))}
            className="w-full accent-archive-prussian cursor-pointer"
          />
        </div>

        {/* Live XOR Result Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 border-t border-archive-rule-subtle pt-4">
          <div className="lg:col-span-2 border border-archive-rule bg-archive-paper p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-archive-ink">
                Recovered Slice in Message {oppositeMessage} (P<sub>{oppositeMessage}</sub>)
              </span>
              <span
                data-testid="crib-plausibility-badge"
                className={`px-2 py-0.5 font-mono text-[11px] font-medium border ${
                  dragResult.isPlausible
                    ? 'border-archive-verdigris bg-archive-verdigris-tint text-archive-verdigris'
                    : 'border-archive-vermilion bg-archive-vermilion-tint text-archive-vermilion'
                }`}
              >
                {dragResult.isPlausible
                  ? `Readable English (${dragResult.plausibilityScore}%)`
                  : `Garbled / Non-ASCII (${dragResult.plausibilityScore}%)`}
              </span>
            </div>

            {dragResult.bytes.length > 0 ? (
              <div className="overflow-x-auto pb-1">
                <div className="inline-flex gap-1" data-testid="crib-recovered-window">
                  {dragResult.bytes.map((b) => (
                    <div
                      key={b.index}
                      className="w-11 shrink-0 border border-archive-rule bg-archive-raised text-center font-mono"
                    >
                      <div className="text-[10px] text-archive-muted border-b border-archive-rule-subtle py-0.5 tabular-nums">
                        [{b.index}]
                      </div>
                      <div className="text-[11px] text-archive-secondary py-0.5 tabular-nums">
                        {byteToHex(b.xorByte)}
                      </div>
                      <div className="text-xs text-archive-prussian bg-archive-prussian-tint py-0.5 font-semibold">
                        {b.cribChar === ' ' ? '␣' : b.cribChar}
                      </div>
                      <div
                        className={`text-sm py-1 font-bold ${
                          b.printable
                            ? 'text-archive-verdigris bg-archive-verdigris-tint'
                            : 'text-archive-vermilion bg-archive-vermilion-tint'
                        }`}
                        title={`0x${byteToHex(b.recoveredByte)}`}
                      >
                        {b.printable ? (b.recoveredChar === ' ' ? '␣' : b.recoveredChar) : '·'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-archive-muted">
                Enter a crib above to XOR against C₁ ⊕ C₂.
              </p>
            )}

            <div className="text-xs font-mono text-archive-secondary">
              Decoded text:{' '}
              <strong
                data-testid="crib-recovered-text"
                className={
                  dragResult.isPlausible ? 'text-archive-verdigris' : 'text-archive-vermilion'
                }
              >
                &ldquo;{dragResult.recoveredText}&rdquo;
              </strong>
            </div>
          </div>

          {/* Top candidate offsets */}
          <div className="border border-archive-rule bg-archive-paper p-4 space-y-2.5">
            <span className="block text-xs font-semibold text-archive-ink">
              Top Candidate Offsets for &ldquo;{crib}&rdquo;
            </span>
            <ul className="space-y-1.5">
              {topHits.map((hit) => {
                const isCurrent = hit.offset === safeOffset;
                return (
                  <li key={hit.offset}>
                    <button
                      type="button"
                      onClick={() => setOffset(hit.offset)}
                      className={`w-full text-left px-2.5 py-1.5 border font-mono text-xs flex items-center justify-between gap-2 transition-colors ${
                        isCurrent
                          ? 'border-archive-prussian bg-archive-prussian-tint text-archive-prussian'
                          : 'border-archive-rule bg-archive-raised text-archive-ink hover:border-archive-ink'
                      }`}
                    >
                      <span className="tabular-nums text-archive-muted">@{hit.offset}</span>
                      <span
                        className={`truncate font-semibold ${
                          hit.isPlausible ? 'text-archive-verdigris' : 'text-archive-secondary'
                        }`}
                      >
                        &ldquo;{hit.recoveredText}&rdquo;
                      </span>
                      <span className="tabular-nums text-[11px] text-archive-muted">
                        {hit.plausibilityScore}%
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Dual Plaintext & Leaked Keystream Reconstruction */}
      <section aria-labelledby="reconstruction-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3
              id="reconstruction-heading"
              className="font-display text-xl font-medium text-archive-ink"
            >
              Intercept Reconstruction &amp; Leaked Keystream
            </h3>
            <p className="text-xs text-archive-secondary mt-0.5 tabular-nums">
              {lockedCount} of {totalBytes} bytes reconstructed across both messages. Click any byte
              column to jump the crib slider there.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRevealAll}
              className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-3 py-1.5 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {revealed ? 'Solution Revealed' : 'Reveal Both Plaintexts'}
            </button>
            <button
              type="button"
              onClick={handleClearLocks}
              className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-3 py-1.5 text-xs font-medium text-archive-secondary hover:border-archive-ink hover:text-archive-ink transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <div className="border border-archive-rule bg-archive-raised p-4 overflow-x-auto">
          <div className="min-w-[1160px] space-y-1.5 font-mono text-xs">
            {/* Message 1 row */}
            <div className="flex items-center gap-2">
              <span className="w-24 shrink-0 text-[11px] font-semibold text-archive-ink">
                Message 1 (P₁)
              </span>
              <div className="flex flex-1 gap-[2px]">
                {activeCase.xorStream.map((_, idx) => {
                  const inWindow = idx >= safeOffset && idx < safeOffset + crib.length;
                  const lockedChar = lockedP1[idx];
                  const liveChar =
                    inWindow && targetMessage === 1
                      ? crib[idx - safeOffset]
                      : inWindow && targetMessage === 2
                      ? dragResult.bytes[idx - safeOffset]?.recoveredChar
                      : null;
                  const display = lockedChar ?? liveChar ?? '·';
                  return (
                    <button
                      key={`p1-${idx}`}
                      type="button"
                      onClick={() => setOffset(Math.min(idx, maxOffset))}
                      className={`w-5 h-6 text-center leading-6 shrink-0 transition-colors ${
                        lockedChar
                          ? 'bg-archive-verdigris-tint text-archive-verdigris font-semibold'
                          : inWindow
                          ? 'bg-archive-prussian-tint text-archive-prussian font-semibold'
                          : 'bg-archive-paper text-archive-muted hover:bg-archive-surface'
                      }`}
                    >
                      {display === ' ' ? '␣' : display}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message 2 row */}
            <div className="flex items-center gap-2">
              <span className="w-24 shrink-0 text-[11px] font-semibold text-archive-ink">
                Message 2 (P₂)
              </span>
              <div className="flex flex-1 gap-[2px]">
                {activeCase.xorStream.map((_, idx) => {
                  const inWindow = idx >= safeOffset && idx < safeOffset + crib.length;
                  const lockedChar = lockedP2[idx];
                  const liveChar =
                    inWindow && targetMessage === 2
                      ? crib[idx - safeOffset]
                      : inWindow && targetMessage === 1
                      ? dragResult.bytes[idx - safeOffset]?.recoveredChar
                      : null;
                  const display = lockedChar ?? liveChar ?? '·';
                  return (
                    <button
                      key={`p2-${idx}`}
                      type="button"
                      onClick={() => setOffset(Math.min(idx, maxOffset))}
                      className={`w-5 h-6 text-center leading-6 shrink-0 transition-colors ${
                        lockedChar
                          ? 'bg-archive-verdigris-tint text-archive-verdigris font-semibold'
                          : inWindow
                          ? 'bg-archive-prussian-tint text-archive-prussian font-semibold'
                          : 'bg-archive-paper text-archive-muted hover:bg-archive-surface'
                      }`}
                    >
                      {display === ' ' ? '␣' : display}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* C1 XOR C2 hex row */}
            <div className="flex items-center gap-2 pt-1 border-t border-archive-rule-subtle">
              <span className="w-24 shrink-0 text-[11px] text-archive-muted">C₁ ⊕ C₂</span>
              <div className="flex flex-1 gap-[2px] text-[10px] tabular-nums">
                {activeCase.xorStream.map((b, idx) => {
                  const inWindow = idx >= safeOffset && idx < safeOffset + crib.length;
                  return (
                    <span
                      key={`xor-${idx}`}
                      className={`w-5 shrink-0 text-center py-0.5 ${
                        inWindow
                          ? 'bg-archive-prussian text-archive-raised font-semibold'
                          : 'text-archive-muted'
                      }`}
                    >
                      {byteToHex(b)}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Leaked Keystream K = C1 XOR P1 */}
            <div className="flex items-center gap-2">
              <span className="w-24 shrink-0 text-[11px] text-archive-vermilion font-medium">
                Leaked Key K
              </span>
              <div className="flex flex-1 gap-[2px] text-[10px] tabular-nums">
                {activeCase.ciphertext1.map((c1Byte, idx) => {
                  const p1Char = lockedP1[idx];
                  const leakedByte = p1Char ? (c1Byte ^ p1Char.charCodeAt(0)) & 0xff : null;
                  return (
                    <span
                      key={`k-${idx}`}
                      className={`w-5 shrink-0 text-center py-0.5 ${
                        leakedByte !== null
                          ? 'bg-archive-vermilion-tint text-archive-vermilion font-semibold'
                          : 'text-archive-rule'
                      }`}
                    >
                      {leakedByte !== null ? byteToHex(leakedByte) : '··'}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Footgun Takeaway */}
      <aside className="border-l-2 border-archive-vermilion bg-archive-surface p-4 sm:p-5 space-y-2.5">
        <h4 className="font-display text-lg font-medium text-archive-ink">
          Why Nonce Reuse Breaks ChaCha20, AES-CTR, and AES-GCM
        </h4>
        <p className="text-xs sm:text-sm text-archive-secondary leading-relaxed max-w-[75ch]">
          Every modern stream cipher (ChaCha20) and counter-mode block cipher (AES-CTR, AES-GCM)
          derives a pseudorandom keystream from <code className="font-mono text-archive-ink">(Key, Nonce)</code>{' '}
          and XORs it with plaintext. Reusing a nonce even once under the same key reduces
          256-bit security to the classical many-time pad above. In{' '}
          <strong className="text-archive-ink">AES-GCM</strong>, a single nonce collision is even
          worse: it leaks the internal GHASH authentication key, allowing an attacker to forge
          arbitrary future ciphertexts.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium">
          <Link
            href="/exhibits/otp-chacha20"
            className="inline-flex items-center gap-1 text-archive-prussian hover:underline"
          >
            OTP &amp; ChaCha20 Exhibit
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/exhibits/aes-gcm"
            className="inline-flex items-center gap-1 text-archive-prussian hover:underline"
          >
            AES-GCM Authenticated Encryption Exhibit
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </div>
  );
}
