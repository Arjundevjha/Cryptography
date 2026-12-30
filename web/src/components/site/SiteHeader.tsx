import Link from 'next/link';

interface SiteHeaderProps {
  activeRoute?: 'home' | 'exhibits' | 'learn' | 'protocols' | 'signal' | '3d';
}

export function SiteHeader({ activeRoute = 'home' }: SiteHeaderProps) {
  const linkBase =
    'relative px-2 sm:px-3 py-2 text-[13px] font-medium tracking-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-paper whitespace-nowrap';

  const navItemClass = (active: boolean) =>
    `${linkBase} ${
      active
        ? 'text-archive-ink font-semibold after:absolute after:inset-x-2 sm:after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-archive-prussian'
        : 'text-archive-secondary hover:text-archive-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-archive-rule bg-archive-paper/95 backdrop-blur-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-archive-prussian focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-archive-raised"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex flex-wrap max-w-6xl items-center justify-between gap-2 sm:gap-6 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex items-baseline gap-2.5 text-archive-ink hover:text-archive-prussian transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-paper min-w-0"
        >
          <span className="font-display text-lg sm:text-xl font-semibold tracking-tight truncate">
            Cryptography Museum
          </span>
        </Link>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-0.5 sm:gap-1">
          <Link
            href="/"
            aria-current={activeRoute === 'home' ? 'page' : undefined}
            className={navItemClass(activeRoute === 'home')}
          >
            Overview
          </Link>
          <Link
            href="/exhibits"
            aria-current={activeRoute === 'exhibits' ? 'page' : undefined}
            className={navItemClass(activeRoute === 'exhibits')}
          >
            Exhibits
          </Link>
          <Link
            href="/learn"
            aria-current={activeRoute === 'learn' ? 'page' : undefined}
            className={navItemClass(activeRoute === 'learn')}
          >
            Learn
          </Link>
          <Link
            href="/protocols/tls-1-3"
            aria-current={activeRoute === 'protocols' ? 'page' : undefined}
            className={navItemClass(activeRoute === 'protocols')}
          >
            TLS 1.3
          </Link>
          <Link
            href="/protocols/signal"
            aria-current={activeRoute === 'signal' ? 'page' : undefined}
            className={navItemClass(activeRoute === 'signal')}
          >
            Signal
          </Link>
          <Link
            href="/3d"
            aria-current={activeRoute === '3d' ? 'page' : undefined}
            className="ml-1 sm:ml-2 inline-flex items-center border border-archive-ink bg-archive-ink px-3 py-1.5 text-xs font-medium tracking-wide text-archive-raised hover:bg-archive-prussian hover:border-archive-prussian transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:ring-offset-2 focus-visible:ring-offset-archive-paper whitespace-nowrap"
          >
            3D Museum
          </Link>
        </nav>
      </div>
    </header>
  );
}
