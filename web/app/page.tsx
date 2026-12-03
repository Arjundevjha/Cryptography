import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Box, Library, ShieldCheck, Compass, GraduationCap, Shield } from 'lucide-react';
import { EXHIBIT_CATALOG, WING_CATALOG, STATUE_CATALOG } from '@/src/data/exhibitCatalog';
import { LEARNING_PATHS } from '@/src/data/learningPaths';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

const FEATURED_IDS = ['caesar', 'enigma', 'diffie-hellman', 'aes'];

export default function Home() {
  const featured = FEATURED_IDS.map((id) => EXHIBIT_CATALOG.find((e) => e.id === id)).filter(
    (entry): entry is NonNullable<typeof entry> => Boolean(entry)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#090b10] text-stone-100">
      <SiteHeader activeRoute="home" />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Hero Section */}
        <section className="relative border-b border-amber-500/15 bg-gradient-to-b from-[#0e121b] via-[#090b10] to-[#090b10]">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 space-y-8">
            <div className="max-w-3xl space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] text-amber-400">
                <span aria-hidden="true">◈</span>
                <span>Living Digital Archive • {EXHIBIT_CATALOG.length} Interactive Exhibits</span>
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-wide text-stone-100 leading-tight">
                Cryptography Museum
              </h1>
              <p className="text-base sm:text-lg text-stone-300 leading-relaxed">
                Trace 2,500 years of secret writing—from Spartan scytales and WWII rotor machines
                to AES-GCM, elliptic curves, and post-quantum lattices. Choose fast, accessible 2D
                browsing or step inside the interactive 3D museum.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5">
              <Link
                href="/3d"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-semibold text-stone-950 shadow-lg shadow-amber-500/15 hover:bg-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Box className="w-4 h-4" aria-hidden="true" />
                <span>Explore in 3D</span>
              </Link>
              <Link
                href="/exhibits"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-[#12151f] px-6 py-3.5 text-sm font-semibold text-amber-200 hover:bg-amber-500/10 hover:border-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <Library className="w-4 h-4" aria-hidden="true" />
                <span>Browse Exhibits</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/learn"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-700 bg-[#12151f] px-6 py-3.5 text-sm font-semibold text-stone-100 hover:border-amber-400/50 hover:text-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <GraduationCap className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>Guided Learning ({LEARNING_PATHS.length} Paths)</span>
              </Link>
              <Link
                href="/protocols/tls-1-3"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-700 bg-[#12151f] px-6 py-3.5 text-sm font-semibold text-stone-100 hover:border-amber-400/50 hover:text-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <Shield className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>TLS 1.3 Walkthrough</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Museum Wings */}
        <section aria-labelledby="wings-heading" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 id="wings-heading" className="font-display text-2xl font-semibold text-stone-100">
                Three Curatorial Wings
              </h2>
              <p className="text-sm text-stone-400 mt-1">
                {EXHIBIT_CATALOG.length} cipher exhibits and {STATUE_CATALOG.length} Hall of Fame
                pioneers.
              </p>
            </div>
            <Link
              href="/exhibits"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1 py-0.5"
            >
              <span>View full catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {WING_CATALOG.map((wing) => {
              const count = EXHIBIT_CATALOG.filter((e) => e.category === wing.category).length;
              return (
                <Link
                  key={wing.id}
                  href={`/exhibits?category=${encodeURIComponent(wing.category)}`}
                  className="group rounded-2xl border border-amber-500/15 bg-[#11141d]/90 p-6 hover:border-amber-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-amber-300">
                    <span>{wing.category}</span>
                    <span>{count} exhibits</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
                    {wing.name}
                  </h3>
                  <p className="text-sm text-stone-400 leading-relaxed">{wing.description}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Exhibits */}
        <section aria-labelledby="featured-heading" className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 space-y-6">
          <h2 id="featured-heading" className="font-display text-2xl font-semibold text-stone-100">
            Featured Exhibits
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured.map((item) => (
              <Link
                key={item.id}
                href={`/exhibits/${item.slug}`}
                className="rounded-2xl border border-stone-800 bg-[#11141d] p-5 hover:border-amber-500/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-block text-[11px] font-mono text-amber-300">
                    {item.category}
                  </span>
                  <h3 className="font-display text-base font-semibold text-stone-100">
                    {item.name}
                  </h3>
                  <p className="text-xs text-stone-400 leading-relaxed">{item.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                  <span>Open briefing</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Educational Scope & Accessibility */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-stone-800 bg-[#11141d] p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-300">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-stone-100">
                  Verified Educational Demonstrations
                </h2>
              </div>
              <p className="text-sm text-stone-300 leading-relaxed">
                All interactive ciphers and attack labs run on bounded, synthetic inputs for
                learning and historical study. They are never intended for protecting real-world
                secrets.
              </p>
            </div>
            <div className="rounded-2xl border border-stone-800 bg-[#11141d] p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-300">
                <Compass className="w-4 h-4" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-stone-100">
                  Works Without WebGL
                </h2>
              </div>
              <p className="text-sm text-stone-300 leading-relaxed">
                The 2D catalogue and exhibit briefings load without 3D graphics or WebGL,
                supporting keyboard navigation, screen readers, and narrow mobile viewports.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
