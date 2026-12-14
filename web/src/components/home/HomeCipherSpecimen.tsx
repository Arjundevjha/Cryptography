'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

type SpecimenMode = 'caesar' | 'atbash' | 'vigenere';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function transformText(input: string, mode: SpecimenMode, shift: number, keyword: string): string {
  const cleanKey = keyword.toUpperCase().replace(/[^A-Z]/g, '') || 'KEY';
  let keyIdx = 0;

  return input
    .toUpperCase()
    .split('')
    .map((ch) => {
      const idx = ALPHABET.indexOf(ch);
      if (idx === -1) return ch;
      if (mode === 'caesar') {
        return ALPHABET[(idx + shift + 26) % 26];
      }
      if (mode === 'atbash') {
        return ALPHABET[25 - idx];
      }
      const kShift = ALPHABET.indexOf(cleanKey[keyIdx % cleanKey.length]);
      keyIdx += 1;
      return ALPHABET[(idx + kShift) % 26];
    })
    .join('');
}

const MODE_META: Record<SpecimenMode, { label: string; slug: string; notation: string }> = {
  caesar: { label: 'Caesar', slug: 'caesar', notation: 'E(x) = (x + k) mod 26' },
  atbash: { label: 'Atbash', slug: 'atbash', notation: 'E(x) = (25 − x) mod 26' },
  vigenere: { label: 'Vigenère', slug: 'vigenere', notation: 'E(xᵢ) = (xᵢ + kᵢ) mod 26' },
};

export function HomeCipherSpecimen() {
  const [mode, setMode] = useState<SpecimenMode>('caesar');
  const [plaintext, setPlaintext] = useState('ATTACK AT DAWN');
  const [shift, setShift] = useState(3);
  const [keyword, setKeyword] = useState('MUSEUM');

  const ciphertext = useMemo(
    () => transformText(plaintext, mode, shift, keyword),
    [plaintext, mode, shift, keyword]
  );

  const pairs = useMemo(() => {
    const src = plaintext.toUpperCase().slice(0, 14).split('');
    const dst = ciphertext.slice(0, 14).split('');
    return src.map((ch, i) => ({ plain: ch, cipher: dst[i] ?? ch }));
  }, [plaintext, ciphertext]);

  const meta = MODE_META[mode];

  return (
    <aside
      aria-label="Interactive cipher specimen"
      className="border border-archive-ink bg-archive-raised flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-3 border-b border-archive-rule px-4 py-2.5 bg-archive-surface">
        <span className="text-xs font-medium text-archive-ink">Live Cipher Specimen</span>
        <span className="font-mono text-[11px] text-archive-muted tabular-nums">
          {meta.notation}
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div
          role="tablist"
          aria-label="Cipher algorithm"
          className="grid grid-cols-3 border border-archive-rule bg-archive-paper"
        >
          {(['caesar', 'atbash', 'vigenere'] as const).map((key) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(key)}
                className={`py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian ${
                  active
                    ? 'bg-archive-ink text-archive-raised'
                    : 'text-archive-secondary hover:bg-archive-wash hover:text-archive-ink'
                }`}
              >
                {MODE_META[key].label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-archive-muted">
              Plaintext
            </span>
            <input
              type="text"
              value={plaintext}
              maxLength={32}
              onChange={(e) => setPlaintext(e.target.value)}
              className="w-full border border-archive-rule bg-archive-paper px-2.5 py-1.5 font-mono text-xs uppercase text-archive-ink focus:border-archive-prussian focus:outline-none focus:ring-1 focus:ring-archive-prussian"
              aria-label="Specimen plaintext"
            />
          </label>

          {mode === 'caesar' && (
            <label className="block space-y-1">
              <span className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-archive-muted">
                <span>Shift (k)</span>
                <span className="font-mono text-archive-ink tabular-nums">+{shift}</span>
              </span>
              <input
                type="range"
                min={1}
                max={25}
                value={shift}
                onChange={(e) => setShift(Number(e.target.value))}
                className="w-full mt-2 accent-archive-prussian"
                aria-label="Caesar shift value"
              />
            </label>
          )}

          {mode === 'vigenere' && (
            <label className="block space-y-1">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-archive-muted">
                Keyword
              </span>
              <input
                type="text"
                value={keyword}
                maxLength={12}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full border border-archive-rule bg-archive-paper px-2.5 py-1.5 font-mono text-xs uppercase text-archive-ink focus:border-archive-prussian focus:outline-none focus:ring-1 focus:ring-archive-prussian"
                aria-label="Vigenere keyword"
              />
            </label>
          )}

          {mode === 'atbash' && (
            <div className="space-y-1">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-archive-muted">
                Mapping
              </span>
              <p className="border border-archive-rule-subtle bg-archive-paper px-2.5 py-1.5 font-mono text-xs text-archive-secondary">
                A ↔ Z · B ↔ Y · M ↔ N
              </p>
            </div>
          )}
        </div>

        <div className="border border-archive-rule bg-archive-paper p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-archive-muted">
            <span className="uppercase tracking-wider font-medium">Ciphertext</span>
            <span className="font-mono tabular-nums">{ciphertext.length} chars</span>
          </div>
          <p
            className="font-mono text-sm font-medium tracking-[0.14em] text-archive-vermilion break-all"
            aria-live="polite"
          >
            {ciphertext || '—'}
          </p>
          <div className="pt-2 border-t border-archive-rule-subtle grid grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
            {pairs.map((pair, idx) => (
              <span
                key={`${idx}-${pair.plain}`}
                className="flex flex-col items-center py-0.5 border border-archive-rule-subtle bg-archive-raised font-mono text-[10px] leading-tight"
              >
                <span className="text-archive-muted">{pair.plain === ' ' ? '·' : pair.plain}</span>
                <span className="text-archive-prussian font-semibold">
                  {pair.cipher === ' ' ? '·' : pair.cipher}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-archive-rule px-4 py-2.5 bg-archive-surface text-xs">
        <span className="text-archive-muted">Synthetic client-side demonstration</span>
        <Link
          href={`/exhibits/${meta.slug}`}
          className="font-medium text-archive-prussian hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
        >
          Open {meta.label} exhibit →
        </Link>
      </div>
    </aside>
  );
}
