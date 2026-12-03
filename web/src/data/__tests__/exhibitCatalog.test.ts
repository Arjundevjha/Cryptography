import fs from 'fs';
import path from 'path';
import {
  EDUCATIONAL_DISCLAIMER,
  EXHIBIT_CATALOG,
  STATUE_CATALOG,
  WING_CATALOG,
  getCatalogContentGaps,
  getExhibitById,
  getExhibitBySlug,
  getRelatedExhibits,
  validateExhibitCatalog,
  type ExhibitCatalogEntry,
} from '../exhibitCatalog';
import {
  MUSEUM_EXHIBITS,
  MUSEUM_STATUES,
  MUSEUM_WINGS,
} from '@/src/components/museum/museumData';

describe('Canonical Exhibit Catalog (ARJ-11)', () => {
  it('exports all 25 exhibits, 3 wings, and 4 statues from one canonical source', () => {
    expect(EXHIBIT_CATALOG).toHaveLength(25);
    expect(WING_CATALOG).toHaveLength(3);
    expect(STATUE_CATALOG).toHaveLength(4);
  });

  it('passes validateExhibitCatalog on the canonical catalog', () => {
    const result = validateExhibitCatalog(EXHIBIT_CATALOG);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('ensures all IDs and slugs are unique, non-empty, and route-safe', () => {
    const ids = new Set<string>();
    const slugs = new Set<string>();
    const routeSafe = /^[a-z0-9-]+$/;

    for (const exhibit of EXHIBIT_CATALOG) {
      expect(exhibit.id).toMatch(routeSafe);
      expect(exhibit.slug).toMatch(routeSafe);
      expect(exhibit.threeDRoute).toBe(`/3d?exhibit=${exhibit.slug}`);
      expect(exhibit.educationalOnly).toBe(true);
      expect(exhibit.disclaimer).toBe(EDUCATIONAL_DISCLAIMER);
      expect(ids.has(exhibit.id)).toBe(false);
      expect(slugs.has(exhibit.slug)).toBe(false);
      ids.add(exhibit.id);
      slugs.add(exhibit.slug);
    }
  });

  it('resolves exhibits by id and slug and returns undefined for unknown keys', () => {
    const caesarById = getExhibitById('caesar');
    expect(caesarById).toBeDefined();
    expect(caesarById?.name).toBe('Caesar Cipher');

    const caesar = getExhibitBySlug('caesar');
    expect(caesar).toBeDefined();
    expect(caesar?.name).toBe('Caesar Cipher');

    expect(getExhibitById('nonexistent-cipher')).toBeUndefined();
    expect(getExhibitBySlug('nonexistent-cipher')).toBeUndefined();
  });

  it('maintains 1:1 ID parity between canonical catalog and 3D museumData adapter', () => {
    expect(MUSEUM_EXHIBITS.map((e) => e.id)).toEqual(EXHIBIT_CATALOG.map((e) => e.id));
    expect(MUSEUM_WINGS.map((w) => w.id)).toEqual(WING_CATALOG.map((w) => w.id));
    expect(MUSEUM_STATUES.map((s) => s.id)).toEqual(STATUE_CATALOG.map((s) => s.id));
  });

  it('resolves related exhibits to existing canonical entries', () => {
    const caesar = getExhibitBySlug('caesar');
    expect(caesar).toBeDefined();
    const related = getRelatedExhibits(caesar!);
    expect(related.length).toBeGreaterThan(0);
    for (const item of related) {
      expect(item.id).not.toBe(caesar!.id);
      expect(getExhibitBySlug(item.slug)).toBeDefined();
    }
  });

  it('catches duplicate IDs, broken related IDs, self-references, and invalid URLs', () => {
    const base = EXHIBIT_CATALOG[0];
    const duplicateEntry: ExhibitCatalogEntry = { ...base };
    const brokenRelated: ExhibitCatalogEntry = {
      ...base,
      id: 'broken-rel',
      slug: 'broken-rel',
      relatedExhibits: ['does-not-exist'],
    };
    const selfRelated: ExhibitCatalogEntry = {
      ...base,
      id: 'self-rel',
      slug: 'self-rel',
      relatedExhibits: ['self-rel'],
    };
    const badRefUrl: ExhibitCatalogEntry = {
      ...base,
      id: 'bad-url',
      slug: 'bad-url',
      references: [{ title: 'Bad', url: 'javascript:alert(1)', type: 'other' }],
    };

    const validation = validateExhibitCatalog([
      base,
      duplicateEntry,
      brokenRelated,
      selfRelated,
      badRefUrl,
    ]);

    expect(validation.valid).toBe(false);
    expect(validation.errors.some((e) => e.includes('Duplicate exhibit ID'))).toBe(true);
    expect(validation.errors.some((e) => e.includes('Unknown related exhibit ID'))).toBe(true);
    expect(validation.errors.some((e) => e.includes('cannot reference itself'))).toBe(true);
    expect(validation.errors.some((e) => e.includes('Invalid reference URL'))).toBe(true);
  });

  it('reports zero content gaps across all 25 exhibits and detects synthetic gaps', () => {
    expect(getCatalogContentGaps(EXHIBIT_CATALOG)).toEqual([]);

    const syntheticUnsourced: ExhibitCatalogEntry = {
      ...EXHIBIT_CATALOG[0],
      id: 'unsourced-mock',
      slug: 'unsourced-mock',
      references: [],
      learningObjectives: [],
      contentStatus: 'needs-sourcing',
    };
    const gaps = getCatalogContentGaps([syntheticUnsourced]);
    expect(gaps).toHaveLength(1);
    expect(gaps[0]).toEqual({
      id: 'unsourced-mock',
      name: EXHIBIT_CATALOG[0].name,
      missingReferences: true,
      missingLearningObjectives: true,
    });
  });

  it('contains zero Three.js or ThreeMuseumScene imports so 2D routes stay isolated', () => {
    const source = fs.readFileSync(
      path.join(__dirname, '..', 'exhibitCatalog.ts'),
      'utf8'
    );
    expect(source).not.toMatch(/from\s+['"]three['"]/);
    expect(source).not.toMatch(/ThreeMuseumScene/);
  });

  it('has all 25 exhibits sourced with objectives, explanation, security status, and references (ARJ-14 / ARJ-34)', () => {
    const arj34Ids = new Set([
      'affine',
      'playfair',
      'polybius',
      'scytale',
      'substitution',
      'hmac-hash',
      'rsa-signatures',
      'zkp-schnorr',
      'post-quantum-kem',
      'ecc',
      'otp-chacha20',
      'shamir-secret-sharing',
      'adfgvx',
      'jefferson-disk',
      'aes-gcm',
      'lamport-merkle',
      'hkdf',
    ]);

    for (const entry of EXHIBIT_CATALOG) {
      expect(entry.contentStatus).toBe('sourced');
      expect(entry.learningObjectives.length).toBeGreaterThanOrEqual(2);
      expect(entry.explanation.length).toBeGreaterThanOrEqual(2);
      expect(entry.references.length).toBeGreaterThanOrEqual(2);
      expect(entry.modernSecurityStatus.trim().length).toBeGreaterThan(0);

      if (arj34Ids.has(entry.id)) {
        for (const ref of entry.references) {
          expect(ref.accessedAt).toBeTruthy();
        }
      }
    }
  });
});
