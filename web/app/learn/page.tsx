import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, GraduationCap, CheckCircle2, BookOpen } from 'lucide-react';
import { LEARNING_PATHS } from '@/src/data/learningPaths';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';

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
    <div className="min-h-screen flex flex-col bg-[#090b10] text-stone-100">
      <SiteHeader activeRoute="learn" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-10 focus:outline-none"
      >
        <header className="space-y-4 max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] text-amber-400">
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>Guided Curriculum • {LEARNING_PATHS.length} Curated Paths</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-wide text-stone-100">
            Guided Learning Paths
          </h1>
          <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
            Step through curated sequences of exhibits with measurable learning objectives, worked
            examples, and formative checks—no WebGL or user account required.
          </p>
        </header>

        <section aria-label="Learning Paths" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {LEARNING_PATHS.map((path, index) => (
            <article
              key={path.slug}
              className="flex flex-col justify-between rounded-2xl border border-amber-500/15 bg-[#11141d] p-6 space-y-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-amber-300 capitalize">
                    {path.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-stone-400">
                    <Clock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>~{path.estimatedMinutes} min</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-stone-400">
                    Path {index + 1} • {path.steps.length} steps
                  </p>
                  <h2 className="font-display text-xl font-semibold text-stone-100">
                    {path.title}
                  </h2>
                  <p className="text-xs text-amber-200/80">{path.subtitle}</p>
                </div>

                <p className="text-sm text-stone-300 leading-relaxed">{path.description}</p>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>Prerequisites</span>
                  </h3>
                  <ul className="space-y-1 text-xs text-stone-300 list-disc list-inside">
                    {path.prerequisites.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>What you will learn</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-stone-300">
                    {path.learningOutcomes.map((outcome) => (
                      <li key={outcome} className="flex items-start gap-2">
                        <span className="text-amber-400 mt-0.5" aria-hidden="true">
                          •
                        </span>
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 border-t border-stone-800/80">
                <Link
                  href={`/learn/${path.slug}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span>Start Path</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
