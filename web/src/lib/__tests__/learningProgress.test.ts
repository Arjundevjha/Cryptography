import {
  LEARNING_PROGRESS_STORAGE_KEY,
  loadLearningProgress,
  markStepCompleted,
  parseLearningProgress,
  recordStepVisit,
  resetAllLearningProgress,
  resetPathProgress,
} from '../learningProgress';

const PASSPORT_KEY = 'cryptography-museum-passport-v1';

describe('Privacy-Preserving Local Learning Progress (ARJ-19)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.restoreAllMocks();
  });

  it('persists step visits and completions and computes completedAt on final step', () => {
    const steps = ['scytale', 'caesar', 'substitution'];

    const afterVisit = recordStepVisit('history-of-secret-writing', 'scytale');
    expect(afterVisit.paths['history-of-secret-writing']?.lastVisitedStepSlug).toBe('scytale');
    expect(afterVisit.paths['history-of-secret-writing']?.completedStepSlugs).toEqual([]);

    markStepCompleted('history-of-secret-writing', 'scytale', steps);
    markStepCompleted('history-of-secret-writing', 'caesar', steps);
    const partial = loadLearningProgress();
    expect(partial.paths['history-of-secret-writing']?.completedStepSlugs).toEqual([
      'scytale',
      'caesar',
    ]);
    expect(partial.paths['history-of-secret-writing']?.completedAt).toBeNull();

    markStepCompleted('history-of-secret-writing', 'substitution', steps);
    const completed = loadLearningProgress();
    expect(completed.paths['history-of-secret-writing']?.completedStepSlugs).toHaveLength(3);
    const savedCompletedAt = completed.paths['history-of-secret-writing']?.completedAt;
    expect(savedCompletedAt).toBeTruthy();

    // Preserves existing completedAt if a future step is added to allStepSlugs
    markStepCompleted('history-of-secret-writing', 'scytale', [...steps, 'vigenere']);
    const afterExpansion = loadLearningProgress();
    expect(afterExpansion.paths['history-of-secret-writing']?.completedAt).toBe(savedCompletedAt);
  });

  it('resets a single path or all paths without touching cryptography-museum-passport-v1', () => {
    window.localStorage.setItem(PASSPORT_KEY, JSON.stringify(['caesar']));

    markStepCompleted('history-of-secret-writing', 'scytale', ['scytale', 'caesar']);
    markStepCompleted('mathematics-behind-cryptography', 'affine', ['affine', 'rsa']);

    resetPathProgress('history-of-secret-writing');
    const afterSingleReset = loadLearningProgress();
    expect(afterSingleReset.paths['history-of-secret-writing']).toBeUndefined();
    expect(afterSingleReset.paths['mathematics-behind-cryptography']?.completedStepSlugs).toEqual([
      'affine',
    ]);
    expect(window.localStorage.getItem(PASSPORT_KEY)).toBe(JSON.stringify(['caesar']));

    resetAllLearningProgress();
    expect(loadLearningProgress()).toEqual({ version: 1, paths: {} });
    expect(window.localStorage.getItem(LEARNING_PROGRESS_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(PASSPORT_KEY)).toBe(JSON.stringify(['caesar']));
  });

  it('falls back safely on corrupt JSON or incompatible schema versions', () => {
    expect(parseLearningProgress('{not-valid-json')).toEqual({ version: 1, paths: {} });
    expect(parseLearningProgress('[]')).toEqual({ version: 1, paths: {} });
    expect(parseLearningProgress(JSON.stringify({ version: 99, paths: { a: {} } }))).toEqual({
      version: 1,
      paths: {},
    });
  });

  it('migrates legacy v0 progress shapes safely', () => {
    const legacy = JSON.stringify({
      version: 0,
      paths: {
        'history-of-secret-writing': ['scytale', 'caesar', 'scytale'],
      },
    });
    const parsed = parseLearningProgress(legacy);
    expect(parsed.version).toBe(1);
    expect(parsed.paths['history-of-secret-writing']?.completedStepSlugs).toEqual([
      'scytale',
      'caesar',
    ]);
  });

  it('handles localStorage read/write/remove errors gracefully without throwing', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(() => loadLearningProgress()).not.toThrow();
    expect(loadLearningProgress()).toEqual({ version: 1, paths: {} });
    expect(() => recordStepVisit('history-of-secret-writing', 'scytale')).not.toThrow();
    expect(() =>
      markStepCompleted('history-of-secret-writing', 'scytale', ['scytale'])
    ).not.toThrow();
    expect(() => resetAllLearningProgress()).not.toThrow();
  });
});
