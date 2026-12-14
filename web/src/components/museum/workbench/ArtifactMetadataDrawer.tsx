'use client';

import { useEffect } from 'react';
import { CipherExhibit } from '../museumData';
import { X, ZoomOut } from 'lucide-react';

interface ArtifactMetadataDrawerProps {
  exhibit: CipherExhibit;
  onClose: () => void;
}

export function ArtifactMetadataDrawer({ exhibit, onClose }: ArtifactMetadataDrawerProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Artifact details for ${exhibit.name}`}
      className="museum-scroller fixed top-0 right-0 h-full w-80 md:w-96 bg-archive-raised/98 backdrop-blur-sm border-l border-archive-ink p-6 z-40 text-archive-ink overflow-y-auto shadow-xl"
    >
      {/* Drawer Header */}
      <div className="flex items-start justify-between pb-4 mb-6 border-b border-archive-ink">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-medium text-archive-ink">{exhibit.name}</h2>
          <p className="text-xs font-sans text-archive-prussian font-medium">
            {exhibit.wing} · {exhibit.timeline}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close artifact details"
          className="p-1.5 bg-archive-paper hover:bg-archive-wash border border-archive-rule text-archive-ink focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Return from Macro View button */}
      <button
        onClick={onClose}
        className="w-full mb-6 py-2.5 px-3 bg-archive-prussian text-archive-raised text-xs font-sans font-medium flex items-center justify-center gap-2 hover:bg-archive-prussian-hover focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none transition-colors"
      >
        <ZoomOut className="w-4 h-4" /> Exit Macro Close-up View
      </button>

      {/* Overview */}
      <div className="mb-6 pb-5 border-b border-archive-rule space-y-2">
        <h3 className="font-display text-base font-medium text-archive-ink">Curatorial Overview</h3>
        <p className="text-xs sm:text-sm text-archive-secondary leading-relaxed font-sans">
          {exhibit.description}
        </p>
      </div>

      {/* Historical Context */}
      <div className="mb-6 pb-5 border-b border-archive-rule space-y-2">
        <h3 className="font-display text-base font-medium text-archive-ink">
          Historical Origin &amp; Context
        </h3>
        <p className="text-xs sm:text-sm text-archive-secondary leading-relaxed font-sans">
          {exhibit.historicalContext}
        </p>
        <div className="mt-2 inline-block px-2.5 py-1 bg-archive-surface border border-archive-rule text-xs font-mono text-archive-ink">
          Era: {exhibit.timeline}
        </div>
      </div>

      {/* Cryptanalytic Profile / Vulnerabilities */}
      <div className="mb-6 space-y-2 p-4 bg-archive-vermilion-tint border border-archive-vermilion/30">
        <h3 className="font-display text-base font-medium text-archive-vermilion">
          Cryptanalytic Profile
        </h3>
        <p className="text-xs sm:text-sm text-archive-secondary leading-relaxed font-sans">
          {exhibit.vulnerabilities}
        </p>
      </div>
    </div>
  );
}
