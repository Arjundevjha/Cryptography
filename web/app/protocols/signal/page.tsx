import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { SignalX3dhTimeline } from '@/src/components/protocols/SignalX3dhTimeline';
import { DoubleRatchetSimulator } from '@/src/components/protocols/DoubleRatchetSimulator';
import { SignalGlossaryAndReferences } from '@/src/components/protocols/SignalGlossaryAndReferences';

export const metadata: Metadata = {
  title: 'Signal Protocol Walkthrough',
  description:
    'Interactive X3DH asynchronous key agreement and Double Ratchet walkthrough with Forward Secrecy and Post-Compromise Security simulation—no WebGL or network requests.',
  alternates: {
    canonical: '/protocols/signal',
  },
};

export default function SignalProtocolPage() {
  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="signal" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-14 focus:outline-none"
      >
        <header className="border-b border-archive-ink pb-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-archive-muted">
            <Link
              href="/protocols"
              className="hover:text-archive-prussian hover:underline transition-colors"
            >
              Protocol Wing
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-archive-ink">Signal Protocol</span>
            <span aria-hidden="true">·</span>
            <Link
              href="/protocols/tls-1-3"
              className="text-archive-prussian hover:underline transition-colors"
            >
              Compare TLS 1.3
            </Link>
            <span aria-hidden="true">·</span>
            <a
              href="#double-ratchet-simulator-heading"
              className="text-archive-prussian hover:underline transition-colors"
            >
              Jump to Double Ratchet Simulator
            </a>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink leading-tight">
            Signal Protocol Walkthrough
          </h1>
          <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[68ch]">
            Trace how X3DH establishes an authenticated session asynchronously while the recipient
            is offline, and experiment with the Double Ratchet to see how per-message symmetric
            chains and turn-change Diffie-Hellman exchanges deliver both Forward Secrecy and
            Post-Compromise Security.
          </p>

          <div
            data-testid="signal-educational-notice"
            className="border border-archive-rule bg-archive-surface px-4 py-3 text-xs text-archive-secondary leading-relaxed max-w-4xl"
          >
            <strong className="font-semibold text-archive-vermilion">
              Educational Walkthrough Only:
            </strong>{' '}
            All keys, Diffie-Hellman outputs, and ratchet states shown below are deterministic,
            illustrative synthetic examples — not wire-compatible packets. No real Signal sessions
            or network requests are performed.
          </div>
        </header>

        <section aria-labelledby="x3dh-timeline-heading" className="space-y-6">
          <div className="border-b border-archive-rule pb-3 space-y-1">
            <h2
              id="x3dh-timeline-heading"
              className="font-display text-2xl sm:text-3xl font-medium text-archive-ink"
            >
              X3DH Handshake &amp; Ratchet Lifecycle
            </h2>
            <p className="text-sm text-archive-secondary">
              Step through all 6 stages — from Bob’s published prekey bundle and Alice’s 3–4 DH
              exchanges to HKDF derivation, Symmetric Ratcheting, DH Ratcheting, and AEAD framing.
            </p>
          </div>

          <SignalX3dhTimeline />
        </section>

        <section aria-labelledby="double-ratchet-simulator-heading" className="space-y-6">
          <div className="border-b border-archive-rule pb-3 space-y-1">
            <h2
              id="double-ratchet-simulator-heading"
              className="font-display text-2xl sm:text-3xl font-medium text-archive-ink"
            >
              Interactive Double Ratchet &amp; Key Compromise Simulator
            </h2>
            <p className="text-sm text-archive-secondary">
              Exchange messages between Alice and Bob, observe Symmetric vs. DH Ratchet transitions,
              and toggle a simulated key compromise to witness Forward Secrecy and Self-Healing.
            </p>
          </div>

          <DoubleRatchetSimulator />
        </section>

        <section aria-labelledby="signal-glossary-references-heading" className="space-y-6">
          <div className="border-b border-archive-rule pb-3 space-y-1">
            <h2
              id="signal-glossary-references-heading"
              className="font-display text-2xl sm:text-3xl font-medium text-archive-ink"
            >
              Glossary, Protocol Comparisons &amp; References
            </h2>
            <p className="text-sm text-archive-secondary">
              Review Signal Protocol terminology, contrast Signal with TLS 1.3, and verify every
              claim against primary specifications.
            </p>
          </div>

          <SignalGlossaryAndReferences />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
