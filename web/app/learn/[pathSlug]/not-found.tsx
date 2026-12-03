import Link from 'next/link';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import { LEARNING_PATHS } from '@/src/data/learningPaths';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';

export default function LearningPathNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#090b10] text-stone-100">
      <SiteHeader activeRoute="learn" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-16 text-center space-y-5 focus:outline-none"
      >
        <p className="text-xs font-mono uppercase tracking-[0.22em] text-amber-400">
          404 • Curriculum Gap
        </p>
        <h1 className="font-display text-3xl font-semibold text-stone-100">
          Learning Path Not Found
        </h1>
        <p className="text-sm text-stone-300 leading-relaxed">
          The requested guided learning path or lesson step could not be located. Choose from our{' '}
          {LEARNING_PATHS.length} curated paths or return to the museum overview.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/learn"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-semibold text-stone-950 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>Browse All Paths</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-stone-700 bg-[#11141d] px-5 py-2.5 text-xs font-semibold text-stone-200 hover:border-amber-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
