import fs from 'fs';
import path from 'path';
import {
  EXHIBIT_CATALOG,
  getExhibitById,
  type ExhibitCatalogEntry,
} from '../exhibitCatalog';
import {
  LEARNING_PATHS,
  getLearningPathBySlug,
  getLearningStep,
  validateLearningPaths,
  type KnowledgeCheckItem,
  type LearningPath,
  type LearningPathDifficulty,
  type LearningStep,
} from '../learningPaths';

describe('Guided Learning Path Curricula (ARJ-17)', () => {
  it('defines all 3 canonical learning paths with exact exhibit ID sequences', () => {
    expect(LEARNING_PATHS).toHaveLength(3);

    const history = getLearningPathBySlug('history-of-secret-writing');
    expect(history).toBeDefined();
    const expectedDifficulty: LearningPathDifficulty = 'beginner';
    expect(history?.difficulty).toBe(expectedDifficulty);
    const firstStep: LearningStep | undefined = history?.steps[0];
    const firstCheck: KnowledgeCheckItem | undefined = firstStep?.knowledgeCheck;
    expect(firstCheck?.options.length).toBeGreaterThanOrEqual(3);
    expect(history?.steps.map((s) => s.exhibitId)).toEqual([
      'scytale',
      'caesar',
      'substitution',
      'vigenere',
      'enigma',
      'lorenz',
    ]);

    const math = getLearningPathBySlug('mathematics-behind-cryptography');
    expect(math).toBeDefined();
    expect(math?.difficulty).toBe('intermediate');
    expect(math?.steps.map((s) => s.exhibitId)).toEqual([
      'affine',
      'diffie-hellman',
      'rsa',
      'rsa-signatures',
      'ecc',
    ]);

    const engineering = getLearningPathBySlug('modern-cryptographic-engineering');
    expect(engineering).toBeDefined();
    expect(engineering?.difficulty).toBe('advanced');
    expect(engineering?.steps.map((s) => s.exhibitId)).toEqual([
      'sha256',
      'hmac-hash',
      'hkdf',
      'aes-gcm',
      'post-quantum-kem',
    ]);
  });

  it('passes validateLearningPaths against the canonical EXHIBIT_CATALOG', () => {
    const result = validateLearningPaths(LEARNING_PATHS, EXHIBIT_CATALOG);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('resolves every step exhibitId in EXHIBIT_CATALOG via getExhibitById', () => {
    for (const lp of LEARNING_PATHS) {
      expect(lp.prerequisites.length).toBeGreaterThan(0);
      expect(lp.learningOutcomes.length).toBeGreaterThan(0);
      expect(lp.estimatedMinutes).toBeGreaterThan(0);

      for (const step of lp.steps) {
        const exhibit = getExhibitById(step.exhibitId);
        expect(exhibit).toBeDefined();
        expect(step.learningObjective.trim().length).toBeGreaterThan(10);
        expect(step.guidedExplanation.trim().length).toBeGreaterThan(20);
        expect(step.workedExample.walkthrough.length).toBeGreaterThan(0);
        expect(step.nextConceptNote.trim().length).toBeGreaterThan(10);
        expect(step.knowledgeCheck.options.length).toBeGreaterThanOrEqual(3);
        expect(step.knowledgeCheck.options.length).toBeLessThanOrEqual(4);
        expect(step.knowledgeCheck.feedback).toHaveLength(step.knowledgeCheck.options.length);
        for (const fb of step.knowledgeCheck.feedback) {
          expect(fb.trim().length).toBeGreaterThan(10);
        }
      }
    }
  });

  it('resolves getLearningStep with prev/next navigation pointers', () => {
    const first = getLearningStep('history-of-secret-writing', 'scytale');
    expect(first).toBeDefined();
    expect(first?.stepIndex).toBe(0);
    expect(first?.prevStep).toBeNull();
    expect(first?.nextStep?.slug).toBe('caesar');

    const last = getLearningStep('history-of-secret-writing', 'lorenz');
    expect(last).toBeDefined();
    expect(last?.stepIndex).toBe(5);
    expect(last?.prevStep?.slug).toBe('enigma');
    expect(last?.nextStep).toBeNull();

    expect(getLearningStep('missing-path', 'scytale')).toBeUndefined();
    expect(getLearningStep('history-of-secret-writing', 'missing-step')).toBeUndefined();
  });

  it('explicitly distinguishes encryption, key exchange, and digital signatures in Path B', () => {
    const math = getLearningPathBySlug('mathematics-behind-cryptography');
    expect(math).toBeDefined();
    const combinedText = math!.steps
      .map(
        (s) =>
          `${s.title} ${s.learningObjective} ${s.guidedExplanation} ${s.knowledgeCheck.question} ${s.knowledgeCheck.feedback.join(' ')}`
      )
      .join(' ')
      .toLowerCase();

    expect(combinedText).toContain('key exchange');
    expect(combinedText).toContain('encryption');
    expect(combinedText).toContain('digital signature');
  });

  it('catches duplicate slugs, broken exhibitId, invalid correctIndex, missing feedback, and self-next-path', () => {
    const base = LEARNING_PATHS[0];
    const duplicatePath: LearningPath = { ...base };
    const duplicateStepPath: LearningPath = {
      ...base,
      slug: 'dup-step-path',
      recommendedNextPathSlug: 'dup-step-path',
      steps: [base.steps[0], { ...base.steps[1], slug: base.steps[0].slug }],
    };
    const brokenExhibitPath: LearningPath = {
      ...base,
      slug: 'broken-exhibit-path',
      steps: [
        {
          ...base.steps[0],
          exhibitId: 'nonexistent-cipher',
          knowledgeCheck: {
            ...base.steps[0].knowledgeCheck,
            correctIndex: 99,
            feedback: ['only one feedback'],
          },
        },
      ],
    };

    const result = validateLearningPaths(
      [base, duplicatePath, duplicateStepPath, brokenExhibitPath],
      EXHIBIT_CATALOG as ExhibitCatalogEntry[]
    );

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate learning path slug'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Duplicate step slug'))).toBe(true);
    expect(result.errors.some((e) => e.includes('cannot recommend itself'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Unknown exhibitId'))).toBe(true);
    expect(result.errors.some((e) => e.includes('correctIndex'))).toBe(true);
    expect(result.errors.some((e) => e.includes('feedback'))).toBe(true);
  });

  it('contains valid worked-example arithmetic and frequency counts for Scytale and Substitution', () => {
    const scytale = getLearningStep('history-of-secret-writing', 'scytale')?.step;
    expect(scytale).toBeDefined();
    expect(scytale!.workedExample.title).toContain('3-Column');
    expect(scytale!.workedExample.input).toContain('2 rows x 3 columns');
    expect(scytale!.workedExample.output).toContain('HPEMLE');

    const substitution = getLearningStep('history-of-secret-writing', 'substitution')?.step;
    expect(substitution).toBeDefined();
    const snippet = 'XQZ XQ XQQZ';
    const countChar = (ch: string) => snippet.split('').filter((c) => c === ch).length;
    expect(substitution!.workedExample.walkthrough[0]).toContain(`Q appears ${countChar('Q')} times`);
    expect(substitution!.workedExample.walkthrough[0]).toContain(`X appears ${countChar('X')} times`);
    expect(substitution!.workedExample.walkthrough[0]).toContain(`Z appears ${countChar('Z')} times`);
  });

  it('contains zero Three.js or 3D scene imports in learningPaths.ts', () => {
    const filePath = path.join(__dirname, '..', 'learningPaths.ts');
    const source = fs.readFileSync(filePath, 'utf-8');
    expect(source).not.toMatch(/from\s+['"]three['"]/);
    expect(source).not.toMatch(/ThreeMuseumScene/);
  });
});
