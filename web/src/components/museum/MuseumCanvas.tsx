'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import ThreeMuseumScene from './ThreeMuseumScene';
import { MUSEUM_EXHIBITS, MUSEUM_WINGS, MUSEUM_STATUES } from './museumData';
import { getExhibitBySlug } from '@/src/data/exhibitCatalog';
import { MuseumHUD, TourMode, TourStop } from './hud/MuseumHUD';
import { MobileNavPad, MobileMoveDirection } from './hud/MobileNavPad';
import { WorkbenchPanel } from './workbench/WorkbenchPanel';
import { StatueCuratorialDrawer } from './workbench/StatueCuratorialDrawer';
import { AudioSystem } from './AudioSystem';
import { playMechanicalClick } from './audio/museumAudio';
import {
  BookOpen,
  History,
  ShieldAlert,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen,
  GraduationCap,
} from 'lucide-react';

const HISTORICAL_TOUR_STOPS: TourStop[] = [
  {
    targetId: 'scytale',
    era: 'c. 500 BC · Ancient Sparta',
    title: 'The Spartan Ephor Scytale',
    note: 'Physical geometry becomes a cryptographic key: leather strips reveal coherent Greek dispatches only on a baton of matching diameter.',
  },
  {
    targetId: 'polybius',
    era: 'c. 200 BC · Hellenistic Greece',
    title: 'Polybius Fire-Beacon Coordinates',
    note: 'Letters map onto a 5×5 coordinate tablet so twin sets of Signal Torches can transmit text across mountain ridges.',
  },
  {
    targetId: 'caesar',
    era: 'c. 58 BC · Imperial Rome',
    title: 'Shift Ciphers of the Roman Legions',
    note: 'Julius Caesar rotates the Latin alphabet by three places—establishing modular arithmetic substitution.',
  },
  {
    targetId: 'statue-alkindi',
    era: 'c. 850 AD · House of Wisdom, Baghdad',
    title: 'Al-Kindi & Frequency Analysis',
    note: 'Statistical letter-counting shatters 1,300 years of monoalphabetic cipher security in a single treatise.',
  },
  {
    targetId: 'vigenere',
    era: '1586 · Renaissance Europe',
    title: 'Le Chiffre Indéchiffrable',
    note: 'Polyalphabetic key phrases interleave shifted alphabets to flatten statistical letter peaks.',
  },
  {
    targetId: 'enigma',
    era: '1918–1945 · Mechanized Warfare',
    title: 'The Wehrmacht Enigma Machine',
    note: 'Stepping electrical rotors and Steckerbrett patch cables mechanize polyalphabetic substitution at industrial scale.',
  },
  {
    targetId: 'statue-turing',
    era: '1940 · Bletchley Park, Hut 8',
    title: 'Alan Turing & The Bombe',
    note: 'Electromechanical rotor banks hunt known-plaintext cribs by eliminating logical electrical contradictions.',
  },
  {
    targetId: 'statue-shannon',
    era: '1949 · Bell Laboratories',
    title: 'Claude Shannon & Information Theory',
    note: 'Secrecy transitions from craft to exact mathematics through entropy, confusion, diffusion, and one-time pads.',
  },
  {
    targetId: 'statue-diffie-hellman',
    era: '1976 · Stanford University',
    title: 'The Public-Key Revolution',
    note: 'Asymmetric trapdoor functions allow strangers to establish shared secrets across open networks.',
  },
  {
    targetId: 'aes',
    era: '2001–Present · Global Digital Standard',
    title: 'The Rijndael 4×4 State Lattice',
    note: 'Sixteen byte blocks transformed across Galois Field rounds safeguard modern global infrastructure.',
  },
];

export function MuseumCanvas() {
  const [isClient, setIsClient] = useState(false);
  const [currentView, setCurrentView] = useState<string>('atrium');
  const [isCuratorialCollapsed, setIsCuratorialCollapsed] = useState(false);
  const [isTourActive, setIsTourActive] = useState(false);
  const [tourMode, setTourMode] = useState<TourMode>('chronological');
  const [tourStepIdx, setTourStepIdx] = useState(0);
  const mobileKeysRef = useRef<Record<string, boolean>>({});

  const handleMobileMove = useCallback((direction: MobileMoveDirection, active: boolean) => {
    const keyMap: Record<MobileMoveDirection, string> = {
      forward: 'KeyW',
      backward: 'KeyS',
      left: 'KeyA',
      right: 'KeyD',
    };
    mobileKeysRef.current[keyMap[direction]] = active;
  }, []);

  const wingTourStops = useMemo<TourStop[]>(() => {
    const stops: TourStop[] = [];
    MUSEUM_WINGS.forEach((wing) => {
      stops.push({
        targetId: wing.id,
        era: `${wing.category} Wing`,
        title: wing.name,
        note: wing.description,
      });
      MUSEUM_EXHIBITS.filter((ex) => ex.wing === wing.name || ex.category === wing.category).forEach((ex) => {
        stops.push({
          targetId: ex.id,
          era: ex.timeline,
          title: ex.name,
          note: ex.description,
        });
      });
    });
    return stops;
  }, []);

  const activeTourStops = tourMode === 'wings' ? wingTourStops : HISTORICAL_TOUR_STOPS;

  const searchParams = useSearchParams();
  const exhibitSlugParam = searchParams?.get('exhibit') ?? null;

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!exhibitSlugParam) return;
    const matched = getExhibitBySlug(exhibitSlugParam);
    if (matched) {
      setCurrentView(matched.id);
    }
  }, [exhibitSlugParam]);

  useEffect(() => {
    setIsCuratorialCollapsed(false);
  }, [currentView]);

  const activeExhibit = MUSEUM_EXHIBITS.find((e) => e.id === currentView);
  const activeWing = MUSEUM_WINGS.find((w) => w.id === currentView);
  const activeStatue = MUSEUM_STATUES.find((s) => s.id === currentView);

  // Keyboard shortcuts: [C] to collapse curatorial plaque, [Escape] to dismiss active guided tour
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTourActive) {
        setIsTourActive(false);
        return;
      }
      if (!activeExhibit || activeWing || currentView === 'atrium') return;
      if (e.key === 'c' || e.key === 'C') {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
        ) {
          return;
        }
        setIsCuratorialCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeExhibit, activeWing, currentView, isTourActive]);

  const handleSelectRoom = useCallback((roomId: string) => {
    if (roomId === 'enigma' || roomId === 'lorenz') {
      playMechanicalClick();
    }
    setCurrentView(roomId);
  }, []);

  const handleReturnToFoyer = useCallback(() => {
    setCurrentView('atrium');
  }, []);

  const handleToggleTour = useCallback(() => {
    setIsTourActive((prev) => {
      const nextState = !prev;
      if (nextState) {
        setTourStepIdx(0);
        if (activeTourStops.length > 0) {
          setCurrentView(activeTourStops[0].targetId);
        }
      }
      return nextState;
    });
  }, [activeTourStops]);

  const handleSelectTourMode = useCallback(
    (mode: TourMode) => {
      setTourMode(mode);
      setTourStepIdx(0);
      const nextStops = mode === 'wings' ? wingTourStops : HISTORICAL_TOUR_STOPS;
      if (nextStops.length > 0) {
        setCurrentView(nextStops[0].targetId);
      }
    },
    [wingTourStops]
  );

  const handleStepTour = useCallback(
    (nextIdx: number) => {
      if (activeTourStops.length === 0) return;
      const clamped = (nextIdx + activeTourStops.length) % activeTourStops.length;
      setTourStepIdx(clamped);
      setCurrentView(activeTourStops[clamped].targetId);
    },
    [activeTourStops]
  );

  const handleExitTour = useCallback(() => {
    setIsTourActive(false);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#1f1c18]">
      {/* === FULL-SCREEN 3D WEBGL CANVAS (Layer 0) === */}
      {isClient && (
        <ThreeMuseumScene
          currentView={currentView}
          onSelectRoom={handleSelectRoom}
          mobileKeysRef={mobileKeysRef}
        />
      )}

      {/* === SCREEN-SPACE HUD OVERLAYS (Layer 1) === */}
      <MuseumHUD
        currentView={currentView}
        onSelectRoom={handleSelectRoom}
        onReturnToFoyer={handleReturnToFoyer}
        isTourActive={isTourActive}
        onToggleTour={handleToggleTour}
        tourMode={tourMode}
        onSelectTourMode={handleSelectTourMode}
        tourStops={activeTourStops}
        tourStepIdx={tourStepIdx}
        onStepTour={handleStepTour}
        onExitTour={handleExitTour}
      />

      {/* === LOBBY ROTUNDA PIONEER ACCESSION STRIP === */}
      {currentView === 'atrium' && !isTourActive && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 w-full max-w-5xl px-4 pointer-events-none">
          <div className="pointer-events-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 mb-2 bg-archive-raised/95 backdrop-blur-sm border border-archive-ink text-archive-ink shadow-md">
              <div className="flex items-center gap-2">
                <span className="font-display text-xs sm:text-sm font-medium text-archive-ink">
                  Grand Rotunda — The Four Pillars of Cryptography
                </span>
              </div>
              <button
                onClick={handleToggleTour}
                className="select-none text-xs font-sans font-medium text-archive-prussian hover:underline flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none px-1"
              >
                <GraduationCap className="w-3.5 h-3.5" /> Begin Chronological Tour (500 BC – Present)
              </button>
            </div>

            {/* 4 Founding Pioneers Accession Tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-4 border border-archive-ink bg-archive-raised/95 backdrop-blur-sm divide-y lg:divide-y-0 lg:divide-x divide-archive-rule shadow-md">
              {MUSEUM_STATUES.map((statue) => (
                <button
                  key={statue.id}
                  onClick={() => handleSelectRoom(statue.id)}
                  className="p-3 hover:bg-archive-surface transition-colors text-left group focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian focus-visible:outline-none"
                >
                  <div className="font-display text-xs sm:text-sm font-medium text-archive-ink group-hover:text-archive-prussian transition-colors line-clamp-1">
                    {statue.name}
                  </div>
                  <div className="text-[11px] text-archive-secondary font-sans mt-0.5 line-clamp-1">
                    {statue.title}
                  </div>
                  <div className="text-[11px] text-archive-muted font-mono mt-1 flex items-center justify-between">
                    <span>{statue.lifespan}</span>
                    <ArrowRight className="w-3 h-3 text-archive-prussian group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === WING OVERVIEW BANNER & GALLERY ACCESSION CARDS === */}
      {activeWing && !isTourActive && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 w-full max-w-4xl px-4 pointer-events-none">
          <div className="pointer-events-auto space-y-2">
            <div className="text-center">
              <div className="inline-block px-5 py-2.5 bg-archive-raised/95 backdrop-blur-sm border border-archive-ink text-archive-ink shadow-md">
                <h3 className="font-display text-sm sm:text-base font-medium text-archive-ink">
                  {activeWing.name}
                </h3>
                <p className="text-xs text-archive-secondary font-sans mt-0.5">{activeWing.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
              {MUSEUM_EXHIBITS.filter((e) => e.wing === activeWing.name).map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => handleSelectRoom(ex.id)}
                  className="p-3 bg-archive-raised/95 backdrop-blur-sm hover:bg-archive-surface border border-archive-ink transition-colors text-left group shadow-sm focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none"
                >
                  <div className="font-display text-xs font-medium text-archive-ink group-hover:text-archive-prussian transition-colors line-clamp-1">
                    {ex.name}
                  </div>
                  <div className="text-[11px] text-archive-muted font-mono mt-1 flex items-center justify-between">
                    <span>{ex.timeline.split('–')[0]}</span>
                    <ArrowRight className="w-3 h-3 text-archive-prussian shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === COLLAPSIBLE CURATORIAL EXHIBITION PLAQUE (Left side, inside exhibit rooms) === */}
      {activeExhibit && !activeWing && currentView !== 'atrium' && (
        <div className="fixed top-24 left-5 z-20 pointer-events-auto">
          {isCuratorialCollapsed ? (
            <button
              onClick={() => setIsCuratorialCollapsed(false)}
              aria-expanded="false"
              aria-label="Expand curatorial plaque / show curatorial exhibition panel"
              className="select-none px-3.5 py-2.5 bg-archive-raised/95 hover:bg-archive-surface backdrop-blur-sm border border-archive-ink text-archive-ink shadow-md flex items-center gap-2 text-xs font-sans font-medium transition-colors focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none"
            >
              <PanelLeftOpen className="w-4 h-4 text-archive-prussian" />
              <span>Curatorial Plaque</span>
              <span className="text-[10px] font-mono text-archive-muted">[C]</span>
            </button>
          ) : (
            <div className="museum-scroller w-80 max-h-[calc(100vh-150px)] overflow-y-auto bg-archive-raised/98 backdrop-blur-sm border border-archive-ink shadow-xl p-5 space-y-4 text-archive-ink">
              {/* Heading first, wing/timeline below, plus collapse toggle */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-archive-ink">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-medium text-archive-ink leading-snug">
                    {activeExhibit.name}
                  </h2>
                  <p className="text-xs font-sans text-archive-prussian font-medium">
                    {activeExhibit.wing} · {activeExhibit.timeline}
                  </p>
                  <p className="text-xs font-display italic text-archive-muted">{activeExhibit.subtitle}</p>
                </div>
                <button
                  onClick={() => setIsCuratorialCollapsed(true)}
                  aria-expanded="true"
                  aria-label="Collapse curatorial plaque / close curatorial exhibition panel"
                  title="Collapse plaque [C]"
                  className="select-none p-1.5 bg-archive-paper hover:bg-archive-wash border border-archive-rule text-archive-ink focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none transition-colors shrink-0"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5 border-b border-archive-rule pb-3">
                <h3 className="font-display text-sm font-medium text-archive-ink flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-archive-prussian shrink-0" /> Curatorial Overview
                </h3>
                <p className="text-xs text-archive-secondary font-sans leading-relaxed">{activeExhibit.description}</p>
              </div>

              <div className="space-y-1.5 border-b border-archive-rule pb-3">
                <h3 className="font-display text-sm font-medium text-archive-ink flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-archive-prussian shrink-0" /> Historical Origin
                </h3>
                <p className="text-xs text-archive-secondary font-sans leading-relaxed">{activeExhibit.historicalContext}</p>
              </div>

              <div className="p-3.5 bg-archive-vermilion-tint border border-archive-vermilion/30 space-y-1.5">
                <h3 className="font-display text-sm font-medium text-archive-vermilion flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-archive-vermilion shrink-0" /> Cryptanalytic Vulnerabilities
                </h3>
                <p className="text-xs text-archive-secondary font-sans leading-relaxed">{activeExhibit.vulnerabilities}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* === WORKBENCH PANEL (Right side, inside exhibit rooms) === */}
      {activeExhibit && !activeWing && currentView !== 'atrium' && (
        <div className="fixed top-24 right-5 z-20 pointer-events-auto">
          <WorkbenchPanel exhibit={activeExhibit} />
        </div>
      )}

      {/* === STATUE CURATORIAL & INTERACTIVE DRAWER === */}
      {activeStatue && (
        <StatueCuratorialDrawer
          statue={activeStatue}
          onClose={handleReturnToFoyer}
          onSelectWing={handleSelectRoom}
        />
      )}

      {/* === MOBILE TOUCH D-PAD NAVIGATION === */}
      <MobileNavPad onMoveChange={handleMobileMove} />

      {/* === AUDIO SYSTEM (Spatial Ambient & Synth Audio) === */}
      <AudioSystem currentView={currentView} isTourActive={isTourActive} tourStepIdx={tourStepIdx} />
    </div>
  );
}
