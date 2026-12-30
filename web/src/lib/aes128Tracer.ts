/**
 * Pure deterministic AES-128 (Rijndael) round-by-round state tracer.
 *
 * Implements NIST FIPS 197 (Advanced Encryption Standard) for 128-bit keys
 * (Nk = 4, Nb = 4, Nr = 10) using column-major 4x4 state matrices so every
 * intermediate transformation (SubBytes, ShiftRows, MixColumns, AddRoundKey)
 * can be inspected and compared for avalanche diffusion.
 *
 * Educational visualization engine — not intended for production security.
 */

export type AesOperation =
  | 'Input'
  | 'SubBytes'
  | 'ShiftRows'
  | 'MixColumns'
  | 'AddRoundKey';

export interface AesStep {
  /** Sequential step index from 0 (Input) through 40 (Round 10 AddRoundKey). */
  index: number;
  /** Round number (0 for initial state & AddRoundKey, 1..10 for cipher rounds). */
  round: number;
  /** Sub-step transformation name. */
  operation: AesOperation;
  /** 16-byte state after this operation (column-major: index = col * 4 + row). */
  state: number[];
  /** 16-byte state immediately prior to this operation. */
  prevState: number[];
  /** Active 16-byte round key when operation is AddRoundKey, otherwise null. */
  roundKey: number[] | null;
  /** Flat byte indices (0..15) whose value changed during this step. */
  changedIndices: number[];
}

export interface AesTrace {
  plaintext: number[];
  key: number[];
  ciphertext: number[];
  roundKeys: number[][];
  steps: AesStep[];
}

export interface AesPreset {
  id: string;
  label: string;
  citation: string;
  plaintextHex: string;
  keyHex: string;
  expectedCiphertextHex: string;
}

export interface MixColumnCellBreakdown {
  row: number;
  col: number;
  coefficients: [number, number, number, number];
  columnInputs: [number, number, number, number];
  products: [number, number, number, number];
  result: number;
}

export const AES_SBOX: readonly number[] = [
  0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
  0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
  0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
  0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
  0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
  0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
  0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
  0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
  0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
  0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
  0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
  0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
  0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
  0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
  0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
  0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16,
];

const RCON: readonly number[] = [
  0x00, 0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36,
];

const MIX_COLUMNS_MATRIX: readonly [number, number, number, number][] = [
  [2, 3, 1, 1],
  [1, 2, 3, 1],
  [1, 1, 2, 3],
  [3, 1, 1, 2],
];

export const AES_PRESETS: readonly AesPreset[] = [
  {
    id: 'fips-197-b',
    label: 'FIPS 197 Appendix B',
    citation: 'NIST FIPS 197, Appendix B — Cipher Example',
    plaintextHex: '3243f6a8885a308d313198a2e0370734',
    keyHex: '2b7e151628aed2a6abf7158809cf4f3c',
    expectedCiphertextHex: '3925841d02dc09fbdc118597196a0b32',
  },
  {
    id: 'fips-197-c1',
    label: 'FIPS 197 Appendix C.1',
    citation: 'NIST FIPS 197, Appendix C.1 — AES-128 Test Vector',
    plaintextHex: '00112233445566778899aabbccddeeff',
    keyHex: '000102030405060708090a0b0c0d0e0f',
    expectedCiphertextHex: '69c4e0d86a7b0430d8cdb78070b4c55a',
  },
  {
    id: 'zero-block',
    label: 'All-Zero Block',
    citation: 'Zero plaintext & zero key diffusion baseline',
    plaintextHex: '00000000000000000000000000000000',
    keyHex: '00000000000000000000000000000000',
    expectedCiphertextHex: '66e94bd4ef8a2c3b884cfa59ca342b2e',
  },
];

/** Multiply a byte by x (0x02) in GF(2^8) modulo x^8 + x^4 + x^3 + x + 1 (0x11b). */
export function xtime(value: number): number {
  const b = value & 0xff;
  return (b & 0x80) !== 0 ? ((b << 1) ^ 0x1b) & 0xff : (b << 1) & 0xff;
}

/** Multiply a byte by 1, 2, or 3 in GF(2^8). */
export function mulGfSmall(byte: number, coeff: number): number {
  const b = byte & 0xff;
  if (coeff === 1) return b;
  if (coeff === 2) return xtime(b);
  if (coeff === 3) return xtime(b) ^ b;
  throw new Error(`Unsupported MixColumns coefficient: ${coeff}`);
}

/** Expand a 16-byte AES-128 key into 11 16-byte round keys (44 32-bit words). */
export function expandKey128(key: readonly number[]): number[][] {
  if (key.length !== 16) {
    throw new Error('AES-128 key must be exactly 16 bytes');
  }

  const words: number[][] = [];
  for (let i = 0; i < 4; i++) {
    words.push([
      key[i * 4] & 0xff,
      key[i * 4 + 1] & 0xff,
      key[i * 4 + 2] & 0xff,
      key[i * 4 + 3] & 0xff,
    ]);
  }

  for (let idx = 4; idx < 44; idx++) {
    let temp = [...words[idx - 1]];
    if (idx % 4 === 0) {
      // RotWord + SubWord + Rcon
      temp = [
        AES_SBOX[temp[1]] ^ RCON[idx / 4],
        AES_SBOX[temp[2]],
        AES_SBOX[temp[3]],
        AES_SBOX[temp[0]],
      ];
    }
    const prev = words[idx - 4];
    words.push([
      prev[0] ^ temp[0],
      prev[1] ^ temp[1],
      prev[2] ^ temp[2],
      prev[3] ^ temp[3],
    ]);
  }

  const roundKeys: number[][] = [];
  for (let round = 0; round <= 10; round++) {
    const rk: number[] = [];
    for (let w = 0; w < 4; w++) {
      rk.push(...words[round * 4 + w]);
    }
    roundKeys.push(rk);
  }
  return roundKeys;
}

export function addRoundKey(state: readonly number[], roundKey: readonly number[]): number[] {
  return state.map((byte, i) => (byte ^ roundKey[i]) & 0xff);
}

export function subBytes(state: readonly number[]): number[] {
  return state.map((byte) => AES_SBOX[byte & 0xff]);
}

/**
 * ShiftRows on a column-major 4x4 state:
 * Row r is cyclically shifted left by r positions.
 * Cell (row, col) receives previous cell (row, (col + row) % 4).
 */
export function shiftRows(state: readonly number[]): number[] {
  const next = new Array<number>(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      const srcCol = (col + row) % 4;
      next[col * 4 + row] = state[srcCol * 4 + row];
    }
  }
  return next;
}

export function mixColumns(state: readonly number[]): number[] {
  const next = new Array<number>(16);
  for (let col = 0; col < 4; col++) {
    const idx = col * 4;
    const c0 = state[idx];
    const c1 = state[idx + 1];
    const c2 = state[idx + 2];
    const c3 = state[idx + 3];

    next[idx] = mulGfSmall(c0, 2) ^ mulGfSmall(c1, 3) ^ c2 ^ c3;
    next[idx + 1] = c0 ^ mulGfSmall(c1, 2) ^ mulGfSmall(c2, 3) ^ c3;
    next[idx + 2] = c0 ^ c1 ^ mulGfSmall(c2, 2) ^ mulGfSmall(c3, 3);
    next[idx + 3] = mulGfSmall(c0, 3) ^ c1 ^ c2 ^ mulGfSmall(c3, 2);
  }
  return next;
}

function getChangedIndices(prev: readonly number[], curr: readonly number[]): number[] {
  const changed: number[] = [];
  for (let i = 0; i < 16; i++) {
    if (prev[i] !== curr[i]) {
      changed.push(i);
    }
  }
  return changed;
}

/**
 * Execute full AES-128 encryption and record every intermediate state matrix.
 * Produces 41 deterministic steps:
 * - Step 0: Round 0 Input
 * - Step 1: Round 0 AddRoundKey
 * - Steps 2..37: Rounds 1..9 (SubBytes, ShiftRows, MixColumns, AddRoundKey)
 * - Steps 38..40: Round 10 (SubBytes, ShiftRows, AddRoundKey)
 */
export function traceAes128(plaintext: readonly number[], key: readonly number[]): AesTrace {
  if (plaintext.length !== 16) {
    throw new Error('AES-128 plaintext block must be exactly 16 bytes');
  }
  if (key.length !== 16) {
    throw new Error('AES-128 key must be exactly 16 bytes');
  }

  const normalizedPlaintext = plaintext.map((b) => b & 0xff);
  const normalizedKey = key.map((b) => b & 0xff);
  const roundKeys = expandKey128(normalizedKey);
  const steps: AesStep[] = [];

  let current = [...normalizedPlaintext];

  const pushStep = (
    round: number,
    operation: AesOperation,
    nextState: number[],
    roundKey: number[] | null
  ) => {
    const prevState = [...current];
    steps.push({
      index: steps.length,
      round,
      operation,
      state: nextState,
      prevState,
      roundKey,
      changedIndices: operation === 'Input' ? [] : getChangedIndices(prevState, nextState),
    });
    current = nextState;
  };

  // Round 0: Input + Initial AddRoundKey
  pushStep(0, 'Input', [...normalizedPlaintext], null);
  pushStep(0, 'AddRoundKey', addRoundKey(current, roundKeys[0]), roundKeys[0]);

  // Rounds 1..9
  for (let round = 1; round <= 9; round++) {
    pushStep(round, 'SubBytes', subBytes(current), null);
    pushStep(round, 'ShiftRows', shiftRows(current), null);
    pushStep(round, 'MixColumns', mixColumns(current), null);
    pushStep(round, 'AddRoundKey', addRoundKey(current, roundKeys[round]), roundKeys[round]);
  }

  // Round 10 (Final Round — omits MixColumns)
  pushStep(10, 'SubBytes', subBytes(current), null);
  pushStep(10, 'ShiftRows', shiftRows(current), null);
  pushStep(10, 'AddRoundKey', addRoundKey(current, roundKeys[10]), roundKeys[10]);

  return {
    plaintext: normalizedPlaintext,
    key: normalizedKey,
    ciphertext: [...current],
    roundKeys,
    steps,
  };
}

/** Parse a 32-character hexadecimal string (spaces optional) into 16 bytes. */
export function parseHexBlock(hex: string): number[] | null {
  const cleaned = hex.replace(/\s+/g, '');
  if (!/^[0-9a-fA-F]{32}$/.test(cleaned)) {
    return null;
  }
  const bytes: number[] = [];
  for (let i = 0; i < 32; i += 2) {
    bytes.push(parseInt(cleaned.slice(i, i + 2), 16));
  }
  return bytes;
}

export function formatByte(byte: number): string {
  return (byte & 0xff).toString(16).padStart(2, '0');
}

export function formatHexBlock(bytes: readonly number[]): string {
  return bytes.map(formatByte).join('');
}

export function formatBinary(byte: number): string {
  return (byte & 0xff).toString(2).padStart(8, '0');
}

export function popcount8(byte: number): number {
  let n = byte & 0xff;
  let count = 0;
  while (n !== 0) {
    count += n & 1;
    n >>= 1;
  }
  return count;
}

export function hammingDistance(a: readonly number[], b: readonly number[]): number {
  const len = Math.min(a.length, b.length);
  let total = 0;
  for (let i = 0; i < len; i++) {
    total += popcount8(a[i] ^ b[i]);
  }
  return total;
}

/**
 * Flip a single bit in a 16-byte block.
 * @param bytes Source 16-byte array
 * @param byteIndex Flat byte index (0..15)
 * @param bitFromLsb Bit position 0 (LSB, 0x01) through 7 (MSB, 0x80)
 */
export function flipBit(bytes: readonly number[], byteIndex: number, bitFromLsb: number): number[] {
  const next = [...bytes];
  if (byteIndex >= 0 && byteIndex < next.length && bitFromLsb >= 0 && bitFromLsb <= 7) {
    next[byteIndex] = (next[byteIndex] ^ (1 << bitFromLsb)) & 0xff;
  }
  return next;
}

/** Return S-Box row/column nibbles and substituted value for a byte. */
export function getSBoxLookup(inputByte: number) {
  const b = inputByte & 0xff;
  const rowNibble = (b >> 4) & 0x0f;
  const colNibble = b & 0x0f;
  const outputByte = AES_SBOX[b];
  return {
    inputByte: b,
    rowNibble,
    colNibble,
    outputByte,
  };
}

/** Compute the exact GF(2^8) linear combination producing state[col * 4 + row] in MixColumns. */
export function getMixColumnBreakdown(
  prevState: readonly number[],
  row: number,
  col: number
): MixColumnCellBreakdown {
  const idx = col * 4;
  const columnInputs: [number, number, number, number] = [
    prevState[idx],
    prevState[idx + 1],
    prevState[idx + 2],
    prevState[idx + 3],
  ];
  const coefficients = MIX_COLUMNS_MATRIX[row];
  const products: [number, number, number, number] = [
    mulGfSmall(columnInputs[0], coefficients[0]),
    mulGfSmall(columnInputs[1], coefficients[1]),
    mulGfSmall(columnInputs[2], coefficients[2]),
    mulGfSmall(columnInputs[3], coefficients[3]),
  ];
  const result = products[0] ^ products[1] ^ products[2] ^ products[3];
  return {
    row,
    col,
    coefficients,
    columnInputs,
    products,
    result,
  };
}

/** Convert flat column-major index (0..15) to { row, col }. */
export function indexToCoords(index: number): { row: number; col: number } {
  return {
    row: index % 4,
    col: Math.floor(index / 4),
  };
}

/** Convert { row, col } to flat column-major index (0..15). */
export function coordsToIndex(row: number, col: number): number {
  return col * 4 + row;
}
