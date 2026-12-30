import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import {
  SIGNAL_GLOSSARY,
  SIGNAL_REFERENCES,
  type SignalGlossaryTerm,
  type SignalReference,
} from '@/src/data/signalWalkthrough';
import { EXHIBIT_CATALOG, type ExhibitCatalogEntry } from '@/src/data/exhibitCatalog';

/**
 * Pure Server Component rendering the Signal Protocol glossary, protocol comparisons
 * (Signal vs. TLS 1.3 and Symmetric Ratchet vs. DH Ratchet), verified normative
 * specifications, and explicit educational scope limitations.
 */
export function SignalGlossaryAndReferences({
  terms = SIGNAL_GLOSSARY,
  references = SIGNAL_REFERENCES,
}: {
  terms?: SignalGlossaryTerm[];
  references?: SignalReference[];
}) {
  const exhibitById = new Map<string, ExhibitCatalogEntry>();
  for (const entry of EXHIBIT_CATALOG) {
    exhibitById.set(entry.id, entry);
  }

  return (
    <div className="space-y-12">
      {/* 1. Signal Protocol Glossary */}
      <section aria-labelledby="signal-glossary-heading" className="space-y-4">
        <div className="space-y-1">
          <h3
            id="signal-glossary-heading"
            className="font-display text-2xl font-medium text-archive-ink"
          >
            Core Signal Protocol Glossary
          </h3>
          <p className="text-sm text-archive-secondary">
            Terminology shared across X3DH and the Double Ratchet, mapped to primary specifications
            and canonical museum exhibits.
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
                data-testid={`signal-glossary-term-${item.id}`}
                className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-start"
              >
                <div className="lg:col-span-4 space-y-1">
                  <h4 className="font-display text-lg font-medium text-archive-ink">{item.term}</h4>
                  <span className="inline-block font-mono text-[11px] text-archive-prussian">
                    {item.specSection}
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
        aria-labelledby="signal-comparisons-heading"
        data-testid="signal-comparisons"
        className="space-y-4"
      >
        <h3
          id="signal-comparisons-heading"
          className="font-display text-2xl font-medium text-archive-ink"
        >
          Protocol Comparisons
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 border border-archive-rule bg-archive-raised divide-y lg:divide-y-0 lg:divide-x divide-archive-rule">
          <article data-testid="signal-vs-tls13" className="p-6 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-archive-rule-subtle pb-2.5">
              <h4 className="font-display text-lg font-medium text-archive-ink">
                Signal Protocol vs. TLS 1.3
              </h4>
              <Link
                href="/protocols/tls-1-3"
                className="text-[11px] font-mono text-archive-prussian hover:underline"
              >
                Compare TLS 1.3 →
              </Link>
            </div>
            <ul className="space-y-2.5 text-sm text-archive-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-archive-ink">Asynchronous vs. synchronous setup:</strong>{' '}
                TLS 1.3 requires both client and server online for a 1-RTT handshake; Signal X3DH
                uses prekey bundles so Alice can encrypt to an offline Bob immediately.
              </li>
              <li>
                <strong className="text-archive-ink">Continuous self-healing:</strong> TLS 1.3
                establishes ephemeral forward secrecy per connection; Signal’s Double Ratchet runs
                fresh DH exchanges on every conversational turn to recover from key compromise.
              </li>
              <li>
                <strong className="text-archive-ink">Trust model:</strong> TLS 1.3 relies on X.509
                Certificate Authorities; Signal uses long-term Curve25519 identity keys verified
                peer-to-peer via Safety Numbers.
              </li>
              <li>
                <strong className="text-archive-ink">Shared primitives:</strong> Both protocols
                compose X25519 Diffie-Hellman, HKDF-SHA-256 key derivation, HMAC, and AEAD
                authenticated encryption.
              </li>
            </ul>
          </article>

          <article data-testid="symmetric-vs-dh-ratchet" className="p-6 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-archive-rule-subtle pb-2.5">
              <h4 className="font-display text-lg font-medium text-archive-ink">
                Symmetric-Key Ratchet vs. DH Ratchet
              </h4>
              <span className="text-[11px] font-mono text-archive-muted">
                Double Ratchet §2.2–§2.4
              </span>
            </div>
            <ul className="space-y-2.5 text-sm text-archive-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-archive-ink">Trigger cadence:</strong> The Symmetric-Key
                Ratchet advances on every single message; the DH Ratchet fires whenever the
                conversation changes direction.
              </li>
              <li>
                <strong className="text-archive-ink">Forward Secrecy (Symmetric):</strong> One-way
                HMAC-SHA256 derivation ensures a stolen chain key cannot be inverted to recover
                earlier message keys.
              </li>
              <li>
                <strong className="text-archive-ink">Post-Compromise Security (DH):</strong> Mixing
                a brand-new ephemeral X25519 exchange into the Root Key evicts an attacker who
                previously stole symmetric chain state.
              </li>
              <li>
                <strong className="text-archive-ink">Why both are needed:</strong> Symmetric chains
                protect back-to-back messages in one turn, while DH ratcheting heals the session
                across turns.
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* 3. Normative References */}
      <section
        aria-labelledby="signal-references-heading"
        data-testid="signal-references"
        className="space-y-4"
      >
        <div className="space-y-1">
          <h3
            id="signal-references-heading"
            className="font-display text-2xl font-medium text-archive-ink"
          >
            Normative Specifications &amp; Primary Standards
          </h3>
          <p className="text-sm text-archive-secondary">
            Every X3DH calculation, Double Ratchet state transition, and security property in this
            walkthrough traces to these primary specifications.
          </p>
        </div>

        <ol className="divide-y divide-archive-rule border-t border-b border-archive-rule">
          {references.map((ref) => (
            <li
              key={ref.id}
              data-testid={`signal-reference-${ref.id}`}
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
                <span>Read Spec</span>
                <ExternalLink className="w-3.5 h-3.5 text-archive-prussian" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Educational Scope & Limitations Callout */}
      <div
        data-testid="signal-limitations-notice"
        className="border border-archive-rule bg-archive-surface px-5 py-4 text-xs sm:text-sm text-archive-secondary space-y-1"
      >
        <p className="font-semibold text-archive-vermilion">
          Educational Visualization Scope &amp; Limitations
        </p>
        <p className="leading-relaxed">
          This walkthrough is an educational visualization only — it is not a Signal client,
          libsignal implementation, or secure messenger. All keys, ratchet outputs, and ciphertexts
          are deterministic synthetic examples rather than wire-compatible packets, and no real
          network messages or production key material are processed.
        </p>
      </div>
    </div>
  );
}
