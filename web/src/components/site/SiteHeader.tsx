import Link from 'next/link';
import { Compass, Library, Box, GraduationCap, Shield } from 'lucide-react';

interface SiteHeaderProps {
  activeRoute?: 'home' | 'exhibits' | 'learn' | 'protocols' | '3d';
}

export function SiteHeader({ activeRoute = 'home' }: SiteHeaderProps) {
  const linkBase =
    'inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap';

  return (
    <header className="sticky top-0 z-40 border-b border-amber-500/15 bg-[#090b10]/90 backdrop-blur-xl">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-amber-400 focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-stone-950"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex flex-wrap max-w-6xl items-center justify-between gap-2 sm:gap-4 px-3 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-stone-100 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md px-1 min-w-0"
        >
          <span className="text-amber-400 text-base shrink-0" aria-hidden="true">
            ◈
          </span>
          <span className="font-display text-xs sm:text-base tracking-[0.12em] sm:tracking-[0.18em] uppercase font-semibold truncate">
            Cryptography Museum
          </span>
        </Link>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-1 sm:gap-2">
          <Link
            href="/"
            aria-current={activeRoute === 'home' ? 'page' : undefined}
            className={`${linkBase} ${
              activeRoute === 'home'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-stone-300 hover:text-stone-100 hover:bg-stone-800/60'
            }`}
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Overview</span>
          </Link>
          <Link
            href="/exhibits"
            aria-current={activeRoute === 'exhibits' ? 'page' : undefined}
            className={`${linkBase} ${
              activeRoute === 'exhibits'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-stone-300 hover:text-stone-100 hover:bg-stone-800/60'
            }`}
          >
            <Library className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exhibits</span>
          </Link>
          <Link
            href="/learn"
            aria-current={activeRoute === 'learn' ? 'page' : undefined}
            className={`${linkBase} ${
              activeRoute === 'learn'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-stone-300 hover:text-stone-100 hover:bg-stone-800/60'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Learn</span>
          </Link>
          <Link
            href="/protocols/tls-1-3"
            aria-current={activeRoute === 'protocols' ? 'page' : undefined}
            className={`${linkBase} ${
              activeRoute === 'protocols'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-stone-300 hover:text-stone-100 hover:bg-stone-800/60'
            }`}
          >
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>TLS 1.3</span>
          </Link>
          <Link
            href="/3d"
            aria-current={activeRoute === '3d' ? 'page' : undefined}
            className={`${linkBase} bg-amber-500 text-stone-950 hover:bg-amber-400 font-semibold`}
          >
            <Box className="w-3.5 h-3.5" aria-hidden="true" />
            <span>3D Museum</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
