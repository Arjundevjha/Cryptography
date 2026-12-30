/**
 * Pure TypeScript deterministic Enigma I / M3 engine.
 *
 * Implements authentic Wehrmacht/Luftwaffe Enigma I mechanics:
 * - Rotors I–V with historical wirings and alphabet-ring turnover notches (Q, E, V, J, Z)
 * - Reflectors UKW-B and UKW-C (involution without fixed points)
 * - Configurable Ringstellung (ring settings 0–25 / A–Z) and Grundstellung (initial positions 0–25 / A–Z)
 * - Symmetric Steckerbrett (plugboard) letter-pair swaps
 * - Authentic pawl-and-ratchet double-stepping of the middle rotor
 * - Complete 9-hop electrical signal-path capture for every keypress
 */

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export type RotorId = 'I' | 'II' | 'III' | 'IV' | 'V';
export type ReflectorId = 'UKW-B' | 'UKW-C';

export interface RotorSpec {
  id: RotorId;
  wiring: string;
  notch: string;
  notchIndex: number;
  introduced: string;
}

export interface ReflectorSpec {
  id: ReflectorId;
  wiring: string;
  label: string;
}

export const ROTOR_SPECS: Record<RotorId, RotorSpec> = {
  I: {
    id: 'I',
    wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ',
    notch: 'Q',
    notchIndex: 16,
    introduced: '1930 · Enigma I',
  },
  II: {
    id: 'II',
    wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE',
    notch: 'E',
    notchIndex: 4,
    introduced: '1930 · Enigma I',
  },
  III: {
    id: 'III',
    wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO',
    notch: 'V',
    notchIndex: 21,
    introduced: '1930 · Enigma I',
  },
  IV: {
    id: 'IV',
    wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB',
    notch: 'J',
    notchIndex: 9,
    introduced: '1938 · M3 Army',
  },
  V: {
    id: 'V',
    wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK',
    notch: 'Z',
    notchIndex: 25,
    introduced: '1938 · M3 Army',
  },
};

export const REFLECTOR_SPECS: Record<ReflectorId, ReflectorSpec> = {
  'UKW-B': {
    id: 'UKW-B',
    wiring: 'YRUHQSLDPXNGOKMIEBFZCWVJAT',
    label: 'Umkehrwalze B (Standard WWII)',
  },
  'UKW-C': {
    id: 'UKW-C',
    wiring: 'FVPJIAOYEDRZXWGCTKUQSBNMHL',
    label: 'Umkehrwalze C (Alternate)',
  },
};

export const ROTOR_IDS: RotorId[] = ['I', 'II', 'III', 'IV', 'V'];
export const REFLECTOR_IDS: ReflectorId[] = ['UKW-B', 'UKW-C'];

export interface EnigmaConfig {
  /** [Left, Middle, Right] rotor wheel choices */
  rotors: [RotorId, RotorId, RotorId];
  reflector: ReflectorId;
  /** Ringstellung (0 = A/01 .. 25 = Z/26) for [Left, Middle, Right] */
  rings: [number, number, number];
  /** Grundstellung / initial window letters (0 = A .. 25 = Z) for [Left, Middle, Right] */
  positions: [number, number, number];
  /** Steckerbrett letter swaps, e.g. [['A', 'M'], ['F', 'I']] */
  plugboard: [string, string][];
}

export type SignalHopId =
  | 'plugboard-in'
  | 'rotor-r-fwd'
  | 'rotor-m-fwd'
  | 'rotor-l-fwd'
  | 'reflector'
  | 'rotor-l-rev'
  | 'rotor-m-rev'
  | 'rotor-r-rev'
  | 'plugboard-out';

export interface SignalHop {
  /** 1-based hop number (1..9) */
  hopNumber: number;
  id: SignalHopId;
  direction: 'forward' | 'reflect' | 'return';
  stage: 'plugboard' | 'rotor-r' | 'rotor-m' | 'rotor-l' | 'reflector';
  componentLabel: string;
  shortLabel: string;
  inputLetter: string;
  outputLetter: string;
  inputIndex: number;
  outputIndex: number;
  detail: string;
}

export interface EnigmaStepTrace {
  stepIndex: number;
  inputChar: string;
  outputChar: string;
  positionsBefore: [number, number, number];
  positionsAfter: [number, number, number];
  stepped: [boolean, boolean, boolean];
  wasDoubleStep: boolean;
  /** Complete 9-hop electrical path from Plugboard (in) through Reflector back to Plugboard (out) */
  hops: SignalHop[];
}

export interface EnigmaMessageTrace {
  traces: EnigmaStepTrace[];
  finalPositions: [number, number, number];
  plaintext: string;
  ciphertext: string;
}

export interface EnigmaPreset {
  id: string;
  name: string;
  caption: string;
  config: EnigmaConfig;
  samplePlaintext: string;
}

export const ENIGMA_PRESETS: EnigmaPreset[] = [
  {
    id: 'default-aaa',
    name: 'Standard I–II–III (AAA)',
    caption: 'Baseline Enigma I setup · AAAAA → BDZGO',
    config: {
      rotors: ['I', 'II', 'III'],
      reflector: 'UKW-B',
      rings: [0, 0, 0],
      positions: [0, 0, 0],
      plugboard: [],
    },
    samplePlaintext: 'ENIGMA',
  },
  {
    id: 'double-step-adu',
    name: 'Double-Step Anomaly (ADU)',
    caption: 'Watch ADU → ADV → AEW → BFX → BFY as the middle rotor double-steps',
    config: {
      rotors: ['I', 'II', 'III'],
      reflector: 'UKW-B',
      rings: [0, 0, 0],
      positions: [0, 3, 20], // A, D, U
      plugboard: [],
    },
    samplePlaintext: 'AAAA',
  },
  {
    id: 'barbarossa-1941',
    name: 'Barbarossa 1941 (II–IV–V)',
    caption: 'Historical 1941 key sheet with 10 Steckerbrett cables',
    config: {
      rotors: ['II', 'IV', 'V'],
      reflector: 'UKW-B',
      rings: [1, 20, 11], // B(02), U(21), L(12)
      positions: [1, 11, 0], // B, L, A
      plugboard: [
        ['A', 'V'],
        ['B', 'S'],
        ['C', 'G'],
        ['D', 'L'],
        ['F', 'U'],
        ['H', 'Z'],
        ['I', 'N'],
        ['K', 'M'],
        ['O', 'W'],
        ['R', 'X'],
      ],
    },
    samplePlaintext: 'WETTER',
  },
];

function mod26(n: number): number {
  return ((n % 26) + 26) % 26;
}

export function indexToLetter(index: number): string {
  return ALPHABET[mod26(index)];
}

export function letterToIndex(letter: string): number {
  const code = letter.toUpperCase().charCodeAt(0) - 65;
  if (code < 0 || code > 25) {
    throw new Error(`Invalid Enigma letter: "${letter}"`);
  }
  return code;
}

/**
 * Build a 26-element symmetric permutation table for the Steckerbrett plugboard.
 */
export function buildPlugboardMap(pairs: [string, string][]): number[] {
  const map = Array.from({ length: 26 }, (_, i) => i);
  for (const [rawA, rawB] of pairs) {
    const a = letterToIndex(rawA);
    const b = letterToIndex(rawB);
    if (a === b) continue;
    map[a] = b;
    map[b] = a;
  }
  return map;
}

/**
 * Parse space/comma-separated plugboard pairs such as "AB CD EF" into validated pairs.
 */
export function parsePlugboardInput(input: string): {
  pairs: [string, string][];
  error: string | null;
} {
  const trimmed = input.trim().toUpperCase();
  if (!trimmed) {
    return { pairs: [], error: null };
  }

  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  const seen = new Set<string>();
  const pairs: [string, string][] = [];

  for (const token of tokens) {
    if (!/^[A-Z]{2}$/.test(token)) {
      return {
        pairs,
        error: `Invalid pair "${token}" — use two-letter pairs like AB CD EF.`,
      };
    }
    const [a, b] = [token[0], token[1]];
    if (a === b) {
      return {
        pairs,
        error: `Cannot connect "${a}" to itself on the plugboard.`,
      };
    }
    if (seen.has(a) || seen.has(b)) {
      return {
        pairs,
        error: `Letter "${seen.has(a) ? a : b}" is already wired to another cable.`,
      };
    }
    seen.add(a);
    seen.add(b);
    pairs.push([a, b]);
  }

  if (pairs.length > 10) {
    return {
      pairs: pairs.slice(0, 10),
      error: 'Historical Enigma I plugboards support at most 10 cable pairs.',
    };
  }

  return { pairs, error: null };
}

export function formatPlugboardPairs(pairs: [string, string][]): string {
  return pairs.map(([a, b]) => `${a}${b}`).join(' ');
}

function forwardThroughRotor(
  signal: number,
  rotorId: RotorId,
  position: number,
  ring: number
): number {
  const wiring = ROTOR_SPECS[rotorId].wiring;
  const shift = mod26(position - ring);
  const entered = mod26(signal + shift);
  const wired = wiring.charCodeAt(entered) - 65;
  return mod26(wired - shift);
}

function reverseThroughRotor(
  signal: number,
  rotorId: RotorId,
  position: number,
  ring: number
): number {
  const wiring = ROTOR_SPECS[rotorId].wiring;
  const shift = mod26(position - ring);
  const entered = mod26(signal + shift);
  const targetChar = ALPHABET[entered];
  const wired = wiring.indexOf(targetChar);
  return mod26(wired - shift);
}

/**
 * Advance the three rotors before closing the electrical circuit,
 * implementing the authentic Enigma I pawl-and-ratchet double-stepping mechanism.
 */
export function stepRotors(
  rotors: [RotorId, RotorId, RotorId],
  positions: [number, number, number]
): {
  positionsAfter: [number, number, number];
  stepped: [boolean, boolean, boolean];
  wasDoubleStep: boolean;
} {
  const [, midId, rightId] = rotors;
  const [leftPos, midPos, rightPos] = positions;

  const midAtNotch = mod26(midPos) === ROTOR_SPECS[midId].notchIndex;
  const rightAtNotch = mod26(rightPos) === ROTOR_SPECS[rightId].notchIndex;

  let nextLeft = mod26(leftPos);
  let nextMid = mod26(midPos);
  const nextRight = mod26(rightPos + 1);

  let leftStepped = false;
  let midStepped = false;
  const rightStepped = true;
  let wasDoubleStep = false;

  if (midAtNotch) {
    // Double-stepping: middle rotor's own pawl engages, advancing both left and middle rotors
    nextLeft = mod26(leftPos + 1);
    nextMid = mod26(midPos + 1);
    leftStepped = true;
    midStepped = true;
    wasDoubleStep = true;
  } else if (rightAtNotch) {
    // Normal turnover from right rotor to middle rotor
    nextMid = mod26(midPos + 1);
    midStepped = true;
  }

  return {
    positionsAfter: [nextLeft, nextMid, nextRight],
    stepped: [leftStepped, midStepped, rightStepped],
    wasDoubleStep,
  };
}

/**
 * Encipher a single letter A–Z from the given rotor positions and return the full 9-hop trace.
 */
export function traceLetter(
  config: EnigmaConfig,
  currentPositions: [number, number, number],
  rawLetter: string,
  stepIndex = 0
): EnigmaStepTrace {
  const inputChar = rawLetter.toUpperCase();
  const inputIndex = letterToIndex(inputChar);
  const positionsBefore: [number, number, number] = [
    mod26(currentPositions[0]),
    mod26(currentPositions[1]),
    mod26(currentPositions[2]),
  ];

  const { positionsAfter, stepped, wasDoubleStep } = stepRotors(
    config.rotors,
    positionsBefore
  );

  const plugMap = buildPlugboardMap(config.plugboard);
  const [leftId, midId, rightId] = config.rotors;
  const [leftPos, midPos, rightPos] = positionsAfter;
  const [leftRing, midRing, rightRing] = config.rings;
  const reflectorWiring = REFLECTOR_SPECS[config.reflector].wiring;

  // Hop 1: Plugboard (in)
  const h1Out = plugMap[inputIndex];
  const h1Swapped = h1Out !== inputIndex;

  // Hop 2: Right Rotor (forward)
  const h2Out = forwardThroughRotor(h1Out, rightId, rightPos, rightRing);

  // Hop 3: Middle Rotor (forward)
  const h3Out = forwardThroughRotor(h2Out, midId, midPos, midRing);

  // Hop 4: Left Rotor (forward)
  const h4Out = forwardThroughRotor(h3Out, leftId, leftPos, leftRing);

  // Hop 5: Reflector (UKW)
  const h5Out = reflectorWiring.charCodeAt(h4Out) - 65;

  // Hop 6: Left Rotor (return)
  const h6Out = reverseThroughRotor(h5Out, leftId, leftPos, leftRing);

  // Hop 7: Middle Rotor (return)
  const h7Out = reverseThroughRotor(h6Out, midId, midPos, midRing);

  // Hop 8: Right Rotor (return)
  const h8Out = reverseThroughRotor(h7Out, rightId, rightPos, rightRing);

  // Hop 9: Plugboard (out)
  const h9Out = plugMap[h8Out];
  const h9Swapped = h9Out !== h8Out;

  const hops: SignalHop[] = [
    {
      hopNumber: 1,
      id: 'plugboard-in',
      direction: 'forward',
      stage: 'plugboard',
      componentLabel: 'Plugboard (Steckerbrett) · In',
      shortLabel: 'PB In',
      inputLetter: indexToLetter(inputIndex),
      outputLetter: indexToLetter(h1Out),
      inputIndex,
      outputIndex: h1Out,
      detail: h1Swapped
        ? `Cable swaps ${indexToLetter(inputIndex)} ↔ ${indexToLetter(h1Out)} before entering Rotor ${rightId}.`
        : `No cable plugged on ${indexToLetter(inputIndex)} — signal passes straight through.`,
    },
    {
      hopNumber: 2,
      id: 'rotor-r-fwd',
      direction: 'forward',
      stage: 'rotor-r',
      componentLabel: `Right Rotor (${rightId}) · Forward`,
      shortLabel: `R·${rightId}`,
      inputLetter: indexToLetter(h1Out),
      outputLetter: indexToLetter(h2Out),
      inputIndex: h1Out,
      outputIndex: h2Out,
      detail: `Window ${indexToLetter(rightPos)}, Ring ${indexToLetter(rightRing)} (offset ${mod26(rightPos - rightRing)}): ${indexToLetter(h1Out)} → ${indexToLetter(h2Out)}.`,
    },
    {
      hopNumber: 3,
      id: 'rotor-m-fwd',
      direction: 'forward',
      stage: 'rotor-m',
      componentLabel: `Middle Rotor (${midId}) · Forward`,
      shortLabel: `M·${midId}`,
      inputLetter: indexToLetter(h2Out),
      outputLetter: indexToLetter(h3Out),
      inputIndex: h2Out,
      outputIndex: h3Out,
      detail: `Window ${indexToLetter(midPos)}, Ring ${indexToLetter(midRing)} (offset ${mod26(midPos - midRing)}): ${indexToLetter(h2Out)} → ${indexToLetter(h3Out)}.`,
    },
    {
      hopNumber: 4,
      id: 'rotor-l-fwd',
      direction: 'forward',
      stage: 'rotor-l',
      componentLabel: `Left Rotor (${leftId}) · Forward`,
      shortLabel: `L·${leftId}`,
      inputLetter: indexToLetter(h3Out),
      outputLetter: indexToLetter(h4Out),
      inputIndex: h3Out,
      outputIndex: h4Out,
      detail: `Window ${indexToLetter(leftPos)}, Ring ${indexToLetter(leftRing)} (offset ${mod26(leftPos - leftRing)}): ${indexToLetter(h3Out)} → ${indexToLetter(h4Out)}.`,
    },
    {
      hopNumber: 5,
      id: 'reflector',
      direction: 'reflect',
      stage: 'reflector',
      componentLabel: `Reflector (${config.reflector})`,
      shortLabel: config.reflector,
      inputLetter: indexToLetter(h4Out),
      outputLetter: indexToLetter(h5Out),
      inputIndex: h4Out,
      outputIndex: h5Out,
      detail: `Fixed involution loop pairs ${indexToLetter(h4Out)} ↔ ${indexToLetter(h5Out)} and reverses current back into Rotor ${leftId}.`,
    },
    {
      hopNumber: 6,
      id: 'rotor-l-rev',
      direction: 'return',
      stage: 'rotor-l',
      componentLabel: `Left Rotor (${leftId}) · Return`,
      shortLabel: `L·${leftId}⁻¹`,
      inputLetter: indexToLetter(h5Out),
      outputLetter: indexToLetter(h6Out),
      inputIndex: h5Out,
      outputIndex: h6Out,
      detail: `Inverse wiring at Window ${indexToLetter(leftPos)}, Ring ${indexToLetter(leftRing)}: ${indexToLetter(h5Out)} → ${indexToLetter(h6Out)}.`,
    },
    {
      hopNumber: 7,
      id: 'rotor-m-rev',
      direction: 'return',
      stage: 'rotor-m',
      componentLabel: `Middle Rotor (${midId}) · Return`,
      shortLabel: `M·${midId}⁻¹`,
      inputLetter: indexToLetter(h6Out),
      outputLetter: indexToLetter(h7Out),
      inputIndex: h6Out,
      outputIndex: h7Out,
      detail: `Inverse wiring at Window ${indexToLetter(midPos)}, Ring ${indexToLetter(midRing)}: ${indexToLetter(h6Out)} → ${indexToLetter(h7Out)}.`,
    },
    {
      hopNumber: 8,
      id: 'rotor-r-rev',
      direction: 'return',
      stage: 'rotor-r',
      componentLabel: `Right Rotor (${rightId}) · Return`,
      shortLabel: `R·${rightId}⁻¹`,
      inputLetter: indexToLetter(h7Out),
      outputLetter: indexToLetter(h8Out),
      inputIndex: h7Out,
      outputIndex: h8Out,
      detail: `Inverse wiring at Window ${indexToLetter(rightPos)}, Ring ${indexToLetter(rightRing)}: ${indexToLetter(h7Out)} → ${indexToLetter(h8Out)}.`,
    },
    {
      hopNumber: 9,
      id: 'plugboard-out',
      direction: 'return',
      stage: 'plugboard',
      componentLabel: 'Plugboard (Steckerbrett) · Out',
      shortLabel: 'PB Out',
      inputLetter: indexToLetter(h8Out),
      outputLetter: indexToLetter(h9Out),
      inputIndex: h8Out,
      outputIndex: h9Out,
      detail: h9Swapped
        ? `Cable swaps ${indexToLetter(h8Out)} ↔ ${indexToLetter(h9Out)} before illuminating lamp ${indexToLetter(h9Out)}.`
        : `No cable plugged on ${indexToLetter(h8Out)} — current illuminates lamp ${indexToLetter(h9Out)}.`,
    },
  ];

  return {
    stepIndex,
    inputChar,
    outputChar: indexToLetter(h9Out),
    positionsBefore,
    positionsAfter,
    stepped,
    wasDoubleStep,
    hops,
  };
}

/**
 * Strip non-alphabetic characters and encipher an entire message from config.positions,
 * returning the step-by-step trace for every letter.
 */
export function traceMessage(config: EnigmaConfig, rawText: string): EnigmaMessageTrace {
  const cleaned = rawText.toUpperCase().replace(/[^A-Z]/g, '');
  const traces: EnigmaStepTrace[] = [];
  let positions: [number, number, number] = [
    mod26(config.positions[0]),
    mod26(config.positions[1]),
    mod26(config.positions[2]),
  ];

  for (let i = 0; i < cleaned.length; i += 1) {
    const trace = traceLetter(config, positions, cleaned[i], i);
    traces.push(trace);
    positions = trace.positionsAfter;
  }

  return {
    traces,
    finalPositions: positions,
    plaintext: cleaned,
    ciphertext: traces.map((t) => t.outputChar).join(''),
  };
}
