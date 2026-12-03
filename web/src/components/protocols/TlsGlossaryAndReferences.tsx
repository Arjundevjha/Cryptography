import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  GitCompareArrows,
  ShieldAlert,
} from 'lucide-react';
import {
  TLS13_GLOSSARY,
  TLS13_REFERENCES,
  type TlsGlossaryTerm,
  type TlsReference,
} from '@/src/data/tls13Walkthrough';
import { EXHIBIT_CATALOG, type ExhibitCatalogEntry } from '@/src/data/exhibitCatalog';

/**
 * Pure Server Component rendering the TLS 1.3 glossary, protocol comparisons
 * (TLS 1.3 vs. TLS 1.2 and Full 1-RTT vs. PSK / 0-RTT), verified normative
 * standards references, and explicit educational scope limitations.
 */
export function TlsGlossaryAndReferences({
  terms = TLS13_GLOSSARY,
  references = TLS13_REFERENCES,
}: {
  terms?: TlsGlossaryTerm[];
  references?: TlsReference[];
}) {
  const exhibitById = new Map<string, ExhibitCatalogEntry>();
  for (const entry of EXHIBIT_CATALOG) {
    exhibitById.set(entry.id, entry);
  }

  return (
    <div className="space-y-8">
      {/* 1. TLS 1.3 Glossary */}
      <section aria-labelledby="tls-glossary-heading" className="space-y-4">
        <div className="space-y-1">
          <h3
            id="tls-glossary-heading"
            className="font-display text-xl font-semibold text-stone-100"
          >
            Core TLS 1.3 Glossary
          </h3>
          <p className="text-sm text-stone-400">
            Consistent terminology shared across the handshake timeline and HKDF key schedule,
            mapped to exact RFC 8446 sections and museum exhibits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {terms.map((item) => {
            const exhibits = item.relatedExhibitIds
              .map((id) => exhibitById.get(id))
              .filter((entry): entry is ExhibitCatalogEntry => Boolean(entry));

            return (
              <article
                key={item.id}
                data-testid={`tls-glossary-term-${item.id}`}
                className="flex flex-col justify-between rounded-2xl border border-amber-500/15 bg-[#11141d] p-5 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-stone-100">
                      {item.term}
                    </h4>
                    <span className="inline-flex items-center rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-amber-300">
                      {item.rfcSection}
                    </span>
                  </div>

                  <p className="text-sm text-stone-200 leading-relaxed">{item.shortDefinition}</p>
                  <p className="text-xs text-stone-400 leading-relaxed">{item.detailedNote}</p>
                </div>

                {exhibits.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-800/80">
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-stone-400 mr-1">
                      <BookOpen className="w-3 h-3 text-amber-400" aria-hidden="true" />
                      <span>Exhibits:</span>
                    </span>
                    {exhibits.map((exhibit) => (
                      <Link
                        key={exhibit.id}
                        href={`/exhibits/${exhibit.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700/80 bg-[#090b10] px-2.5 py-1 text-[11px] font-medium text-stone-200 hover:border-amber-400/60 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <span>{exhibit.name}</span>
                        <ArrowRight className="w-3 h-3 text-amber-400" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. Protocol Comparisons */}
      <section
        aria-labelledby="tls-comparisons-heading"
        data-testid="tls-comparisons"
        className="space-y-4"
      >
        <div className="space-y-1">
          <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-amber-400">
            <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Architectural Shifts &amp; Scope Boundaries</span>
          </p>
          <h3
            id="tls-comparisons-heading"
            className="font-display text-xl font-semibold text-stone-100"
          >
            Protocol Comparisons
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <article
            data-testid="tls-comparison-12-vs-13"
            className="rounded-2xl border border-amber-500/15 bg-[#11141d] p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-stone-100">
                TLS 1.3 vs. TLS 1.2
              </h4>
              <span className="text-[11px] font-mono text-stone-400">RFC 8446 §1.2, §2</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-stone-300 leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-stone-100">No static RSA key transport:</strong> TLS 1.3
                removes static RSA key exchange so every standard handshake uses ephemeral
                (EC)DHE for forward secrecy.
              </li>
              <li>
                <strong className="text-stone-100">No CBC or RC4 ciphers:</strong> Legacy
                MAC-then-encrypt CBC modes, RC4, and SHA-1 are removed; only AEAD ciphers
                (such as AES-GCM and ChaCha20-Poly1305) are permitted.
              </li>
              <li>
                <strong className="text-stone-100">Encrypted handshake:</strong> Every handshake
                message after ServerHello—including server Certificate, CertificateVerify, and
                EncryptedExtensions—is encrypted under handshake traffic keys.
              </li>
              <li>
                <strong className="text-stone-100">1-RTT full handshake:</strong> Sending{' '}
                <code className="font-mono text-amber-300">key_share</code> in ClientHello cuts
                the full handshake from 2-RTT (TLS 1.2) down to 1-RTT.
              </li>
            </ul>
          </article>

          <article
            data-testid="tls-comparison-full-vs-psk"
            className="rounded-2xl border border-amber-500/15 bg-[#11141d] p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-stone-100">
                Full 1-RTT vs. PSK Resumption &amp; 0-RTT
              </h4>
              <span className="text-[11px] font-mono text-stone-400">RFC 8446 §2.2–§2.3</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-stone-300 leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-stone-100">Full 1-RTT (walkthrough focus):</strong> Uses
                an all-zero PSK in Early Secret, establishes fresh ephemeral ECDHE entropy, and
                authenticates the server via X.509 Certificate + CertificateVerify.
              </li>
              <li>
                <strong className="text-stone-100">PSK resumption (§2.2):</strong> Reuses a
                Pre-Shared Key derived from a prior session ticket in place of certificate
                signatures, optionally paired with <code className="font-mono text-amber-300">psk_dhe_ke</code>{' '}
                ECDHE for forward secrecy.
              </li>
              <li>
                <strong className="text-stone-100">0-RTT early data (§2.3):</strong> Allows the
                client to send encrypted application data in the first flight, but lacks
                single-use replay protection unless strictly mitigated by the application.
              </li>
              <li>
                <strong className="text-stone-100">V1 walkthrough boundary:</strong> PSK
                resumption and 0-RTT are contrasted conceptually here and are intentionally out
                of interactive simulation scope.
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* 3. Normative References */}
      <section
        aria-labelledby="tls-references-heading"
        data-testid="tls-references"
        className="space-y-4"
      >
        <div className="space-y-1">
          <h3
            id="tls-references-heading"
            className="font-display text-xl font-semibold text-stone-100"
          >
            Normative References &amp; Primary Standards
          </h3>
          <p className="text-sm text-stone-400">
            Every protocol stage, key schedule derivation, and cipher claim in this walkthrough
            traces to these authoritative specifications.
          </p>
        </div>

        <ol className="space-y-3">
          {references.map((ref) => (
            <li
              key={ref.id}
              data-testid={`tls-reference-${ref.id}`}
              className="rounded-2xl border border-amber-500/15 bg-[#11141d] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-xs font-mono font-semibold text-amber-300">
                    {ref.code}
                  </span>
                  <span className="text-xs font-mono text-stone-400">{ref.publisher}</span>
                  <span className="text-xs font-mono text-stone-500">•</span>
                  <span className="text-xs font-mono text-stone-400">
                    Verified {ref.accessedAt}
                  </span>
                </div>

                <h4 className="font-display text-base font-semibold text-stone-100">
                  {ref.title}
                </h4>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{ref.scope}</p>
              </div>

              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 shrink-0 rounded-xl border border-stone-700/80 bg-[#090b10] px-3.5 py-2 text-xs font-medium text-stone-200 hover:border-amber-400/60 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span>Read {ref.code}</span>
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Educational Scope & Limitations Callout */}
      <div
        data-testid="tls-limitations-notice"
        className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-950/20 px-5 py-4 text-xs sm:text-sm text-amber-100/95"
      >
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-300">
            Educational Visualization Scope &amp; Limitations
          </p>
          <p className="leading-relaxed text-amber-100/90">
            This walkthrough is an educational visualization only—it is not a TLS stack, TLS
            client, X.509 certificate validator, or network diagnostic tool. All protocol fields
            and secret values are deterministic synthetic examples rather than wire-compatible
            packets, and no live sockets, host probes, or packet captures are ever performed.
          </p>
        </div>
      </div>
    </div>
  );
}
