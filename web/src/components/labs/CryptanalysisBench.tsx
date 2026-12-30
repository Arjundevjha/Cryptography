'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FrequencyAnalysisLab } from '@/src/components/labs/FrequencyAnalysisLab';
import { CribDraggerLab } from '@/src/components/labs/CribDraggerLab';

type LabId = 'frequency' | 'crib-dragger';

const LAB_TABS: readonly {
  id: LabId;
  code: string;
  title: string;
  summary: string;
}[] = [
  {
    id: 'frequency',
    code: 'LAB 01',
    title: 'Frequency Analysis & Substitution Breaker',
    summary: 'Crack a monoalphabetic dispatch using letter distributions and repeated digrams.',
  },
  {
    id: 'crib-dragger',
    code: 'LAB 02',
    title: 'Stream Cipher Nonce-Reuse Crib Dragger',
    summary: 'Slide guessed words across C₁ ⊕ C₂ to break a reused ChaCha20 / AES-CTR keystream.',
  },
];

export function CryptanalysisBench() {
  const [activeLab, setActiveLab] = useState<LabId>('frequency');

  return (
    <div className="space-y-8">
      {/* Lab selector tabs */}
      <div
        role="tablist"
        aria-label="Forensic cryptanalysis labs"
        className="grid grid-cols-1 md:grid-cols-2 border border-archive-ink bg-archive-raised divide-y md:divide-y-0 md:divide-x divide-archive-ink"
      >
        {LAB_TABS.map((tab) => {
          const isActive = activeLab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveLab(tab.id)}
              className={`text-left p-4 sm:p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian ${
                isActive
                  ? 'bg-archive-prussian text-archive-raised'
                  : 'bg-archive-raised text-archive-ink hover:bg-archive-surface'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`font-mono text-[11px] tracking-wider ${
                    isActive ? 'text-archive-raised/80' : 'text-archive-muted'
                  }`}
                >
                  {tab.code}
                </span>
                {isActive && (
                  <span className="font-mono text-[11px] text-archive-raised/90">ACTIVE BENCH</span>
                )}
              </div>
              <div className="font-display text-lg sm:text-xl font-medium mt-1">{tab.title}</div>
              <p
                className={`text-xs mt-1 leading-relaxed ${
                  isActive ? 'text-archive-raised/85' : 'text-archive-secondary'
                }`}
              >
                {tab.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Lab Panel */}
      <div
        role="tabpanel"
        id={`panel-${activeLab}`}
        aria-labelledby={`tab-${activeLab}`}
      >
        {activeLab === 'frequency' ? <FrequencyAnalysisLab /> : <CribDraggerLab />}
      </div>

      {/* Related Museum Exhibits */}
      <section
        aria-labelledby="related-exhibits-heading"
        className="border-t border-archive-rule pt-6 space-y-3"
      >
        <h2
          id="related-exhibits-heading"
          className="font-display text-xl font-medium text-archive-ink"
        >
          Related Museum Exhibits
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-archive-rule bg-archive-raised divide-y sm:divide-y-0 sm:divide-x divide-archive-rule">
          <Link
            href="/exhibits/substitution"
            className="group p-4 hover:bg-archive-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian"
          >
            <div className="flex items-center justify-between text-sm font-semibold text-archive-ink group-hover:text-archive-prussian">
              <span>Monoalphabetic Substitution</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </div>
            <p className="text-xs text-archive-secondary mt-1 leading-relaxed">
              Al-Kindi&rsquo;s 9th-century frequency analysis and why 26! permutations still fall.
            </p>
          </Link>
          <Link
            href="/exhibits/otp-chacha20"
            className="group p-4 hover:bg-archive-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian"
          >
            <div className="flex items-center justify-between text-sm font-semibold text-archive-ink group-hover:text-archive-prussian">
              <span>One-Time Pad &amp; ChaCha20</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </div>
            <p className="text-xs text-archive-secondary mt-1 leading-relaxed">
              Perfect secrecy vs. stream keystream generation — and the strict never-reuse rule.
            </p>
          </Link>
          <Link
            href="/exhibits/aes-gcm"
            className="group p-4 hover:bg-archive-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian"
          >
            <div className="flex items-center justify-between text-sm font-semibold text-archive-ink group-hover:text-archive-prussian">
              <span>AES-GCM (AEAD)</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </div>
            <p className="text-xs text-archive-secondary mt-1 leading-relaxed">
              How counter-mode encryption pairs with GHASH authentication and why nonces must be unique.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
