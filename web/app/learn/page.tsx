import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LEARNING_PATHS } from '@/src/data/learningPaths';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { PathCardProgress } from '@/src/components/learn/PathCardProgress';

export const metadata: Metadata = {
  title: 'Guided Learning Paths',
  description:
    'Follow structured, self-paced cryptography curricula from Spartan transposition rods and WWII Enigma to Diffie-Hellman, AES-GCM, and post-quantum key encapsulation.',
  alternates: {
    canonical: '/learn',
  },
};

export default function LearnCataloguePage() {
  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="learn" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-10 focus:outline-none"
      >
        <header className="border-b border-archive-ink pb-6 space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink">
            Guided Learning Paths
          </h1>
          <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[65ch]">
            {LEARNING_PATHS.length} structured curricula pairing archival exhibits with worked
            mathematical examples and formative checks. Progress is stored locally in your browser.
          </p>
        </header>

        <section
          aria-label="Learning Paths"
          className="grid grid-cols-1 lg:grid-cols-3 border border-archive-rule bg-archive-raised divide-y lg:divide-y-0 lg:divide-x divide-archive-rule"
        >
          {LEARNING_PATHS.map((path, index) => (
            <article key={path.slug} className="flex flex-col justify-between p-6 space-y-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-archive-rule-subtle pb-3 text-xs font-mono text-archive-muted tabular-nums">
                  <span className="text-archive-prussian font-sans font-medium capitalize">
                    {path.difficulty}
                  </span>
                  <span>
                    Path {index + 1} · {path.steps.length} steps · ~{path.estimatedMinutes} min
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-medium text-archive-ink leading-snug">
                    {path.title}
                  </h2>
                  <p className="font-display italic text-sm text-archive-secondary">
                    {path.subtitle}
                  </p>
                </div>

                <p className="text-sm text-archive-secondary leading-relaxed">{path.description}</p>

                <div className="space-y-2 border-t border-archive-rule-subtle pt-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-archive-muted">
                    Prerequisites
                  </h3>
                  <ul className="space-y-1 text-xs text-archive-secondary list-disc pl-4">
                    {path.prerequisites.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 border-t border-archive-rule-subtle pt-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-archive-muted">
                    What you will learn
                  </h3>
                  <ul className="space-y-1.5 text-xs text-archive-secondary list-disc pl-4">
                    {path.learningOutcomes.map((outcome) => (
                      <li key={outcome} className="leading-relaxed">
                        {outcome}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <PathCardProgress
                pathSlug={path.slug}
                pathTitle={path.title}
                stepSlugs={path.steps.map((step) => step.slug)}
              />
            </article>
          ))}
        </section>

        <section
          aria-labelledby="forensic-labs-callout-heading"
          className="border border-archive-rule bg-archive-raised p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="space-y-1 max-w-2xl">
            <h2
              id="forensic-labs-callout-heading"
              className="font-display text-xl font-medium text-archive-ink"
            >
              Ready to break ciphers hands-on?
            </h2>
            <p className="text-sm text-archive-secondary leading-relaxed">
              Visit the Forensic Cryptanalysis Bench to crack a monoalphabetic dispatch via letter
              frequency analysis and drag cribs across a reused stream-cipher nonce.
            </p>
          </div>
          <Link
            href="/labs"
            className="inline-flex items-center gap-2 shrink-0 bg-archive-prussian px-4 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-paper"
          >
            <span>Open Cryptanalysis Labs</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
