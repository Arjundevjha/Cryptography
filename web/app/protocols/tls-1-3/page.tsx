import type { Metadata } from 'next';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';
import { TlsHandshakeTimeline } from '@/src/components/protocols/TlsHandshakeTimeline';
import { TlsKeyScheduleDiagram } from '@/src/components/protocols/TlsKeyScheduleDiagram';
import { TlsGlossaryAndReferences } from '@/src/components/protocols/TlsGlossaryAndReferences';

export const metadata: Metadata = {
  title: 'TLS 1.3 Protocol Walkthrough',
  description:
    'Step-by-step RFC 8446 TLS 1.3 full 1-RTT handshake walkthrough with deterministic illustrative payloads and exhibit links—no WebGL or external network requests.',
  alternates: {
    canonical: '/protocols/tls-1-3',
  },
};

export default function Tls13ProtocolPage() {
  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="protocols" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-14 focus:outline-none"
      >
        <header className="border-b border-archive-ink pb-8 space-y-5 max-w-4xl">
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink leading-tight">
            TLS 1.3 Protocol Walkthrough
          </h1>
          <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[68ch]">
            Trace how RFC 8446 establishes a confidential, authenticated channel in a single round
            trip — from the initial ClientHello key share through HKDF key derivation, certificate
            authentication, and AEAD-protected application records.
          </p>

          <div
            data-testid="tls-educational-notice"
            className="border border-archive-rule bg-archive-surface px-4 py-3 text-xs text-archive-secondary leading-relaxed"
          >
            <strong className="font-semibold text-archive-vermilion">
              Educational Walkthrough Only:
            </strong>{' '}
            All protocol fields and hex snippets shown below are deterministic, illustrative
            synthetic examples — not wire-compatible packets. No real TLS sockets, external host
            probes, or packet captures are performed.
          </div>
        </header>

        <section aria-labelledby="handshake-timeline-heading" className="space-y-6">
          <div className="border-b border-archive-rule pb-3 space-y-1">
            <h2
              id="handshake-timeline-heading"
              className="font-display text-2xl sm:text-3xl font-medium text-archive-ink"
            >
              Handshake Timeline
            </h2>
            <p className="text-sm text-archive-secondary">
              Step through all 7 stages of the RFC 8446 full 1-RTT handshake or jump directly to any
              stage.
            </p>
          </div>

          <TlsHandshakeTimeline />
        </section>

        <section aria-labelledby="key-schedule-heading" className="space-y-6">
          <div className="border-b border-archive-rule pb-3 space-y-1">
            <h2
              id="key-schedule-heading"
              className="font-display text-2xl sm:text-3xl font-medium text-archive-ink"
            >
              HKDF Key Schedule &amp; Cryptographic Roles
            </h2>
            <p className="text-sm text-archive-secondary">
              Inspect how RFC 8446 §7.1 derives Early, Handshake, and Master secrets via HKDF and
              separates key establishment, authentication, transcript integrity, and AEAD record
              protection.
            </p>
          </div>

          <TlsKeyScheduleDiagram />
        </section>

        <section aria-labelledby="glossary-references-heading" className="space-y-6">
          <div className="border-b border-archive-rule pb-3 space-y-1">
            <h2
              id="glossary-references-heading"
              className="font-display text-2xl sm:text-3xl font-medium text-archive-ink"
            >
              Glossary, Protocol Comparisons &amp; References
            </h2>
            <p className="text-sm text-archive-secondary">
              Review RFC 8446 terminology, compare TLS 1.3 with TLS 1.2 and PSK resumption, and
              verify every claim against primary standards.
            </p>
          </div>

          <TlsGlossaryAndReferences />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
