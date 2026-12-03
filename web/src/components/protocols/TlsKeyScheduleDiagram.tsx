'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Info,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import {
  TLS13_KEY_SCHEDULE,
  type TlsCryptographicRole,
  type TlsKeyScheduleNode,
} from '@/src/data/tls13Walkthrough';
import { EXHIBIT_CATALOG, type ExhibitCatalogEntry } from '@/src/data/exhibitCatalog';

const STAGE_LABELS: Record<TlsKeyScheduleNode['stage'], string> = {
  early: 'Early',
  handshake: 'Handshake',
  master: 'Master',
  traffic: 'Traffic',
};

const ROLE_LABELS: Record<TlsCryptographicRole, string> = {
  'key-exchange': 'Key Establishment (ECDHE)',
  authentication: 'Authentication (Certificate + CertificateVerify)',
  'key-derivation': 'Key Derivation (HKDF)',
  'transcript-integrity': 'Transcript Integrity (Finished HMAC)',
  'aead-record': 'Record Protection (AEAD)',
};

interface CryptographicRoleCard {
  id: TlsCryptographicRole;
  title: string;
  mechanism: string;
  summary: string;
  rfcSection: string;
  exhibitIds: string[];
}

const CRYPTOGRAPHIC_ROLE_CARDS: CryptographicRoleCard[] = [
  {
    id: 'key-exchange',
    title: 'Key Establishment',
    mechanism: 'ECDHE',
    summary:
      'Ephemeral Diffie-Hellman (e.g., X25519 or P-256) establishes a forward-secret shared secret per connection without static RSA key transport.',
    rfcSection: 'RFC 8446 §4.2.8',
    exhibitIds: ['diffie-hellman', 'ecc'],
  },
  {
    id: 'key-derivation',
    title: 'Key Derivation',
    mechanism: 'HKDF',
    summary:
      'HKDF-Extract, Derive-Secret, and HKDF-Expand-Label isolate Early, Handshake, and Master secrets and bind traffic keys to the transcript hash.',
    rfcSection: 'RFC 8446 §7.1',
    exhibitIds: ['hkdf', 'sha256'],
  },
  {
    id: 'authentication',
    title: 'Authentication',
    mechanism: 'Certificate + CertificateVerify',
    summary:
      'X.509 trust-chain validation pairs with a live digital signature over Transcript-Hash to prove possession of the certified private key.',
    rfcSection: 'RFC 8446 §4.4.2–4.4.3',
    exhibitIds: ['rsa-signatures', 'sha256'],
  },
  {
    id: 'transcript-integrity',
    title: 'Transcript Integrity',
    mechanism: 'Finished HMAC',
    summary:
      'A symmetric HMAC computed over the full handshake transcript confirms both endpoints derived identical keys and saw untampered messages.',
    rfcSection: 'RFC 8446 §4.4.4',
    exhibitIds: ['hmac-hash', 'sha256'],
  },
  {
    id: 'aead-record',
    title: 'Record Protection',
    mechanism: 'AEAD',
    summary:
      'Authenticated encryption (AES-GCM or ChaCha20-Poly1305) protects application records with AAD header binding and per-record XOR nonces.',
    rfcSection: 'RFC 8446 §5.2–5.3',
    exhibitIds: ['aes-gcm', 'otp-chacha20'],
  },
];

/**
 * Interactive RFC 8446 §7.1 TLS 1.3 HKDF key schedule diagram and cryptographic role separation panel.
 * Renders deterministic conceptual/illustrative examples with zero WebGL or network requests.
 */
export function TlsKeyScheduleDiagram({
  nodes = TLS13_KEY_SCHEDULE,
}: {
  nodes?: TlsKeyScheduleNode[];
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const exhibitById = useMemo(() => {
    const map = new Map<string, ExhibitCatalogEntry>();
    for (const entry of EXHIBIT_CATALOG) {
      map.set(entry.id, entry);
    }
    return map;
  }, []);

  if (nodes.length === 0) {
    return null;
  }

  const safeIndex = Math.min(Math.max(selectedIndex, 0), nodes.length - 1);
  const activeNode = nodes[safeIndex];
  const relatedExhibits = activeNode.relatedExhibitIds
    .map((id) => exhibitById.get(id))
    .filter((entry): entry is ExhibitCatalogEntry => Boolean(entry));

  return (
    <div className="space-y-6">
      {/* Conceptual / Illustrative notice */}
      <div
        data-testid="tls-key-schedule-illustrative-notice"
        className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-950/20 px-4 py-3 text-xs text-amber-200/95"
      >
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-amber-300">Conceptual Key Schedule Only:</strong>{' '}
          All secrets, keys, and hex values shown below are conceptual/illustrative synthetic
          examples following RFC 8446 §7.1—they are not wire-compatible output and no live TLS
          traffic is processed.
        </p>
      </div>

      {/* Interactive RFC 8446 §7.1 Key Schedule Ladder + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav
          aria-label="TLS 1.3 key schedule steps"
          className="lg:col-span-5 rounded-2xl border border-amber-500/15 bg-[#11141d] p-4 sm:p-5"
        >
          <ol className="space-y-2">
            {nodes.map((node, index) => {
              const isSelected = index === safeIndex;
              return (
                <li key={node.id} className="space-y-2">
                  <button
                    type="button"
                    aria-current={isSelected ? 'step' : undefined}
                    onClick={() => setSelectedIndex(index)}
                    className={`w-full text-left rounded-xl border p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 space-y-1.5 ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                        : 'border-stone-800 bg-[#090b10] text-stone-300 hover:border-amber-500/40 hover:text-stone-100'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span
                        className={`uppercase tracking-wider ${
                          isSelected ? 'text-amber-300 font-semibold' : 'text-stone-400'
                        }`}
                      >
                        {STAGE_LABELS[node.stage]} Stage
                      </span>
                      <span className="rounded border border-stone-700 bg-[#11141d] px-2 py-0.5 text-amber-300">
                        {node.operation}
                      </span>
                    </div>
                    <p className="text-sm font-semibold leading-snug">{node.label}</p>
                    <p className="text-[11px] font-mono text-stone-400">{node.rfcSection}</p>
                  </button>

                  {index < nodes.length - 1 && (
                    <div className="flex justify-center" aria-hidden="true">
                      <ArrowDown className="w-4 h-4 text-amber-500/50" />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Node Inspector Panel */}
        <article className="lg:col-span-7 rounded-2xl border border-amber-500/20 bg-[#11141d] p-5 sm:p-7 space-y-5">
          <div className="space-y-3">
            <p
              aria-live="polite"
              className="text-xs font-mono uppercase tracking-[0.18em] text-amber-300"
            >
              Step {safeIndex + 1} of {nodes.length}: {activeNode.label}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="rounded-md border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-amber-300">
                {activeNode.operation}
              </span>
              <span className="rounded-md border border-stone-700 bg-[#090b10] px-2.5 py-0.5 text-stone-300">
                {activeNode.rfcSection}
              </span>
              <span className="rounded-md border border-stone-700 bg-[#090b10] px-2.5 py-0.5 text-stone-400">
                {STAGE_LABELS[activeNode.stage]} Phase
              </span>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-semibold text-stone-100 leading-snug">
              {activeNode.label}
            </h3>

            <div
              className="flex flex-wrap items-center gap-1.5"
              aria-label="Node cryptographic roles"
            >
              {activeNode.cryptographicRoles.map((role) => (
                <span
                  key={role}
                  className="rounded-full border border-stone-700/80 bg-stone-900/80 px-2.5 py-0.5 text-[11px] font-medium text-stone-300"
                >
                  {ROLE_LABELS[role]}
                </span>
              ))}
            </div>
          </div>

          {/* Inputs, Transcript Context & Derived Outputs */}
          <dl className="space-y-4 rounded-xl border border-stone-800 bg-[#090b10] p-4 sm:p-5">
            <div className="space-y-1.5">
              <dt className="text-xs font-mono uppercase tracking-wider text-amber-300">
                HKDF Inputs
              </dt>
              <dd className="space-y-1.5">
                <ul className="space-y-1 text-xs font-mono text-stone-200">
                  {activeNode.inputs.map((input) => (
                    <li
                      key={input}
                      className="rounded-md border border-stone-800/80 bg-[#11141d] px-2.5 py-1.5 break-words"
                    >
                      {input}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-stone-800/80">
              <dt className="text-xs font-mono uppercase tracking-wider text-amber-300">
                Transcript-Hash Context
              </dt>
              <dd className="text-xs font-mono text-stone-200 rounded-md border border-stone-800/80 bg-[#11141d] px-2.5 py-1.5 break-words">
                {activeNode.transcriptContext}
              </dd>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-stone-800/80">
              <dt className="text-xs font-mono uppercase tracking-wider text-amber-300">
                Derived Outputs
              </dt>
              <dd>
                <ul className="space-y-1 text-xs font-mono text-stone-200">
                  {activeNode.derivedOutputs.map((output) => (
                    <li
                      key={output}
                      className="rounded-md border border-stone-800/80 bg-[#11141d] px-2.5 py-1.5 break-words"
                    >
                      {output}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-stone-800/80">
              <dt className="text-xs font-mono uppercase tracking-wider text-stone-400">
                Conceptual / Illustrative Output
              </dt>
              <dd className="text-xs font-mono text-amber-200/95 rounded-md border border-amber-500/20 bg-amber-950/20 px-2.5 py-1.5 break-words">
                {activeNode.illustrativeValue}
              </dd>
            </div>
          </dl>

          {/* Security property callout */}
          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-4 py-3.5 text-xs sm:text-sm text-emerald-100">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="font-semibold text-emerald-300">Security Property</p>
              <p className="leading-relaxed text-emerald-100/90">{activeNode.securityProperty}</p>
            </div>
          </div>

          {/* Related Museum Exhibits */}
          {relatedExhibits.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-stone-800/80">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Related Museum Exhibits</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {relatedExhibits.map((exhibit) => (
                  <Link
                    key={exhibit.id}
                    href={`/exhibits/${exhibit.slug}`}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-stone-800 bg-[#090b10] px-3.5 py-2.5 text-xs hover:border-amber-500/45 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-100 group-hover:text-amber-300 transition-colors truncate">
                        {exhibit.name}
                      </p>
                      <p className="text-[11px] font-mono text-stone-400">{exhibit.category}</p>
                    </div>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-amber-400 shrink-0 group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>

      {/* Cryptographic Role Separation Matrix */}
      <section
        aria-labelledby="tls-crypto-roles-heading"
        className="rounded-2xl border border-amber-500/15 bg-[#11141d] p-5 sm:p-7 space-y-5"
      >
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-amber-400">
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Defense-in-Depth Primitive Boundaries</span>
          </p>
          <h3
            id="tls-crypto-roles-heading"
            className="font-display text-xl sm:text-2xl font-semibold text-stone-100"
          >
            Cryptographic Role Separation in TLS 1.3
          </h3>
          <p className="text-sm text-stone-400 max-w-3xl">
            Each TLS 1.3 primitive is strictly scoped to one security role—key establishment,
            HKDF key derivation, peer authentication, transcript integrity, and AEAD record
            protection are never conflated.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CRYPTOGRAPHIC_ROLE_CARDS.map((card) => {
            const exhibits = card.exhibitIds
              .map((id) => exhibitById.get(id))
              .filter((entry): entry is ExhibitCatalogEntry => Boolean(entry));

            return (
              <div
                key={card.id}
                data-testid={`tls-role-card-${card.id}`}
                className="flex flex-col justify-between rounded-xl border border-stone-800 bg-[#090b10] p-4 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-amber-300">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      <span>{card.mechanism}</span>
                    </span>
                    <span className="text-[11px] font-mono text-stone-400">{card.rfcSection}</span>
                  </div>

                  <h4 className="font-display text-base font-semibold text-stone-100">
                    {card.title}
                  </h4>

                  <p className="text-xs text-stone-300 leading-relaxed">{card.summary}</p>
                </div>

                {exhibits.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-stone-800/80">
                    {exhibits.map((exhibit) => (
                      <Link
                        key={exhibit.id}
                        href={`/exhibits/${exhibit.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700/80 bg-[#11141d] px-2.5 py-1 text-[11px] font-medium text-stone-200 hover:border-amber-400/60 hover:text-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <span>{exhibit.name}</span>
                        <ArrowRight className="w-3 h-3 text-amber-400" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
