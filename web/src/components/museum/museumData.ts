import {
  EXHIBIT_CATALOG,
  STATUE_CATALOG,
  WING_CATALOG,
  type ExhibitCategory,
  type ExhibitChallenge,
  type ExhibitDefaultParams,
} from '@/src/data/exhibitCatalog';
import {
  EXHIBIT_LAYOUTS,
  STATUE_LAYOUTS,
  WING_LAYOUTS,
} from './sceneLayout';

export type { ExhibitChallenge, ExhibitDefaultParams };

export interface CipherExhibit {
  id: string;
  name: string;
  category: ExhibitCategory;
  wing: string;
  subtitle: string;
  description: string;
  historicalContext: string;
  vulnerabilities: string;
  timeline: string;
  position: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  macroPosition: [number, number, number];
  macroTarget: [number, number, number];
  rotationY: number;
  endpoint: {
    encrypt: string;
    decrypt: string;
  };
  defaultParams: ExhibitDefaultParams;
  challenge?: ExhibitChallenge;
}

export interface MuseumWing {
  id: string;
  name: string;
  category: ExhibitCategory;
  description: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface CryptographicStatue {
  id: string;
  name: string;
  lifespan: string;
  title: string;
  landmarkPaper: string;
  description: string;
  historicalSignificance: string;
  coreBreakthrough: string;
  keyContributions: string[];
  associatedWing: string;
  position: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  rotationY: number;
  accentColor: number;
  accentHex: string;
  plaqueSummary: string;
  interactiveDemoType:
    | 'frequency-analysis'
    | 'information-entropy'
    | 'key-exchange'
    | 'turing-bombe';
}

export const MUSEUM_WINGS: MuseumWing[] = WING_CATALOG.map((wing) => {
  const layout = WING_LAYOUTS[wing.id];
  if (!layout) {
    throw new Error(`Missing 3D layout for wing "${wing.id}"`);
  }
  return {
    id: wing.id,
    name: wing.name,
    category: wing.category,
    description: wing.description,
    cameraPosition: layout.cameraPosition,
    cameraTarget: layout.cameraTarget,
  };
});

export const MUSEUM_EXHIBITS: CipherExhibit[] = EXHIBIT_CATALOG.map((entry) => {
  const layout = EXHIBIT_LAYOUTS[entry.id];
  if (!layout) {
    throw new Error(`Missing 3D layout for exhibit "${entry.id}"`);
  }
  return {
    id: entry.id,
    name: entry.name,
    category: entry.category,
    wing: entry.wing,
    subtitle: entry.subtitle,
    description: entry.description,
    historicalContext: entry.historicalContext,
    vulnerabilities: entry.vulnerabilities,
    timeline: entry.timeline,
    position: layout.position,
    cameraPosition: layout.cameraPosition,
    cameraTarget: layout.cameraTarget,
    macroPosition: layout.macroPosition,
    macroTarget: layout.macroTarget,
    rotationY: layout.rotationY,
    endpoint: entry.endpoint,
    defaultParams: entry.defaultParams,
    challenge: entry.challenge,
  };
});

export const MUSEUM_STATUES: CryptographicStatue[] = STATUE_CATALOG.map((statue) => {
  const layout = STATUE_LAYOUTS[statue.id];
  if (!layout) {
    throw new Error(`Missing 3D layout for statue "${statue.id}"`);
  }
  return {
    id: statue.id,
    name: statue.name,
    lifespan: statue.lifespan,
    title: statue.title,
    landmarkPaper: statue.landmarkPaper,
    description: statue.description,
    historicalSignificance: statue.historicalSignificance,
    coreBreakthrough: statue.coreBreakthrough,
    keyContributions: statue.keyContributions,
    associatedWing: statue.associatedWing,
    position: layout.position,
    cameraPosition: layout.cameraPosition,
    cameraTarget: layout.cameraTarget,
    rotationY: layout.rotationY,
    accentColor: layout.accentColor,
    accentHex: layout.accentHex,
    plaqueSummary: statue.plaqueSummary,
    interactiveDemoType: statue.interactiveDemoType,
  };
});
