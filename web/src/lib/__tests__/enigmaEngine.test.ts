import {
  ALPHABET,
  ENIGMA_PRESETS,
  REFLECTOR_SPECS,
  buildPlugboardMap,
  indexToLetter,
  parsePlugboardInput,
  stepRotors,
  traceLetter,
  traceMessage,
  type EnigmaConfig,
} from '@/src/lib/enigmaEngine';

describe('enigmaEngine', () => {
  const baselineConfig: EnigmaConfig = {
    rotors: ['I', 'II', 'III'],
    reflector: 'UKW-B',
    rings: [0, 0, 0],
    positions: [0, 0, 0],
    plugboard: [],
  };

  it('matches the canonical Enigma I known-answer vector (I-II-III, UKW-B, AAA, AAAAA -> BDZGO)', () => {
    const res = traceMessage(baselineConfig, 'AAAAA');
    expect(res.ciphertext).toBe('BDZGO');
    expect(res.traces).toHaveLength(5);
    expect(res.finalPositions).toEqual([0, 0, 5]); // AAF
  });

  it('implements authentic pawl-and-ratchet double-stepping (ADU -> ADV -> AEW -> BFX -> BFY)', () => {
    const config: EnigmaConfig = {
      ...baselineConfig,
      positions: [0, 3, 20], // A, D, U
    };

    const res = traceMessage(config, 'AAAA');
    const windows = res.traces.map((t) =>
      t.positionsAfter.map(indexToLetter).join('')
    );

    expect(windows).toEqual(['ADV', 'AEW', 'BFX', 'BFY']);
    expect(res.traces[0].wasDoubleStep).toBe(false);
    expect(res.traces[1].wasDoubleStep).toBe(false);
    expect(res.traces[2].wasDoubleStep).toBe(true);
    expect(res.traces[2].stepped).toEqual([true, true, true]);
    expect(res.traces[3].wasDoubleStep).toBe(false);
    expect(res.traces[3].stepped).toEqual([false, false, true]);
  });

  it('steps normally when only the right rotor reaches its notch', () => {
    // Rotor III notch is V (21)
    const step1 = stepRotors(['I', 'II', 'III'], [0, 0, 20]); // AAU -> AAV
    expect(step1.positionsAfter).toEqual([0, 0, 21]);
    expect(step1.stepped).toEqual([false, false, true]);
    expect(step1.wasDoubleStep).toBe(false);

    const step2 = stepRotors(['I', 'II', 'III'], step1.positionsAfter); // AAV -> ABW
    expect(step2.positionsAfter).toEqual([0, 1, 22]);
    expect(step2.stepped).toEqual([false, true, true]);
    expect(step2.wasDoubleStep).toBe(false);
  });

  it('satisfies exact reciprocity across rotors, reflectors, ring settings, and plugboard pairs', () => {
    const configs: EnigmaConfig[] = [
      baselineConfig,
      ...ENIGMA_PRESETS.map((p) => p.config),
      {
        rotors: ['V', 'III', 'I'],
        reflector: 'UKW-C',
        rings: [14, 15, 16], // O, P, Q
        positions: [12, 2, 10], // M, C, K
        plugboard: [
          ['A', 'D'],
          ['F', 'T'],
          ['L', 'Y'],
          ['U', 'X'],
        ],
      },
    ];

    const plaintext = 'WETTERBERICHTVOMDIENSTAG';

    for (const cfg of configs) {
      const encrypted = traceMessage(cfg, plaintext);
      const decrypted = traceMessage(cfg, encrypted.ciphertext);
      expect(decrypted.ciphertext).toBe(plaintext);
    }
  });

  it('never encrypts any letter to itself (reflector fixed-point-free involution invariant)', () => {
    // Verify reflectors themselves are involutions with no fixed points
    for (const spec of Object.values(REFLECTOR_SPECS)) {
      for (let i = 0; i < 26; i += 1) {
        const mapped = spec.wiring.charCodeAt(i) - 65;
        expect(mapped).not.toBe(i);
        expect(spec.wiring.charCodeAt(mapped) - 65).toBe(i);
      }
    }

    // Verify full machine never self-encrypts across all 26 letters and varied rotor states
    const testPositions: [number, number, number][] = [
      [0, 0, 0],
      [0, 4, 21],
      [13, 7, 25],
      [25, 25, 25],
    ];

    for (const preset of ENIGMA_PRESETS) {
      for (const pos of testPositions) {
        for (const ch of ALPHABET) {
          const trace = traceLetter(preset.config, pos, ch);
          expect(trace.outputChar).not.toBe(ch);
        }
      }
    }
  });

  it('captures a continuous 9-hop electrical path from plugboard-in through reflector to plugboard-out', () => {
    const config: EnigmaConfig = {
      rotors: ['I', 'II', 'III'],
      reflector: 'UKW-B',
      rings: [1, 2, 3],
      positions: [0, 0, 0],
      plugboard: [
        ['A', 'M'],
        ['E', 'Z'],
      ],
    };

    const trace = traceLetter(config, config.positions, 'A');
    expect(trace.hops).toHaveLength(9);
    expect(trace.hops[0].id).toBe('plugboard-in');
    expect(trace.hops[0].inputLetter).toBe('A');
    expect(trace.hops[0].outputLetter).toBe('M');
    expect(trace.hops[4].id).toBe('reflector');
    expect(trace.hops[4].inputLetter).not.toBe(trace.hops[4].outputLetter);
    expect(trace.hops[8].id).toBe('plugboard-out');
    expect(trace.hops[8].outputLetter).toBe(trace.outputChar);

    // Every hop's output must equal the next hop's input
    for (let i = 0; i < trace.hops.length - 1; i += 1) {
      expect(trace.hops[i].outputLetter).toBe(trace.hops[i + 1].inputLetter);
      expect(trace.hops[i].outputIndex).toBe(trace.hops[i + 1].inputIndex);
    }
  });

  it('enforces plugboard symmetry and validates malformed plugboard input', () => {
    const map = buildPlugboardMap([
      ['A', 'Z'],
      ['B', 'Y'],
    ]);
    expect(map[0]).toBe(25);
    expect(map[25]).toBe(0);
    expect(map[1]).toBe(24);
    expect(map[24]).toBe(1);
    expect(map[2]).toBe(2);

    expect(parsePlugboardInput('ab cd ef')).toEqual({
      pairs: [
        ['A', 'B'],
        ['C', 'D'],
        ['E', 'F'],
      ],
      error: null,
    });
    expect(parsePlugboardInput('AA').error).toMatch(/itself/i);
    expect(parsePlugboardInput('AB BC').error).toMatch(/already wired/i);
    expect(parsePlugboardInput('ABC').error).toMatch(/Invalid pair/i);
  });
});
