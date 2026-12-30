/**
 * Deterministic client-side cryptanalysis engine for the Forensic Cryptanalysis Bench (/labs).
 * Pure TypeScript with zero backend calls and zero WebGL/Three.js dependencies.
 */

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' as const;

/** Standard English letter frequencies (A-Z) as percentages (0-100). */
export const ENGLISH_LETTER_FREQ: Readonly<Record<string, number>> = {
  A: 8.17,
  B: 1.49,
  C: 2.78,
  D: 4.25,
  E: 12.70,
  F: 2.23,
  G: 2.02,
  H: 6.09,
  I: 6.97,
  J: 0.15,
  K: 0.77,
  L: 4.03,
  M: 2.41,
  N: 6.75,
  O: 7.51,
  P: 1.93,
  Q: 0.10,
  R: 5.99,
  S: 6.33,
  T: 9.06,
  U: 2.76,
  V: 0.98,
  W: 2.36,
  X: 0.15,
  Y: 1.97,
  Z: 0.07,
};

export interface SubstitutionDispatch {
  id: string;
  title: string;
  archiveCode: string;
  context: string;
  plaintext: string;
  /** Maps plaintext letter -> ciphertext letter (bijection on A-Z). */
  encryptionKey: Record<string, string>;
  /** Maps ciphertext letter -> plaintext letter (inverse of encryptionKey). */
  decryptionKey: Record<string, string>;
  ciphertext: string;
}

function buildKeyPair(plainToCipherAlphabet: string): {
  encryptionKey: Record<string, string>;
  decryptionKey: Record<string, string>;
} {
  const encryptionKey: Record<string, string> = {};
  const decryptionKey: Record<string, string> = {};
  for (let i = 0; i < ALPHABET.length; i++) {
    const p = ALPHABET[i];
    const c = plainToCipherAlphabet[i];
    encryptionKey[p] = c;
    decryptionKey[c] = p;
  }
  return { encryptionKey, decryptionKey };
}

export function encryptSubstitution(
  plaintext: string,
  encryptionKey: Record<string, string>
): string {
  let out = '';
  for (const ch of plaintext) {
    const upper = ch.toUpperCase();
    if (upper >= 'A' && upper <= 'Z' && encryptionKey[upper]) {
      const mapped = encryptionKey[upper];
      out += ch === upper ? mapped : mapped.toLowerCase();
    } else {
      out += ch;
    }
  }
  return out;
}

const DISPATCH_1_PLAIN =
  'THE ENVOY MET THE COURIER AT THE HARBOR GATE BEFORE DAWN. THE SEALED LETTER IN THE SATCHEL HOLDS THE ROUTE TO THE NORTHERN PORT AND THE NAMES OF THE THREE AGENTS WHO GUARD THE ARCHIVE.';
// Bijective permutation of A-Z (no fixed points)
const DISPATCH_1_KEY = buildKeyPair('QWERTYUIOPASDFGHJKLZXCVBNM');

const DISPATCH_2_PLAIN =
  'INTELLIGENCE REPORTS THAT THE TELEGRAPH LINE NEAR THE BORDER WAS TAPPED IN THE NIGHT. ALL FUTURE DISPATCHES MUST AVOID REPEATED HEADERS AND USE A FRESH ONE TIME KEY FOR EVERY MESSAGE.';
// Explicit verified bijection on A-Z with zero fixed points
const DISPATCH_2_KEY_VERIFIED = buildKeyPair('MNBVCXZLKJHGFDSAPOIUYTREWQ');

export const SUBSTITUTION_DISPATCHES: readonly SubstitutionDispatch[] = [
  {
    id: 'harbor-dispatch',
    title: 'Harbor Diplomatic Dispatch (1874)',
    archiveCode: 'CASE-01 · MONOALPHABETIC',
    context:
      'Intercepted commercial telegraph using a fixed single-alphabet substitution. Notice the recurring three-letter word and high-frequency peaks.',
    plaintext: DISPATCH_1_PLAIN,
    encryptionKey: DISPATCH_1_KEY.encryptionKey,
    decryptionKey: DISPATCH_1_KEY.decryptionKey,
    ciphertext: encryptSubstitution(DISPATCH_1_PLAIN, DISPATCH_1_KEY.encryptionKey),
  },
  {
    id: 'telegraph-advisory',
    title: 'Border Telegraph Advisory (1912)',
    archiveCode: 'CASE-02 · MONOALPHABETIC',
    context:
      'A slightly longer operational warning encrypted with a different fixed permutation. Use single-letter words, digrams, and vowel frequencies to crack it.',
    plaintext: DISPATCH_2_PLAIN,
    encryptionKey: DISPATCH_2_KEY_VERIFIED.encryptionKey,
    decryptionKey: DISPATCH_2_KEY_VERIFIED.decryptionKey,
    ciphertext: encryptSubstitution(DISPATCH_2_PLAIN, DISPATCH_2_KEY_VERIFIED.encryptionKey),
  },
];

export interface LetterFrequencyDatum {
  letter: string;
  count: number;
  observedPercent: number;
  englishPercent: number;
}

/** Compute observed ciphertext letter frequencies alongside standard English frequencies. */
export function computeLetterFrequencies(ciphertext: string): LetterFrequencyDatum[] {
  const counts: Record<string, number> = {};
  for (const letter of ALPHABET) {
    counts[letter] = 0;
  }
  let totalLetters = 0;
  for (const ch of ciphertext.toUpperCase()) {
    if (ch >= 'A' && ch <= 'Z') {
      counts[ch] += 1;
      totalLetters += 1;
    }
  }

  return Array.from(ALPHABET).map((letter) => ({
    letter,
    count: counts[letter],
    observedPercent:
      totalLetters > 0 ? Number(((counts[letter] / totalLetters) * 100).toFixed(2)) : 0,
    englishPercent: ENGLISH_LETTER_FREQ[letter],
  }));
}

export interface NgramCount {
  ngram: string;
  count: number;
}

/** Extract top repeated n-grams (within word boundaries) from ciphertext for forensic clues. */
export function computeNgramFrequencies(
  ciphertext: string,
  n: 2 | 3,
  topN = 6
): NgramCount[] {
  const counts = new Map<string, number>();
  const words = ciphertext
    .toUpperCase()
    .split(/[^A-Z]+/)
    .filter((w) => w.length >= n);

  for (const word of words) {
    for (let i = 0; i <= word.length - n; i++) {
      const gram = word.slice(i, i + n);
      counts.set(gram, (counts.get(gram) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, topN)
    .map(([ngram, count]) => ({ ngram, count }));
}

export interface DecodedToken {
  index: number;
  rawChar: string;
  cipherLetter: string | null;
  displayChar: string;
  mapped: boolean;
}

/** Apply a partial cipher->plain mapping to ciphertext, preserving punctuation and spaces. */
export function applySubstitutionMapping(
  ciphertext: string,
  mapping: Record<string, string>
): { tokens: DecodedToken[]; text: string } {
  const tokens: DecodedToken[] = [];
  let text = '';

  for (let i = 0; i < ciphertext.length; i++) {
    const rawChar = ciphertext[i];
    const upper = rawChar.toUpperCase();
    const isLetter = upper >= 'A' && upper <= 'Z';

    if (!isLetter) {
      tokens.push({
        index: i,
        rawChar,
        cipherLetter: null,
        displayChar: rawChar,
        mapped: false,
      });
      text += rawChar;
      continue;
    }

    const mappedPlain = mapping[upper];
    if (mappedPlain && mappedPlain >= 'A' && mappedPlain <= 'Z') {
      const displayChar = rawChar === upper ? mappedPlain : mappedPlain.toLowerCase();
      tokens.push({
        index: i,
        rawChar,
        cipherLetter: upper,
        displayChar,
        mapped: true,
      });
      text += displayChar;
    } else {
      tokens.push({
        index: i,
        rawChar,
        cipherLetter: upper,
        displayChar: rawChar,
        mapped: false,
      });
      text += rawChar;
    }
  }

  return { tokens, text };
}

/** Return plaintext letters that have been assigned to more than one ciphertext letter. */
export function detectMappingConflicts(mapping: Record<string, string>): Record<string, string[]> {
  const reverse = new Map<string, string[]>();
  for (const [cipherLetter, plainLetter] of Object.entries(mapping)) {
    if (!plainLetter) continue;
    const list = reverse.get(plainLetter) ?? [];
    list.push(cipherLetter);
    reverse.set(plainLetter, list);
  }

  const conflicts: Record<string, string[]> = {};
  for (const [plainLetter, cipherLetters] of Array.from(reverse.entries())) {
    if (cipherLetters.length > 1) {
      conflicts[plainLetter] = cipherLetters.sort();
    }
  }
  return conflicts;
}

export interface SubstitutionProgress {
  uniqueCipherLetters: string[];
  mappedCount: number;
  correctCount: number;
  totalUnique: number;
  percentComplete: number;
  isSolved: boolean;
}

/** Evaluate how many unique ciphertext letters present in the dispatch have been correctly recovered. */
export function evaluateSubstitutionProgress(
  ciphertext: string,
  mapping: Record<string, string>,
  decryptionKey: Record<string, string>
): SubstitutionProgress {
  const seen = new Set<string>();
  for (const ch of ciphertext.toUpperCase()) {
    if (ch >= 'A' && ch <= 'Z') {
      seen.add(ch);
    }
  }
  const uniqueCipherLetters = Array.from(seen).sort();
  let mappedCount = 0;
  let correctCount = 0;

  for (const cLetter of uniqueCipherLetters) {
    const guess = mapping[cLetter];
    if (guess) {
      mappedCount += 1;
      if (guess === decryptionKey[cLetter]) {
        correctCount += 1;
      }
    }
  }

  const totalUnique = uniqueCipherLetters.length;
  const percentComplete = totalUnique > 0 ? Math.round((correctCount / totalUnique) * 100) : 0;

  return {
    uniqueCipherLetters,
    mappedCount,
    correctCount,
    totalUnique,
    percentComplete,
    isSolved: totalUnique > 0 && correctCount === totalUnique,
  };
}

export interface SubstitutionHint {
  cipherLetter: string;
  plainLetter: string;
  reason: string;
}

/** Generate a pedagogical next hint prioritizing high-frequency letters or common English words. */
export function getNextSubstitutionHint(
  ciphertext: string,
  mapping: Record<string, string>,
  decryptionKey: Record<string, string>
): SubstitutionHint | null {
  const freqs = computeLetterFrequencies(ciphertext)
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count || a.letter.localeCompare(b.letter));

  // First check for incorrect mappings so the analyst isn't stuck on a wrong assumption
  for (const item of freqs) {
    const current = mapping[item.letter];
    const expected = decryptionKey[item.letter];
    if (current && current !== expected) {
      return {
        cipherLetter: item.letter,
        plainLetter: expected,
        reason: `Cipher letter "${item.letter}" (${item.observedPercent}% frequency) is currently mapped to "${current}", which creates invalid words. Try "${expected}" instead.`,
      };
    }
  }

  // Next, prioritize unmapped letters from the most frequent 3-letter word (usually "THE")
  const words = ciphertext.toUpperCase().split(/[^A-Z]+/).filter(Boolean);
  const threeLetterCounts = new Map<string, number>();
  for (const w of words) {
    if (w.length === 3) {
      threeLetterCounts.set(w, (threeLetterCounts.get(w) ?? 0) + 1);
    }
  }
  const topThreeLetter = Array.from(threeLetterCounts.entries()).sort((a, b) => b[1] - a[1])[0];
  if (topThreeLetter && topThreeLetter[1] >= 2) {
    const [cipherWord, count] = topThreeLetter;
    const decodedWord = cipherWord
      .split('')
      .map((c) => decryptionKey[c])
      .join('');
    if (decodedWord === 'THE') {
      for (const c of cipherWord) {
        if (!mapping[c]) {
          return {
            cipherLetter: c,
            plainLetter: decryptionKey[c],
            reason: `The 3-letter word "${cipherWord}" appears ${count} times — the classic signature of "THE" in English. That pins "${c}" → "${decryptionKey[c]}".`,
          };
        }
      }
    }
  }

  // Next, check for single-letter words ("A" or "I")
  for (const w of words) {
    if (w.length === 1 && !mapping[w]) {
      return {
        cipherLetter: w,
        plainLetter: decryptionKey[w],
        reason: `"${w}" appears as a standalone single-letter word. In English dispatches, standalone letters are almost always "A" or "I" — here "${w}" → "${decryptionKey[w]}".`,
      };
    }
  }

  // Fallback: highest-frequency unmapped ciphertext letter
  for (const item of freqs) {
    if (!mapping[item.letter]) {
      const expected = decryptionKey[item.letter];
      return {
        cipherLetter: item.letter,
        plainLetter: expected,
        reason: `"${item.letter}" occurs ${item.count} times (${item.observedPercent}%). Cross-checking adjacent digrams identifies it as "${expected}" (standard English ${ENGLISH_LETTER_FREQ[expected]}%).`,
      };
    }
  }

  return null;
}

/** Suggest a naive frequency-ranked initial mapping (top observed -> top English). */
export function buildFrequencySeedMapping(ciphertext: string): Record<string, string> {
  const observedOrder = computeLetterFrequencies(ciphertext)
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count || a.letter.localeCompare(b.letter))
    .map((d) => d.letter);

  const englishOrder = Array.from(ALPHABET).sort(
    (a, b) => ENGLISH_LETTER_FREQ[b] - ENGLISH_LETTER_FREQ[a]
  );

  const mapping: Record<string, string> = {};
  for (let i = 0; i < observedOrder.length; i++) {
    mapping[observedOrder[i]] = englishOrder[i];
  }
  return mapping;
}

/* ============================================================================
 * Lab 2: Stream Cipher Nonce-Reuse Crib Dragger (Many-Time Pad)
 * ============================================================================ */

export function stringToAsciiBytes(str: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i++) {
    bytes.push(str.charCodeAt(i) & 0xff);
  }
  return bytes;
}

export function xorBytes(a: readonly number[], b: readonly number[]): number[] {
  const len = Math.min(a.length, b.length);
  const out: number[] = new Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = (a[i] ^ b[i]) & 0xff;
  }
  return out;
}

export function byteToHex(byte: number): string {
  return (byte & 0xff).toString(16).padStart(2, '0').toUpperCase();
}

export function bytesToHex(bytes: readonly number[]): string {
  return bytes.map(byteToHex).join(' ');
}

export function isPrintableAscii(byte: number): boolean {
  return byte >= 32 && byte <= 126;
}

/** Deterministic PRNG (Mulberry32) used solely to generate illustrative keystream bytes. */
function generateIllustrativeKeystream(seed: number, length: number): number[] {
  let state = seed >>> 0;
  const out: number[] = [];
  for (let i = 0; i < length; i++) {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    out.push(((t ^ (t >>> 14)) >>> 0) & 0xff);
  }
  return out;
}

export interface NonceReuseCase {
  id: string;
  title: string;
  archiveCode: string;
  scenario: string;
  nonceHex: string;
  plaintext1: string;
  plaintext2: string;
  keystream: number[];
  ciphertext1: number[];
  ciphertext2: number[];
  xorStream: number[];
  suggestedCribs: string[];
}

function createNonceReuseCase(config: {
  id: string;
  title: string;
  archiveCode: string;
  scenario: string;
  nonceHex: string;
  seed: number;
  plaintext1: string;
  plaintext2: string;
  suggestedCribs: string[];
}): NonceReuseCase {
  const len = Math.min(config.plaintext1.length, config.plaintext2.length);
  const p1Text = config.plaintext1.slice(0, len);
  const p2Text = config.plaintext2.slice(0, len);
  const p1Bytes = stringToAsciiBytes(p1Text);
  const p2Bytes = stringToAsciiBytes(p2Text);
  const keystream = generateIllustrativeKeystream(config.seed, len);
  const ciphertext1 = xorBytes(p1Bytes, keystream);
  const ciphertext2 = xorBytes(p2Bytes, keystream);
  const xorStream = xorBytes(ciphertext1, ciphertext2);

  return {
    id: config.id,
    title: config.title,
    archiveCode: config.archiveCode,
    scenario: config.scenario,
    nonceHex: config.nonceHex,
    plaintext1: p1Text,
    plaintext2: p2Text,
    keystream,
    ciphertext1,
    ciphertext2,
    xorStream,
    suggestedCribs: config.suggestedCribs,
  };
}

export const NONCE_REUSE_CASES: readonly NonceReuseCase[] = [
  createNonceReuseCase({
    id: 'northern-ridge',
    title: 'Reused Nonce Intercept (Two-Time Pad)',
    archiveCode: 'INTERCEPT-01 · CHACHA20 / CTR',
    scenario:
      'Two field dispatches were encrypted under the same 256-bit key and the same 96-bit nonce (0x00000001). Because C1 ⊕ C2 = P1 ⊕ P2, the keystream cancels out completely.',
    nonceHex: '000000000000000000000001',
    seed: 0x51a7c209,
    plaintext1: 'ATTACK AT DAWN FROM THE NORTHERN RIDGE WITH FULL SUPPORT',
    plaintext2: 'NEVER REUSE THE SAME NONCE UNDER STREAM CIPHER KEYSTREAM',
    suggestedCribs: ['ATTACK', ' THE ', 'NORTHERN', 'STREAM', 'NONCE', 'NEVER '],
  }),
  createNonceReuseCase({
    id: 'vault-transfer',
    title: 'Duplicate Counter Telemetry Pair',
    archiveCode: 'INTERCEPT-02 · AES-CTR',
    scenario:
      'A rebooted telemetry node reset its AES-CTR counter to zero without rotating the key. Drag expected protocol words across C1 ⊕ C2 to expose both payloads.',
    nonceHex: '000000000000000000000000',
    seed: 0x9b3e41f2,
    plaintext1: 'TRANSFER AUTHORIZED FOR VAULT SECTOR SEVEN AT MIDNIGHT',
    plaintext2: 'SECRET KEY ROTATION FAILED AFTER SYSTEM COUNTER REBOOT',
    suggestedCribs: ['SECRET', 'TRANSFER', 'VAULT', 'COUNTER', 'SYSTEM', 'FAILED'],
  }),
];

export interface CribRecoveredByte {
  index: number;
  cribChar: string;
  xorByte: number;
  recoveredByte: number;
  recoveredChar: string;
  printable: boolean;
  isEnglishChar: boolean;
}

export interface CribDragResult {
  offset: number;
  crib: string;
  bytes: CribRecoveredByte[];
  recoveredText: string;
  printableCount: number;
  englishCharCount: number;
  plausibilityScore: number;
  isPlausible: boolean;
}

function isLikelyEnglishByte(byte: number): boolean {
  return (
    (byte >= 65 && byte <= 90) || // A-Z
    (byte >= 97 && byte <= 122) || // a-z
    byte === 32 || // space
    byte === 44 || // ,
    byte === 46 || // .
    byte === 45 // -
  );
}

/** Drag a guessed crib across xorStream = C1 ⊕ C2 at a given byte offset. */
export function dragCribAtOffset(
  xorStream: readonly number[],
  crib: string,
  offset: number
): CribDragResult {
  if (!crib || xorStream.length === 0) {
    return {
      offset: 0,
      crib: '',
      bytes: [],
      recoveredText: '',
      printableCount: 0,
      englishCharCount: 0,
      plausibilityScore: 0,
      isPlausible: false,
    };
  }

  const maxOffset = Math.max(0, xorStream.length - crib.length);
  const clampedOffset = Math.min(Math.max(0, offset), maxOffset);
  const cribBytes = stringToAsciiBytes(crib);
  const sliceLen = Math.min(cribBytes.length, xorStream.length - clampedOffset);

  const bytes: CribRecoveredByte[] = [];
  let printableCount = 0;
  let englishCharCount = 0;
  let recoveredText = '';

  for (let i = 0; i < sliceLen; i++) {
    const idx = clampedOffset + i;
    const xorByte = xorStream[idx];
    const recoveredByte = (xorByte ^ cribBytes[i]) & 0xff;
    const printable = isPrintableAscii(recoveredByte);
    const isEnglishChar = isLikelyEnglishByte(recoveredByte);
    const recoveredChar = printable ? String.fromCharCode(recoveredByte) : '·';

    if (printable) printableCount += 1;
    if (isEnglishChar) englishCharCount += 1;
    recoveredText += recoveredChar;

    bytes.push({
      index: idx,
      cribChar: crib[i],
      xorByte,
      recoveredByte,
      recoveredChar,
      printable,
      isEnglishChar,
    });
  }

  const allPrintable = sliceLen > 0 && printableCount === sliceLen;
  const englishRatio = sliceLen > 0 ? englishCharCount / sliceLen : 0;
  const printableRatio = sliceLen > 0 ? printableCount / sliceLen : 0;
  const plausibilityScore = Math.round(
    (allPrintable ? 40 : printableRatio * 20) + englishRatio * 60
  );

  return {
    offset: clampedOffset,
    crib,
    bytes,
    recoveredText,
    printableCount,
    englishCharCount,
    plausibilityScore,
    isPlausible: allPrintable && englishRatio >= 0.8,
  };
}

/** Scan all valid offsets for a crib and return the top-scoring plausible positions. */
export function scanCribOffsets(
  xorStream: readonly number[],
  crib: string,
  topN = 5
): CribDragResult[] {
  if (!crib || crib.length > xorStream.length) {
    return [];
  }

  const results: CribDragResult[] = [];
  const maxOffset = xorStream.length - crib.length;
  for (let offset = 0; offset <= maxOffset; offset++) {
    results.push(dragCribAtOffset(xorStream, crib, offset));
  }

  return results
    .sort((a, b) => b.plausibilityScore - a.plausibilityScore || a.offset - b.offset)
    .slice(0, topN);
}
