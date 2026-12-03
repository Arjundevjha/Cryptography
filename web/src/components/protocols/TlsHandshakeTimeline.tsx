'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Info,
  ShieldCheck,
} from 'lucide-react';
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-amber-500/15 bg-[#11141d] p-4 sm:px-6">
        <p
          aria-live="polite"
          className="text-xs font-mono uppercase tracking-[0.18em] text-amber-300"
        >
          Stage {currentStage.order} of {stages.length}
        </p>

        <div
          role="group"
          aria-label="Explanation detail level"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-stone-800 bg-[#090b10] p-1"
        >
          <button
            type="button"
            aria-pressed={detailMode === 'simplified'}
            onClick={() => setDetailMode('simplified')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              detailMode === 'simplified'
                ? 'bg-amber-500 text-stone-950 font-semibold'
                : 'text-stone-300 hover:text-stone-100 hover:bg-stone-800/60'
            }`}
          >
            Simplified Overview
          </button>
          <button
            type="button"
            aria-pressed={detailMode === 'detailed'}
            onClick={() => setDetailMode('detailed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              detailMode === 'detailed'
                ? 'bg-amber-500 text-stone-950 font-semibold'
                : 'text-stone-300 hover:text-stone-100 hover:bg-stone-800/60'
            }`}
          >
            Detailed Protocol
          </button>
        </div>
      </div>

      {/* Direct stage-jump bar */}
      <nav aria-label="TLS 1.3 handshake stages">
        <ol className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {stages.map((stage, index) => {
            const isActive = index === safeIndex;
            return (
              <li key={stage.id} className="min-w-0">
                <button
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => setActiveIndex(index)}
                  className={`w-full h-full text-left rounded-xl border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 flex flex-col gap-1 ${
                    isActive
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : 'border-stone-800 bg-[#11141d] text-stone-300 hover:border-amber-500/40 hover:text-stone-100'
                  }`}
                >
                  <span
                    className={`text-[11px] font-mono uppercase tracking-wider ${
                      isActive ? 'text-amber-300 font-semibold' : 'text-stone-400'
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
      <article className="rounded-2xl border border-amber-500/20 bg-[#11141d] p-5 sm:p-8 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="rounded-md border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-amber-300">
              {DIRECTION_LABELS[currentStage.direction]}
            </span>
            {currentStage.rfcSections.map((section) => (
              <span
                key={section}
                className="rounded-md border border-stone-700 bg-[#090b10] px-2.5 py-0.5 text-stone-300"
              >
                {section}
              </span>
            ))}
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-semibold text-stone-100 leading-snug">
            {currentStage.title}
          </h3>

          <div className="flex flex-wrap items-center gap-1.5" aria-label="Cryptographic roles">
            {currentStage.cryptographicRoles.map((role) => (
              <span
                key={role}
                className="rounded-full border border-stone-700/80 bg-stone-900/80 px-2.5 py-0.5 text-[11px] font-medium text-stone-300"
              >
                {ROLE_LABELS[role]}
              </span>
            ))}
          </div>
        </div>

        {/* Explanation body */}
        <p className="text-sm sm:text-base text-stone-200 leading-relaxed">
          {detailMode === 'simplified'
            ? currentStage.simplifiedSummary
            : currentStage.detailedExplanation}
        </p>

        {/* Security property callout */}
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-4 py-3.5 text-xs sm:text-sm text-emerald-100">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold text-emerald-300">Security Property</p>
            <p className="leading-relaxed text-emerald-100/90">{currentStage.securityProperty}</p>
          </div>
        </div>

        {/* Conceptual Payload box */}
        <section
          aria-label="Conceptual payload inspection"
          className="rounded-xl border border-stone-800 bg-[#090b10] p-4 sm:p-5 space-y-4"
        >
          <div className="space-y-2">
            <h4 className="font-display text-sm sm:text-base font-semibold text-stone-100">
              {currentStage.conceptualPayload.label}
            </h4>
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{currentStage.conceptualPayload.illustrativeNotice}</span>
            </div>
          </div>

          <dl className="divide-y divide-stone-800/80">
            {currentStage.conceptualPayload.fields.map((field) => (
              <div key={field.name} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <dt className="text-xs font-mono font-semibold text-amber-300 break-words">
                  {field.name}
                </dt>
                <dd className="text-xs font-mono text-stone-100 break-all bg-[#11141d] rounded-md px-2.5 py-1.5 border border-stone-800/80">
                  {field.value}
                </dd>
                <dd className="text-xs text-stone-400 leading-relaxed">{field.note}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Related Museum Exhibits */}
        {relatedExhibits.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-stone-800/80">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>Related Museum Exhibits</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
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

      {/* Previous / Next Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
          disabled={safeIndex === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-700 bg-[#11141d] px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-100 hover:border-amber-400/60 hover:text-amber-200 disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Previous Stage</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveIndex((prev) => Math.min(stages.length - 1, prev + 1))}
          disabled={safeIndex === stages.length - 1}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <span>Next Stage</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
