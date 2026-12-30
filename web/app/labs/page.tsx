import React from 'react';
import type { Metadata } from 'next';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { CryptanalysisBench } from '@/src/components/labs/CryptanalysisBench';

export const metadata: Metadata = {
  title: 'Forensic Cryptanalysis Bench',
  description:
    'Interactive client-side cryptanalysis labs: break monoalphabetic substitution via frequency analysis and exploit stream cipher nonce reuse with a live crib dragger.',
  alternates: {
    canonical: '/labs',
  },
};

export default function CryptanalysisLabsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="labs" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-8 focus:outline-none"
      >
        <header className="border-b border-archive-ink pb-6 space-y-4">
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink leading-tight">
            Forensic Cryptanalysis Bench
          </h1>
          <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[68ch]">
            Break flawed cryptography directly in your browser. Inspect how statistical leakage
            unravels monoalphabetic substitution, then slide a guessed word across a reused
            stream-cipher nonce to watch two encrypted dispatches cancel each other into plain
            English.
          </p>

          <div
            data-testid="labs-educational-notice"
            className="border border-archive-rule bg-archive-surface px-4 py-3 text-xs text-archive-secondary leading-relaxed max-w-4xl"
          >
            <strong className="font-semibold text-archive-ink">Educational Scope:</strong> All
            dispatches, keys, and ciphertexts on this bench are deterministic synthetic exercises
            computed locally to illustrate classical and modern cryptographic failure modes.
          </div>
        </header>

        <CryptanalysisBench />
      </main>

      <SiteFooter />
    </div>
  );
}
