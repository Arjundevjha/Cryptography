import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/src/components/site/SiteHeader';
import { SiteFooter } from '@/src/components/site/SiteFooter';

export const metadata: Metadata = {
  title: 'Protocol Wing',
  description:
    'Interactive standards-backed walkthroughs of real-world cryptographic protocols — TLS 1.3 (RFC 8446) and the Signal Protocol (X3DH + Double Ratchet).',
  alternates: {
    canonical: '/protocols',
  },
};

const PROTOCOL_EXHIBITS = [
  {
    slug: 'tls-1-3',
    href: '/protocols/tls-1-3',
    spec: 'RFC 8446 · IETF',
    title: 'TLS 1.3 Protocol Walkthrough',
    summary:
      'Trace the full 1-RTT handshake from ClientHello key_share through HKDF Early, Handshake, and Master secrets, X.509 authentication, and AEAD record protection.',
    highlights: [
      '7-stage interactive 1-RTT handshake timeline',
      'RFC 8446 §7.1 HKDF key schedule ladder',
      'TLS 1.3 vs. TLS 1.2 & PSK resumption comparison',
    ],
  },
  {
    slug: 'signal',
    href: '/protocols/signal',
    spec: 'X3DH + Double Ratchet · Signal',
    title: 'Signal Protocol Walkthrough',
    summary:
      'Explore asynchronous X3DH prekey bundles (3–4 DH exchanges) and experiment with an interactive Double Ratchet simulator demonstrating Forward Secrecy and Self-Healing.',
    highlights: [
      '6-stage X3DH + Double Ratchet timeline with 3-DH/4-DH toggle',
      'Interactive Alice/Bob Double Ratchet & Key Compromise simulator',
      'Signal vs. TLS 1.3 architectural comparison',
    ],
  },
];

export default function ProtocolsIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-archive-paper text-archive-ink">
      <SiteHeader activeRoute="protocols" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-12 focus:outline-none"
      >
        <header className="border-b border-archive-ink pb-8 space-y-4">
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-archive-ink leading-tight">
            Protocol Wing
          </h1>
          <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[68ch]">
            Individual ciphers and hashes never secure a conversation alone. These interactive
            walkthroughs show how modern protocols compose elliptic-curve key exchange, HKDF,
            signatures, HMAC, and AEAD into end-to-end security guarantees.
          </p>
        </header>

        <section aria-label="Available protocol walkthroughs">
          <div className="grid grid-cols-1 md:grid-cols-2 border border-archive-ink bg-archive-raised divide-y md:divide-y-0 md:divide-x divide-archive-rule">
            {PROTOCOL_EXHIBITS.map((item) => (
              <article
                key={item.slug}
                className="p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <p className="text-xs font-mono text-archive-prussian font-medium">{item.spec}</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-archive-ink leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-sm text-archive-secondary leading-relaxed">{item.summary}</p>

                  <ul className="space-y-1.5 text-xs sm:text-sm text-archive-secondary list-disc pl-5 pt-1">
                    {item.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-archive-rule">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 bg-archive-prussian px-4 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                  >
                    <span>Open Walkthrough</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
