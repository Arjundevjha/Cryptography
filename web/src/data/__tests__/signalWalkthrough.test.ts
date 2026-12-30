import fs from 'fs';
import path from 'path';
import {
  EXHIBIT_CATALOG,
  getExhibitById,
  type ExhibitCatalogEntry,
} from '../exhibitCatalog';
import {
  createInitialRatchetSession,
  getMessageSecurityStatus,
  sendRatchetMessage,
  SIGNAL_GLOSSARY,
  SIGNAL_REFERENCES,
  SIGNAL_STAGES,
  toggleKeyCompromise,
  validateSignalWalkthrough,
  X3DH_OPERATIONS,
  type SignalStage,
} from '../signalWalkthrough';

const SIGNAL_SPEC_PATTERN = /^(?:X3DH|Double Ratchet|XEdDSA) §\d+(?:\.\d+)*$/;

describe('Signal Protocol (X3DH + Double Ratchet) Walkthrough Data Contract', () => {
  it('defines 6 ordered stages covering X3DH, Symmetric Ratchet, DH Ratchet, and AEAD framing', () => {
    expect(SIGNAL_STAGES).toHaveLength(6);
    expect(SIGNAL_STAGES.map((stage) => stage.id)).toEqual([
      'prekey-bundle',
      'x3dh-agreement',
      'x3dh-kdf',
      'symmetric-ratchet',
      'dh-ratchet',
      'aead-delivery',
    ]);
    expect(SIGNAL_STAGES.map((stage) => stage.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('passes validateSignalWalkthrough against EXHIBIT_CATALOG and links canonical exhibits', () => {
    const result = validateSignalWalkthrough(SIGNAL_STAGES, EXHIBIT_CATALOG);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);

    const allExhibitIds = new Set(SIGNAL_STAGES.flatMap((s) => s.relatedExhibitIds));
    for (const required of ['ecc', 'hkdf', 'aes-gcm', 'diffie-hellman', 'hmac-hash']) {
      expect(allExhibitIds.has(required)).toBe(true);
      expect(getExhibitById(required)).toBeDefined();
    }
  });

  it('catches duplicate IDs, non-sequential order, malformed spec citations, missing text, and unknown exhibits', () => {
    const base = SIGNAL_STAGES[0];
    const duplicateStage: SignalStage = { ...base, order: 2 };
    const malformedStage: SignalStage = {
      ...base,
      id: 'bad-signal-stage',
      order: 4,
      specSections: ['RFC 8446 §4'],
      simplifiedSummary: '   ',
      detailedExplanation: '',
      conceptualPayload: {
        ...base.conceptualPayload,
        illustrativeNotice: '',
      },
      relatedExhibitIds: ['does-not-exist'],
    };

    const result = validateSignalWalkthrough(
      [base, duplicateStage, malformedStage],
      EXHIBIT_CATALOG as ExhibitCatalogEntry[]
    );

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate stage id'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Expected stage order'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Invalid Signal spec citation'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Missing simplifiedSummary'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Missing detailedExplanation'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Missing illustrativeNotice'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Unknown exhibitId'))).toBe(true);
  });

  it('defines DH1–DH4 with DH4 marked optional and marks all conceptual payloads as illustrative', () => {
    expect(X3DH_OPERATIONS.map((op) => op.id)).toEqual(['DH1', 'DH2', 'DH3', 'DH4']);
    expect(X3DH_OPERATIONS.filter((op) => !op.optional)).toHaveLength(3);
    expect(X3DH_OPERATIONS.find((op) => op.id === 'DH4')?.optional).toBe(true);

    for (const stage of SIGNAL_STAGES) {
      expect(stage.conceptualPayload.illustrativeNotice.toLowerCase()).toContain(
        'illustrative synthetic example'
      );
      expect(stage.conceptualPayload.illustrativeNotice.toLowerCase()).toContain(
        'not wire-compatible'
      );
    }
  });

  it('defines SIGNAL_GLOSSARY and SIGNAL_REFERENCES with valid spec citations, URLs, and exhibit links', () => {
    expect(SIGNAL_GLOSSARY.length).toBeGreaterThanOrEqual(7);
    for (const term of SIGNAL_GLOSSARY) {
      expect(term.specSection).toMatch(SIGNAL_SPEC_PATTERN);
      for (const exhibitId of term.relatedExhibitIds) {
        expect(getExhibitById(exhibitId)).toBeDefined();
      }
    }

    expect(SIGNAL_REFERENCES.length).toBeGreaterThanOrEqual(5);
    for (const ref of SIGNAL_REFERENCES) {
      expect(ref.url).toMatch(/^https:\/\//);
      expect(ref.accessedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('simulates Symmetric-Key Ratchet, DH Ratchet on turn change, Forward Secrecy, and Post-Compromise Self-Healing', () => {
    const initial = createInitialRatchetSession();
    expect(initial.dhEpoch).toBe(0);
    expect(initial.messages).toHaveLength(2);
    expect(initial.messages[0].dhRatchetTriggered).toBe(false);
    expect(initial.messages[1].dhRatchetTriggered).toBe(false);
    expect(initial.messages[0].messageKeyHex).not.toBe(initial.messages[1].messageKeyHex);

    // Trigger key compromise at Epoch 0 after 2 Alice messages
    const compromised = toggleKeyCompromise(initial);
    expect(compromised.compromise?.active).toBe(true);
    expect(compromised.compromise?.compromisedEpoch).toBe(0);
    expect(compromised.compromise?.compromisedAtMessageCount).toBe(2);

    // Past messages stay protected by Forward Secrecy
    expect(getMessageSecurityStatus(compromised.messages[0], compromised.compromise)).toBe(
      'forward-secret'
    );
    expect(getMessageSecurityStatus(compromised.messages[1], compromised.compromise)).toBe(
      'forward-secret'
    );

    // Same-sender message (Alice) stays in Epoch 0 -> Symmetric Ratchet only -> Exposed!
    const aliceExposed = sendRatchetMessage(compromised, 'alice', 'Still on compromised chain');
    expect(aliceExposed.dhEpoch).toBe(0);
    expect(aliceExposed.messages[2].dhRatchetTriggered).toBe(false);
    expect(aliceExposed.rootKeyHex).toBe(compromised.rootKeyHex);
    expect(getMessageSecurityStatus(aliceExposed.messages[2], aliceExposed.compromise)).toBe(
      'exposed'
    );

    // Turn change (Bob replies) -> DH Ratchet fires -> Epoch 1 -> Root Key rotates -> Healed!
    const bobHealed = sendRatchetMessage(aliceExposed, 'bob', 'Rotating DH key to heal session');
    expect(bobHealed.dhEpoch).toBe(1);
    expect(bobHealed.messages[3].dhRatchetTriggered).toBe(true);
    expect(bobHealed.rootKeyHex).not.toBe(aliceExposed.rootKeyHex);
    expect(bobHealed.bobDhPublicHex).not.toBe(aliceExposed.bobDhPublicHex);
    expect(getMessageSecurityStatus(bobHealed.messages[3], bobHealed.compromise)).toBe('healed');

    // Clearing compromise restores all messages to standard 'secure'
    const cleared = toggleKeyCompromise(bobHealed);
    expect(cleared.compromise).toBeNull();
    expect(getMessageSecurityStatus(cleared.messages[2], cleared.compromise)).toBe('secure');
  });

  it('contains zero Three.js or 3D scene imports in signalWalkthrough.ts', () => {
    const filePath = path.join(__dirname, '..', 'signalWalkthrough.ts');
    const source = fs.readFileSync(filePath, 'utf-8');
    expect(source).not.toMatch(/from\s+['"]three['"]/);
    expect(source).not.toMatch(/ThreeMuseumScene/);
  });
});
