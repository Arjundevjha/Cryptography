import {
  AES_PRESETS,
  AES_SBOX,
  coordsToIndex,
  expandKey128,
  flipBit,
  formatByte,
  formatHexBlock,
  getMixColumnBreakdown,
  getSBoxLookup,
  hammingDistance,
  indexToCoords,
  parseHexBlock,
  traceAes128,
} from '../aes128Tracer';

describe('aes128Tracer (NIST FIPS 197)', () => {
  it('verifies official NIST FIPS 197 Appendix B test vector and intermediate round states', () => {
    const preset = AES_PRESETS[0];
    const plaintext = parseHexBlock(preset.plaintextHex)!;
    const key = parseHexBlock(preset.keyHex)!;

    const trace = traceAes128(plaintext, key);

    // Total 41 steps: Input (1) + R0 AddRoundKey (1) + 9*4 (36) + R10*3 (3)
    expect(trace.steps).toHaveLength(41);
    expect(trace.roundKeys).toHaveLength(11);

    // Final ciphertext must match NIST FIPS 197 Appendix B
    expect(formatHexBlock(trace.ciphertext)).toBe('3925841d02dc09fbdc118597196a0b32');
    expect(formatHexBlock(trace.steps[40].state)).toBe('3925841d02dc09fbdc118597196a0b32');

    // Verify exact FIPS 197 Appendix B intermediate values
    // Round 0 AddRoundKey -> 193de3bea0f4e22b9ac68d2ae9f84808
    expect(formatHexBlock(trace.steps[1].state)).toBe('193de3bea0f4e22b9ac68d2ae9f84808');
    // Round 1 SubBytes -> d42711aee0bf98f1b8b45de51e415230
    expect(formatHexBlock(trace.steps[2].state)).toBe('d42711aee0bf98f1b8b45de51e415230');
    // Round 1 ShiftRows -> d4bf5d30e0b452aeb84111f11e2798e5
    expect(formatHexBlock(trace.steps[3].state)).toBe('d4bf5d30e0b452aeb84111f11e2798e5');
    // Round 1 MixColumns -> 046681e5e0cb199a48f8d37a2806264c
    expect(formatHexBlock(trace.steps[4].state)).toBe('046681e5e0cb199a48f8d37a2806264c');
    // Round 1 Round Key K1 -> a0fafe1788542cb123a339392a6c7605
    expect(formatHexBlock(trace.roundKeys[1])).toBe('a0fafe1788542cb123a339392a6c7605');
    // Round 1 AddRoundKey -> a49c7ff2689f352b6b5bea43026a5049
    expect(formatHexBlock(trace.steps[5].state)).toBe('a49c7ff2689f352b6b5bea43026a5049');
    // Round 10 Round Key K10 -> d014f9a8c9ee2589e13f0cc8b6630ca6
    expect(formatHexBlock(trace.roundKeys[10])).toBe('d014f9a8c9ee2589e13f0cc8b6630ca6');
  });

  it('verifies all built-in NIST / baseline presets against expected ciphertexts', () => {
    for (const preset of AES_PRESETS) {
      const pt = parseHexBlock(preset.plaintextHex);
      const key = parseHexBlock(preset.keyHex);
      expect(pt).not.toBeNull();
      expect(key).not.toBeNull();
      const trace = traceAes128(pt!, key!);
      expect(formatHexBlock(trace.ciphertext)).toBe(preset.expectedCiphertextHex);
    }
  });

  it('computes exact S-Box lookup and MixColumns GF(2^8) cell breakdown', () => {
    const lookup = getSBoxLookup(0x19);
    expect(lookup.rowNibble).toBe(1);
    expect(lookup.colNibble).toBe(9);
    expect(lookup.outputByte).toBe(0xd4);
    expect(AES_SBOX[0x19]).toBe(0xd4);

    // FIPS 197 Round 1 ShiftRows -> MixColumns column 0: [d4, bf, 5d, 30] -> [04, 66, 81, e5]
    const shiftRowsState = parseHexBlock('d4bf5d30e0b452aeb84111f11e2798e5')!;
    const cell0 = getMixColumnBreakdown(shiftRowsState, 0, 0);
    expect(cell0.result).toBe(0x04);
    expect(cell0.coefficients).toEqual([2, 3, 1, 1]);
    expect(getMixColumnBreakdown(shiftRowsState, 1, 0).result).toBe(0x66);
    expect(getMixColumnBreakdown(shiftRowsState, 2, 0).result).toBe(0x81);
    expect(getMixColumnBreakdown(shiftRowsState, 3, 0).result).toBe(0xe5);
  });

  it('demonstrates strong avalanche diffusion from a single 1-bit plaintext flip', () => {
    const pt = parseHexBlock(AES_PRESETS[0].plaintextHex)!;
    const key = parseHexBlock(AES_PRESETS[0].keyHex)!;
    const flipped = flipBit(pt, 0, 0);

    expect(hammingDistance(pt, flipped)).toBe(1);

    const traceA = traceAes128(pt, key);
    const traceB = traceAes128(flipped, key);

    // Step 0 (Input): 1 bit differs
    expect(hammingDistance(traceA.steps[0].state, traceB.steps[0].state)).toBe(1);
    // Final ciphertext: substantial avalanche (typically ~40-88 bits out of 128)
    const finalDist = hammingDistance(traceA.ciphertext, traceB.ciphertext);
    expect(finalDist).toBeGreaterThan(40);
    expect(finalDist).toBeLessThan(90);
  });

  it('validates hex parsing, formatting, coordinate helpers, and error guards', () => {
    expect(parseHexBlock('not-hex')).toBeNull();
    expect(parseHexBlock('3243f6a8')).toBeNull();
    expect(parseHexBlock('3243 f6a8 885a 308d 3131 98a2 e037 0734')).toHaveLength(16);
    expect(formatByte(0x0a)).toBe('0a');
    expect(indexToCoords(coordsToIndex(2, 3))).toEqual({ row: 2, col: 3 });

    expect(() => expandKey128([0, 1, 2])).toThrow(/16 bytes/);
    expect(() => traceAes128([0], new Array(16).fill(0))).toThrow(/16 bytes/);
    expect(() => traceAes128(new Array(16).fill(0), [0])).toThrow(/16 bytes/);
  });
});
