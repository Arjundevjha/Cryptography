import {
  ALPHABET,
  NONCE_REUSE_CASES,
  SUBSTITUTION_DISPATCHES,
  applySubstitutionMapping,
  buildFrequencySeedMapping,
  bytesToHex,
  computeLetterFrequencies,
  computeNgramFrequencies,
  detectMappingConflicts,
  dragCribAtOffset,
  encryptSubstitution,
  evaluateSubstitutionProgress,
  getNextSubstitutionHint,
  isPrintableAscii,
  scanCribOffsets,
  stringToAsciiBytes,
  xorBytes,
} from '@/src/lib/cryptanalysis';

describe('Classical Frequency Analysis & Substitution Engine', () => {
  it('defines valid bijective substitution keys for every dispatch', () => {
    for (const dispatch of SUBSTITUTION_DISPATCHES) {
      const cipherSet = new Set(Object.values(dispatch.encryptionKey));
      expect(cipherSet.size).toBe(26);
      expect(Object.keys(dispatch.encryptionKey)).toHaveLength(26);

      // Inverse property: decrypting ciphertext with decryptionKey recovers plaintext exactly
      const { text } = applySubstitutionMapping(dispatch.ciphertext, dispatch.decryptionKey);
      expect(text).toBe(dispatch.plaintext);

      // Re-encrypting plaintext reproduces ciphertext
      expect(encryptSubstitution(dispatch.plaintext, dispatch.encryptionKey)).toBe(
        dispatch.ciphertext
      );
    }
  });

  it('computes letter frequencies summing to ~100% and extracts top trigrams', () => {
    const dispatch = SUBSTITUTION_DISPATCHES[0];
    const freqs = computeLetterFrequencies(dispatch.ciphertext);
    expect(freqs).toHaveLength(ALPHABET.length);

    const totalPercent = freqs.reduce((acc, f) => acc + f.observedPercent, 0);
    expect(totalPercent).toBeGreaterThan(99);
    expect(totalPercent).toBeLessThan(101);

    // The encrypted form of "THE" should be the top trigram in Dispatch 1
    const trigrams = computeNgramFrequencies(dispatch.ciphertext, 3, 5);
    const encryptedThe = encryptSubstitution('THE', dispatch.encryptionKey);
    expect(trigrams[0].ngram).toBe(encryptedThe);
    expect(trigrams[0].count).toBeGreaterThanOrEqual(6);
  });

  it('tracks partial mappings, conflicts, and completion accurately', () => {
    const dispatch = SUBSTITUTION_DISPATCHES[0];
    const cipherE = dispatch.encryptionKey['E'];
    const cipherT = dispatch.encryptionKey['T'];

    const partial = { [cipherE]: 'E', [cipherT]: 'E' };
    const conflicts = detectMappingConflicts(partial);
    expect(conflicts['E']).toEqual([cipherE, cipherT].sort());

    const partialProgress = evaluateSubstitutionProgress(
      dispatch.ciphertext,
      { [cipherE]: 'E' },
      dispatch.decryptionKey
    );
    expect(partialProgress.mappedCount).toBe(1);
    expect(partialProgress.correctCount).toBe(1);
    expect(partialProgress.isSolved).toBe(false);

    const fullProgress = evaluateSubstitutionProgress(
      dispatch.ciphertext,
      dispatch.decryptionKey,
      dispatch.decryptionKey
    );
    expect(fullProgress.isSolved).toBe(true);
    expect(fullProgress.percentComplete).toBe(100);
  });

  it('generates pedagogical hints and eventually solves any dispatch step-by-step', () => {
    const dispatch = SUBSTITUTION_DISPATCHES[0];
    const mapping: Record<string, string> = {};

    // First hint should leverage the repeated "THE" trigram
    const firstHint = getNextSubstitutionHint(
      dispatch.ciphertext,
      mapping,
      dispatch.decryptionKey
    );
    expect(firstHint).not.toBeNull();
    expect(firstHint?.reason).toMatch(/THE/);

    // Iteratively applying hints must solve the dispatch cleanly
    for (let step = 0; step < 30; step++) {
      const hint = getNextSubstitutionHint(dispatch.ciphertext, mapping, dispatch.decryptionKey);
      if (!hint) break;
      mapping[hint.cipherLetter] = hint.plainLetter;
    }

    const finalProgress = evaluateSubstitutionProgress(
      dispatch.ciphertext,
      mapping,
      dispatch.decryptionKey
    );
    expect(finalProgress.isSolved).toBe(true);
  });

  it('builds a non-empty frequency seed mapping covering observed letters', () => {
    const dispatch = SUBSTITUTION_DISPATCHES[0];
    const seed = buildFrequencySeedMapping(dispatch.ciphertext);
    expect(Object.keys(seed).length).toBeGreaterThan(10);
  });
});

describe('Stream Cipher Nonce-Reuse Crib Dragger Engine', () => {
  it('satisfies C1 XOR C2 === P1 XOR P2 for every intercept case', () => {
    for (const c of NONCE_REUSE_CASES) {
      const p1Bytes = stringToAsciiBytes(c.plaintext1);
      const p2Bytes = stringToAsciiBytes(c.plaintext2);
      const expectedXor = xorBytes(p1Bytes, p2Bytes);
      expect(c.xorStream).toEqual(expectedXor);
      expect(bytesToHex([0x0a, 0xff])).toBe('0A FF');
      expect(isPrintableAscii(65)).toBe(true);
      expect(isPrintableAscii(7)).toBe(false);
    }
  });

  it('recovers readable opposite plaintext when dragging a known crib at its exact offset', () => {
    const intercept = NONCE_REUSE_CASES[0];
    // "ATTACK" is at offset 0 of plaintext1 -> must recover "NEVER " from plaintext2
    const result = dragCribAtOffset(intercept.xorStream, 'ATTACK', 0);
    expect(result.recoveredText).toBe('NEVER ');
    expect(result.isPlausible).toBe(true);
    expect(result.plausibilityScore).toBe(100);

    // "STREAM" is at offset 33 of plaintext2 -> must recover "RIDGE " from plaintext1
    const streamOffset = intercept.plaintext2.indexOf('STREAM');
    const result2 = dragCribAtOffset(intercept.xorStream, 'STREAM', streamOffset);
    expect(result2.recoveredText).toBe('RIDGE ');
    expect(result2.isPlausible).toBe(true);
  });

  it('ranks the true crib offset at or near the top when scanning all offsets', () => {
    const intercept = NONCE_REUSE_CASES[0];
    const hits = scanCribOffsets(intercept.xorStream, 'NORTHERN', 5);
    const trueOffset = intercept.plaintext1.indexOf('NORTHERN');
    expect(hits.some((h) => h.offset === trueOffset && h.recoveredText === 'CE UNDER')).toBe(true);
  });
});
