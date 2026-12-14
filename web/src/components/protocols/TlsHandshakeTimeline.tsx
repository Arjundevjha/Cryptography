'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  TLS13_STAGES,
  type TlsCryptographicRole,
  type TlsStage,
} from '@/src/data/tls13Walkthrough';
import { EXHIBIT_CATALOG, type ExhibitCatalogEntry } from '@/src/data/exhibitCatalog';

type DetailMode = 'simplified' | 'detailed';

const DIRECTION_LABELS: Record<TlsStage['direction'], string> = {
  'client-to-server': 'Client → Server',
  'server-to-client': 'Server → Client',
  'both-endpoints': 'Both Endpoints',
  conceptual: 'Conceptual Overview',
};

const ROLE_LABELS: Record<TlsCryptographicRole, string> = {
  'key-exchange': 'Key Exchange',
  authentication: 'Authentication',
  'key-derivation': 'Key Derivation',
  'transcript-integrity': 'Transcript Integrity',
  'aead-record': 'AEAD Record',
};

function getShortStageTitle(title: string): string {
  const colonIdx = title.indexOf(':');
  return colonIdx === -1 ? title : title.slice(0, colonIdx);
}

/**
 * Interactive step-by-step RFC 8446 TLS 1.3 1-RTT handshake timeline.
 * Renders deterministic synthetic payloads with zero WebGL or network requests.
 */
export function TlsHandshakeTimeline({ stages = TLS13_STAGES }: { stages?: TlsStage[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailMode, setDetailMode] = useState<DetailMode>('simplified');

  const exhibitById = useMemo(() => {
    const map = new Map<string, ExhibitCatalogEntry>();
    for (const entry of EXHIBIT_CATALOG) {
      map.set(entry.id, entry);
    }
    return map;
  }, []);

  if (stages.length === 0) {
    return null;
  }

  const safeIndex = Math.min(Math.max(activeIndex, 0), stages.length - 1);
  const currentStage = stages[safeIndex];
  const relatedExhibits = currentStage.relatedExhibitIds
    .map((id) => exhibitById.get(id))
    .filter((entry): entry is ExhibitCatalogEntry => Boolean(entry));

  return (
    <div className="space-y-6">
      {/* Header bar: step indicator + detail level toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-archive-rule bg-archive-raised p-4 sm:px-5">
        <p aria-live="polite" className="text-xs font-mono text-archive-ink font-medium tabular-nums">
          Stage {currentStage.order} of {stages.length}
        </p>

        <div
          role="group"
          aria-label="Explanation detail level"
          className="inline-flex flex-wrap items-center border border-archive-rule bg-archive-paper"
        >
          <button
            type="button"
            aria-pressed={detailMode === 'simplified'}
            onClick={() => setDetailMode('simplified')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian ${
              detailMode === 'simplified'
                ? 'bg-archive-ink text-archive-raised'
                : 'text-archive-secondary hover:bg-archive-wash hover:text-archive-ink'
            }`}
          >
            Simplified Overview
          </button>
          <button
            type="button"
            aria-pressed={detailMode === 'detailed'}
            onClick={() => setDetailMode('detailed')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian ${
              detailMode === 'detailed'
                ? 'bg-archive-ink text-archive-raised'
                : 'text-archive-secondary hover:bg-archive-wash hover:text-archive-ink'
            }`}
          >
            Detailed Protocol
          </button>
        </div>
      </div>

      {/* Direct stage-jump bar */}
      <nav aria-label="TLS 1.3 handshake stages">
        <ol className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 border border-archive-rule bg-archive-raised divide-y sm:divide-y-0 divide-archive-rule">
          {stages.map((stage, index) => {
            const isActive = index === safeIndex;
            return (
              <li
                key={stage.id}
                className="min-w-0 border-r border-archive-rule last:border-r-0"
              >
                <button
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => setActiveIndex(index)}
                  className={`w-full h-full text-left p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian flex flex-col gap-1 ${
                    isActive
                      ? 'bg-archive-prussian text-archive-raised'
                      : 'text-archive-secondary hover:bg-archive-surface hover:text-archive-ink'
                  }`}
                >
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isActive ? 'text-archive-raised/85 font-semibold' : 'text-archive-muted'
                    }`}
                  >
                    Stage {stage.order}
                  </span>
                  <span className="text-xs font-medium leading-snug line-clamp-2">
                    {getShortStageTitle(stage.title)}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Active Stage Panel */}
      <article className="border border-archive-ink bg-archive-raised p-5 sm:p-8 space-y-6">
        <div className="space-y-3 border-b border-archive-rule pb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="border border-archive-prussian/30 bg-archive-prussian-tint px-2.5 py-0.5 text-archive-prussian font-medium">
              {DIRECTION_LABELS[currentStage.direction]}
            </span>
            {currentStage.rfcSections.map((section) => (
              <span
                key={section}
                className="border border-archive-rule bg-archive-paper px-2.5 py-0.5 text-archive-secondary"
              >
                {section}
              </span>
            ))}
          </div>

          <h3 className="font-display text-2xl sm:text-3xl font-medium text-archive-ink leading-snug">
            {currentStage.title}
          </h3>

          <div className="flex flex-wrap items-center gap-2" aria-label="Cryptographic roles">
            {currentStage.cryptographicRoles.map((role) => (
              <span
                key={role}
                className="border border-archive-rule bg-archive-surface px-2.5 py-0.5 text-[11px] font-medium text-archive-secondary"
              >
                {ROLE_LABELS[role]}
              </span>
            ))}
          </div>
        </div>

        {/* Explanation body */}
        <p className="text-sm sm:text-base text-archive-secondary leading-relaxed max-w-[70ch]">
          {detailMode === 'simplified'
            ? currentStage.simplifiedSummary
            : currentStage.detailedExplanation}
        </p>

        {/* Security property callout */}
        <div className="border border-archive-verdigris/35 bg-archive-verdigris-tint px-4 py-3.5 text-xs sm:text-sm text-archive-ink space-y-0.5">
          <p className="font-semibold text-archive-verdigris">Security Property</p>
          <p className="leading-relaxed text-archive-secondary">{currentStage.securityProperty}</p>
        </div>

        {/* Conceptual Payload box */}
        <section
          aria-label="Conceptual payload inspection"
          className="border border-archive-rule bg-archive-paper p-4 sm:p-5 space-y-4"
        >
          <div className="space-y-2 border-b border-archive-rule pb-3">
            <h4 className="font-display text-base sm:text-lg font-medium text-archive-ink">
              {currentStage.conceptualPayload.label}
            </h4>
            <p className="text-xs text-archive-vermilion">
              {currentStage.conceptualPayload.illustrativeNotice}
            </p>
          </div>

          <dl className="divide-y divide-archive-rule">
            {currentStage.conceptualPayload.fields.map((field) => (
              <div key={field.name} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                <dt className="text-xs font-mono font-semibold text-archive-prussian break-words">
                  {field.name}
                </dt>
                <dd className="text-xs font-mono text-archive-ink break-all bg-archive-raised px-2.5 py-1.5 border border-archive-rule-subtle">
                  {field.value}
                </dd>
                <dd className="text-xs text-archive-secondary leading-relaxed">{field.note}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Related Museum Exhibits */}
        {relatedExhibits.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-archive-rule">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-archive-muted">
              Related Museum Exhibits
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {relatedExhibits.map((exhibit) => (
                <Link
                  key={exhibit.id}
                  href={`/exhibits/${exhibit.slug}`}
                  className="group flex items-center justify-between gap-2 border border-archive-rule bg-archive-paper px-3.5 py-2.5 text-xs hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-archive-ink group-hover:text-archive-prussian transition-colors truncate">
                      {exhibit.name}
                    </p>
                    <p className="text-[11px] text-archive-muted">{exhibit.category}</p>
                  </div>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-archive-prussian shrink-0 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Previous / Next Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
          disabled={safeIndex === 0}
          className="inline-flex items-center gap-2 border border-archive-rule bg-archive-raised px-4 py-2.5 text-xs sm:text-sm font-medium text-archive-ink hover:border-archive-ink disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Previous Stage</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveIndex((prev) => Math.min(stages.length - 1, prev + 1))}
          disabled={safeIndex === stages.length - 1}
          className="inline-flex items-center gap-2 bg-archive-prussian px-4 py-2.5 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
        >
          <span>Next Stage</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
