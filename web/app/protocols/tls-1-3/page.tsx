import type { Metadata } from 'next';
import { Shield, ShieldAlert } from 'lucide-react';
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
    <div className="min-h-screen flex flex-col bg-[#090b10] text-stone-100">
      <SiteHeader activeRoute="protocols" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-10 focus:outline-none"
      >
        <header className="space-y-4 max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] text-amber-400">
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>RFC 8446 • Full 1-RTT Handshake</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-wide text-stone-100">
            TLS 1.3 Protocol Walkthrough
          </h1>
          <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
            Trace how TLS 1.3 establishes a confidential, authenticated channel in a single round
            trip—from the initial ClientHello key share through HKDF key derivation, certificate
            authentication, and AEAD-protected application records.
          </p>

          <div
            data-testid="tls-educational-notice"
            className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-950/20 px-4 py-3 text-xs text-amber-200/95"
          >
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong className="font-semibold text-amber-300">Educational Walkthrough Only:</strong>{' '}
              All protocol fields and hex snippets shown below are deterministic, illustrative
              synthetic examples—not wire-compatible packets. No real TLS sockets, external host
              probes, or packet captures are performed.
            </p>
          </div>
        </header>

        <section aria-labelledby="handshake-timeline-heading" className="space-y-5">
          <div className="space-y-1">
            <h2
              id="handshake-timeline-heading"
              className="font-display text-2xl font-semibold text-stone-100"
            >
              Handshake Timeline
            </h2>
            <p className="text-sm text-stone-400">
              Step through all 7 stages of the RFC 8446 full 1-RTT handshake or jump directly to any
              stage.
            </p>
          </div>

          <TlsHandshakeTimeline />
        </section>

        <section aria-labelledby="key-schedule-heading" className="space-y-5">
          <div className="space-y-1">
            <h2
              id="key-schedule-heading"
              className="font-display text-2xl font-semibold text-stone-100"
            >
              HKDF Key Schedule &amp; Cryptographic Roles
            </h2>
            <p className="text-sm text-stone-400">
              Inspect how RFC 8446 §7.1 derives Early, Handshake, and Master secrets via HKDF
              and separates key establishment, authentication, transcript integrity, and AEAD
              record protection.
            </p>
          </div>

          <TlsKeyScheduleDiagram />
        </section>

        <section aria-labelledby="glossary-references-heading" className="space-y-5">
          <div className="space-y-1">
            <h2
              id="glossary-references-heading"
              className="font-display text-2xl font-semibold text-stone-100"
            >
              Glossary, Protocol Comparisons &amp; References
            </h2>
            <p className="text-sm text-stone-400">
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
