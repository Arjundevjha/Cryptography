'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';

const MuseumCanvas = dynamic(
  () => import('@/src/components/museum/MuseumCanvas').then((mod) => mod.MuseumCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-screen h-screen bg-archive-paper flex flex-col items-center justify-center text-archive-ink select-none">
        <div className="flex flex-col items-center max-w-sm text-center px-6 space-y-4">
          <h1 className="font-display text-2xl font-medium tracking-tight text-archive-ink">
            Cryptography Museum
          </h1>
          <div className="w-20 h-px bg-archive-ink" />
          <p className="text-sm text-archive-secondary font-display italic leading-relaxed">
            &ldquo;Secret writing is the art of concealing the existence of the message itself.&rdquo;
          </p>
          <span className="text-[11px] text-archive-muted font-sans tracking-wider uppercase">
            Johannes Trithemius, 1518
          </span>
        </div>
      </div>
    ),
  }
);

export default function ThreeDMuseumPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="w-screen h-screen overflow-hidden bg-archive-paper focus:outline-none"
    >
      <Suspense fallback={null}>
        <MuseumCanvas />
      </Suspense>
    </main>
  );
}
