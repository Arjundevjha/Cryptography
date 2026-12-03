import fs from 'fs';
import path from 'path';
import {
  EXHIBIT_CATALOG,
  getExhibitById,
  type ExhibitCatalogEntry,
} from '../exhibitCatalog';
import {
  TLS13_GLOSSARY,
  TLS13_KEY_SCHEDULE,
  TLS13_REFERENCES,
  TLS13_STAGES,
  validateTls13Walkthrough,
  type TlsCryptographicRole,
  type TlsGlossaryTerm,
  type TlsKeyScheduleNode,
  type TlsReference,
  type TlsStage,
} from '../tls13Walkthrough';

const RFC_SECTION_PATTERN = /^RFC 8446 §\d+(?:\.\d+)*$/;

describe('TLS 1.3 RFC 8446 Walkthrough Specification (ARJ-22)', () => {
  it('defines exactly 7 ordered stages for the Full 1-RTT Handshake', () => {
    expect(TLS13_STAGES).toHaveLength(7);

    expect(TLS13_STAGES.map((stage) => stage.id)).toEqual([
      'client-hello',
      'server-hello',
      'shared-secret',
      'encrypted-handshake',
      'key-schedule',
      'application-traffic',
      'summary-exhibit-map',
    ]);

    expect(TLS13_STAGES.map((stage) => stage.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('maps each stage to exact RFC 8446 sections and canonical EXHIBIT_CATALOG IDs', () => {
    const expectedMappings: Array<{
      id: string;
      rfcSections: string[];
      relatedExhibitIds: string[];
      roles: TlsCryptographicRole[];
    }> = [
      {
        id: 'client-hello',
        rfcSections: ['RFC 8446 §4.1.2', 'RFC 8446 §4.2.1', 'RFC 8446 §4.2.8'],
        relatedExhibitIds: ['diffie-hellman', 'ecc', 'post-quantum-kem'],
        roles: ['key-exchange'],
      },
      {
        id: 'server-hello',
        rfcSections: ['RFC 8446 §4.1.3', 'RFC 8446 §4.2.8'],
        relatedExhibitIds: ['diffie-hellman', 'ecc'],
        roles: ['key-exchange'],
      },
      {
        id: 'shared-secret',
        rfcSections: ['RFC 8446 §7.1', 'RFC 8446 §7.4'],
        relatedExhibitIds: ['diffie-hellman', 'ecc', 'hkdf'],
        roles: ['key-exchange', 'key-derivation'],
      },
      {
        id: 'encrypted-handshake',
        rfcSections: [
          'RFC 8446 §4.3.1',
          'RFC 8446 §4.4.2',
          'RFC 8446 §4.4.3',
          'RFC 8446 §4.4.4',
        ],
        relatedExhibitIds: ['rsa-signatures', 'ecc', 'sha256', 'hmac-hash'],
        roles: ['authentication', 'transcript-integrity'],
      },
      {
        id: 'key-schedule',
        rfcSections: ['RFC 8446 §7.1'],
        relatedExhibitIds: ['hkdf', 'sha256', 'hmac-hash'],
        roles: ['key-derivation', 'transcript-integrity'],
      },
      {
        id: 'application-traffic',
        rfcSections: ['RFC 8446 §5.2', 'RFC 8446 §5.3'],
        relatedExhibitIds: ['aes-gcm', 'otp-chacha20'],
        roles: ['aead-record'],
      },
      {
        id: 'summary-exhibit-map',
        rfcSections: ['RFC 8446 §2'],
        relatedExhibitIds: [
          'diffie-hellman',
          'ecc',
          'rsa-signatures',
          'hkdf',
          'sha256',
          'hmac-hash',
          'aes-gcm',
          'otp-chacha20',
          'post-quantum-kem',
        ],
        roles: [
          'key-exchange',
          'authentication',
          'key-derivation',
          'transcript-integrity',
          'aead-record',
        ],
      },
    ];

    for (const expected of expectedMappings) {
      const stage: TlsStage | undefined = TLS13_STAGES.find((s) => s.id === expected.id);
      expect(stage).toBeDefined();
      expect(stage?.rfcSections).toEqual(expected.rfcSections);
      for (const sec of stage!.rfcSections) {
        expect(sec).toMatch(RFC_SECTION_PATTERN);
      }
      expect(stage?.relatedExhibitIds).toEqual(expected.relatedExhibitIds);
      for (const exhibitId of stage!.relatedExhibitIds) {
        expect(getExhibitById(exhibitId)).toBeDefined();
      }
      for (const role of expected.roles) {
        expect(stage?.cryptographicRoles).toContain(role);
      }
    }
  });

  it('passes validateTls13Walkthrough against the canonical EXHIBIT_CATALOG', () => {
    const result = validateTls13Walkthrough(TLS13_STAGES, EXHIBIT_CATALOG);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('catches duplicate IDs, non-sequential order, malformed RFC citations, missing text, and broken exhibit IDs', () => {
    const base = TLS13_STAGES[0];
    const duplicateIdStage: TlsStage = { ...base, order: 2 };
    const malformedRfcStage: TlsStage = {
      ...base,
      id: 'bad-rfc-stage',
      order: 4,
      rfcSections: ['RFC 5246 §7'],
      simplifiedSummary: '   ',
      detailedExplanation: '',
      conceptualPayload: {
        ...base.conceptualPayload,
        illustrativeNotice: '',
      },
      relatedExhibitIds: ['nonexistent-cipher'],
    };
    const emptyRfcStage: TlsStage = {
      ...base,
      id: 'empty-rfc-stage',
      order: 5,
      rfcSections: [],
    };

    const result = validateTls13Walkthrough(
      [base, duplicateIdStage, malformedRfcStage, emptyRfcStage],
      EXHIBIT_CATALOG as ExhibitCatalogEntry[]
    );

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate stage id'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Expected stage order'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Invalid RFC 8446 citation'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Missing simplifiedSummary'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Missing detailedExplanation'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Missing illustrativeNotice'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Unknown exhibitId'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Missing rfcSections'))).toBe(true);
  });

  it('explicitly distinguishes key establishment, certificate trust-chain/identity auth, Finished integrity, and AEAD record protection', () => {
    const encryptedHandshake = TLS13_STAGES.find((s) => s.id === 'encrypted-handshake');
    expect(encryptedHandshake).toBeDefined();
    const encryptedText = `${encryptedHandshake!.simplifiedSummary} ${encryptedHandshake!.detailedExplanation} ${encryptedHandshake!.securityProperty}`.toLowerCase();
    expect(encryptedText).toContain('trust-chain');
    expect(encryptedText).toContain('identity');
    expect(encryptedText).toContain('certificateverify');
    expect(encryptedText).toContain('finished');
    expect(encryptedText).toContain('transcript-hash');

    const applicationTraffic = TLS13_STAGES.find((s) => s.id === 'application-traffic');
    expect(applicationTraffic).toBeDefined();
    const appText = `${applicationTraffic!.simplifiedSummary} ${applicationTraffic!.detailedExplanation} ${applicationTraffic!.securityProperty}`.toLowerCase();
    expect(appText).toContain('aead');
    expect(appText).toContain('sequence');
    expect(appText).toContain('nonce');

    const summary = TLS13_STAGES.find((s) => s.id === 'summary-exhibit-map');
    expect(summary).toBeDefined();
    const summaryText = `${summary!.simplifiedSummary} ${summary!.detailedExplanation}`.toLowerCase();
    expect(summaryText).toContain('tls 1.2');
    expect(summaryText).toContain('psk');
    expect(summaryText).toContain('0-rtt');
    expect(summaryText).toContain('out of');
  });

  it('marks all conceptual payloads as illustrative and non-wire-compatible', () => {
    for (const stage of TLS13_STAGES) {
      expect(stage.conceptualPayload.fields.length).toBeGreaterThan(0);
      expect(stage.conceptualPayload.illustrativeNotice.toLowerCase()).toContain('illustrative');
      expect(stage.conceptualPayload.illustrativeNotice.toLowerCase()).toContain('not wire-compatible');
    }
  });

  it('defines TLS13_KEY_SCHEDULE covering Early, Handshake, and Master Secrets with valid exhibit links', () => {
    expect(TLS13_KEY_SCHEDULE.length).toBeGreaterThanOrEqual(5);
    const nodes: TlsKeyScheduleNode[] = TLS13_KEY_SCHEDULE;
    const stagesPresent = new Set(nodes.map((n) => n.stage));
    expect(stagesPresent.has('early')).toBe(true);
    expect(stagesPresent.has('handshake')).toBe(true);
    expect(stagesPresent.has('master')).toBe(true);

    const operationsPresent = new Set(nodes.map((n) => n.operation));
    expect(operationsPresent.has('HKDF-Extract')).toBe(true);
    expect(operationsPresent.has('Derive-Secret')).toBe(true);
    expect(operationsPresent.has('HKDF-Expand-Label')).toBe(true);

    for (const node of nodes) {
      expect(node.rfcSection).toMatch(RFC_SECTION_PATTERN);
      expect(node.illustrativeValue.toLowerCase()).toContain('illustrative');
      expect(node.relatedExhibitIds.length).toBeGreaterThan(0);
      for (const exhibitId of node.relatedExhibitIds) {
        expect(getExhibitById(exhibitId)).toBeDefined();
      }
    }
  });

  it('defines TLS13_GLOSSARY covering all core TLS 1.3 concepts with valid exhibit links', () => {
    const terms: TlsGlossaryTerm[] = TLS13_GLOSSARY;
    expect(terms.length).toBeGreaterThanOrEqual(7);

    const joinedTerms = terms.map((t) => t.term.toLowerCase()).join(' | ');
    expect(joinedTerms).toContain('key_share');
    expect(joinedTerms).toContain('transcript-hash');
    expect(joinedTerms).toContain('hkdf');
    expect(joinedTerms).toContain('certificateverify');
    expect(joinedTerms).toContain('finished');
    expect(joinedTerms).toContain('aead');
    expect(joinedTerms).toContain('psk');

    for (const entry of terms) {
      expect(entry.rfcSection).toMatch(RFC_SECTION_PATTERN);
      expect(entry.shortDefinition.trim().length).toBeGreaterThan(10);
      expect(entry.detailedNote.trim().length).toBeGreaterThan(20);
      for (const exhibitId of entry.relatedExhibitIds) {
        expect(getExhibitById(exhibitId)).toBeDefined();
      }
    }
  });

  it('defines TLS13_REFERENCES with verified HTTPS URLs and YYYY-MM-DD accessedAt dates', () => {
    const refs: TlsReference[] = TLS13_REFERENCES;
    expect(refs.length).toBeGreaterThanOrEqual(5);

    const codes = refs.map((r) => r.code).join(' | ');
    expect(codes).toContain('RFC 8446');
    expect(codes).toContain('RFC 5869');
    expect(codes).toContain('NIST SP 800-56C');
    expect(codes).toContain('NIST SP 800-38D');
    expect(codes).toContain('IANA TLS Parameters');

    for (const ref of refs) {
      expect(ref.url).toMatch(/^https:\/\//);
      expect(ref.accessedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ref.title.trim().length).toBeGreaterThan(5);
      expect(ref.publisher.trim().length).toBeGreaterThan(1);
      expect(ref.scope.trim().length).toBeGreaterThan(10);
    }
  });

  it('contains zero Three.js or 3D scene imports in tls13Walkthrough.ts', () => {
    const filePath = path.join(__dirname, '..', 'tls13Walkthrough.ts');
    const source = fs.readFileSync(filePath, 'utf-8');
    expect(source).not.toMatch(/from\s+['"]three['"]/);
    expect(source).not.toMatch(/ThreeMuseumScene/);
  });
});
