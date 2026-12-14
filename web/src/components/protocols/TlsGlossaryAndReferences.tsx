import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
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
    <div className="space-y-12">
      {/* 1. TLS 1.3 Glossary */}
      <section aria-labelledby="tls-glossary-heading" className="space-y-4">
        <div className="space-y-1">
          <h3
            id="tls-glossary-heading"
            className="font-display text-2xl font-medium text-archive-ink"
          >
            Core TLS 1.3 Glossary
          </h3>
          <p className="text-sm text-archive-secondary">
            Consistent terminology shared across the handshake timeline and HKDF key schedule,
            mapped to exact RFC 8446 sections and museum exhibits.
          </p>
        </div>

        <div className="divide-y divide-archive-rule border-t border-b border-archive-rule">
          {terms.map((item) => {
            const exhibits = item.relatedExhibitIds
              .map((id) => exhibitById.get(id))
              .filter((entry): entry is ExhibitCatalogEntry => Boolean(entry));

            return (
              <article
                key={item.id}
                data-testid={`tls-glossary-term-${item.id}`}
                className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-start"
              >
                <div className="lg:col-span-4 space-y-1">
                  <h4 className="font-display text-lg font-medium text-archive-ink">{item.term}</h4>
                  <span className="inline-block font-mono text-[11px] text-archive-prussian">
                    {item.rfcSection}
                  </span>
                </div>

                <div className="lg:col-span-8 space-y-2.5">
                  <p className="text-sm text-archive-ink leading-relaxed">{item.shortDefinition}</p>
                  <p className="text-xs sm:text-sm text-archive-secondary leading-relaxed">
                    {item.detailedNote}
                  </p>

                  {exhibits.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] font-medium text-archive-muted">Exhibits:</span>
                      {exhibits.map((exhibit) => (
                        <Link
                          key={exhibit.id}
                          href={`/exhibits/${exhibit.slug}`}
                          className="inline-flex items-center gap-1 border border-archive-rule bg-archive-raised px-2.5 py-0.5 text-[11px] font-medium text-archive-ink hover:border-archive-ink hover:text-archive-prussian transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                        >
                          <span>{exhibit.name}</span>
                          <ArrowRight className="w-3 h-3 text-archive-prussian" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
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
        <h3
          id="tls-comparisons-heading"
          className="font-display text-2xl font-medium text-archive-ink"
        >
          Protocol Comparisons
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 border border-archive-rule bg-archive-raised divide-y lg:divide-y-0 lg:divide-x divide-archive-rule">
          <article data-testid="tls-comparison-12-vs-13" className="p-6 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-archive-rule-subtle pb-2.5">
              <h4 className="font-display text-lg font-medium text-archive-ink">
                TLS 1.3 vs. TLS 1.2
              </h4>
              <span className="text-[11px] font-mono text-archive-muted">RFC 8446 §1.2, §2</span>
            </div>
            <ul className="space-y-2.5 text-sm text-archive-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-archive-ink">No static RSA key transport:</strong> TLS 1.3
                removes static RSA key exchange so every standard handshake uses ephemeral (EC)DHE
                for forward secrecy.
              </li>
              <li>
                <strong className="text-archive-ink">No CBC or RC4 ciphers:</strong> Legacy
                MAC-then-encrypt CBC modes, RC4, and SHA-1 are removed; only AEAD ciphers (such as
                AES-GCM and ChaCha20-Poly1305) are permitted.
              </li>
              <li>
                <strong className="text-archive-ink">Encrypted handshake:</strong> Every handshake
                message after ServerHello — including server Certificate, CertificateVerify, and
                EncryptedExtensions — is encrypted under handshake traffic keys.
              </li>
              <li>
                <strong className="text-archive-ink">1-RTT full handshake:</strong> Sending{' '}
                <code className="font-mono text-archive-prussian">key_share</code> in ClientHello
                cuts the full handshake from 2-RTT (TLS 1.2) down to 1-RTT.
              </li>
            </ul>
          </article>

          <article data-testid="tls-comparison-full-vs-psk" className="p-6 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-archive-rule-subtle pb-2.5">
              <h4 className="font-display text-lg font-medium text-archive-ink">
                Full 1-RTT vs. PSK Resumption &amp; 0-RTT
              </h4>
              <span className="text-[11px] font-mono text-archive-muted">RFC 8446 §2.2–§2.3</span>
            </div>
            <ul className="space-y-2.5 text-sm text-archive-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-archive-ink">Full 1-RTT (walkthrough focus):</strong> Uses
                an all-zero PSK in Early Secret, establishes fresh ephemeral ECDHE entropy, and
                authenticates the server via X.509 Certificate + CertificateVerify.
              </li>
              <li>
                <strong className="text-archive-ink">PSK resumption (§2.2):</strong> Reuses a
                Pre-Shared Key derived from a prior session ticket in place of certificate
                signatures, optionally paired with{' '}
                <code className="font-mono text-archive-prussian">psk_dhe_ke</code> ECDHE for
                forward secrecy.
              </li>
              <li>
                <strong className="text-archive-ink">0-RTT early data (§2.3):</strong> Allows the
                client to send encrypted application data in the first flight, but lacks single-use
                replay protection unless strictly mitigated by the application.
              </li>
              <li>
                <strong className="text-archive-ink">V1 walkthrough boundary:</strong> PSK
                resumption and 0-RTT are contrasted conceptually here and are intentionally out of
                interactive simulation scope.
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
            className="font-display text-2xl font-medium text-archive-ink"
          >
            Normative References &amp; Primary Standards
          </h3>
          <p className="text-sm text-archive-secondary">
            Every protocol stage, key schedule derivation, and cipher claim in this walkthrough
            traces to these authoritative specifications.
          </p>
        </div>

        <ol className="divide-y divide-archive-rule border-t border-b border-archive-rule">
          {references.map((ref) => (
            <li
              key={ref.id}
              data-testid={`tls-reference-${ref.id}`}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="font-semibold text-archive-prussian">{ref.code}</span>
                  <span className="text-archive-muted font-sans">{ref.publisher}</span>
                  <span className="text-archive-muted">·</span>
                  <span className="text-archive-muted tabular-nums">Verified {ref.accessedAt}</span>
                </div>

                <h4 className="font-display text-base font-medium text-archive-ink">{ref.title}</h4>
                <p className="text-xs sm:text-sm text-archive-secondary leading-relaxed">
                  {ref.scope}
                </p>
              </div>

              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 shrink-0 border border-archive-rule bg-archive-raised px-3.5 py-2 text-xs font-medium text-archive-ink hover:border-archive-ink hover:text-archive-prussian transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
              >
                <span>Read {ref.code}</span>
                <ExternalLink className="w-3.5 h-3.5 text-archive-prussian" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Educational Scope & Limitations Callout */}
      <div
        data-testid="tls-limitations-notice"
        className="border border-archive-rule bg-archive-surface px-5 py-4 text-xs sm:text-sm text-archive-secondary space-y-1"
      >
        <p className="font-semibold text-archive-vermilion">
          Educational Visualization Scope &amp; Limitations
        </p>
        <p className="leading-relaxed">
          This walkthrough is an educational visualization only — it is not a TLS stack, TLS client,
          X.509 certificate validator, or network diagnostic tool. All protocol fields and secret
          values are deterministic synthetic examples rather than wire-compatible packets, and no
          live sockets, host probes, or packet captures are ever performed.
        </p>
      </div>
    </div>
  );
}
