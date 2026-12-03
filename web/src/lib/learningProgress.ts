export const LEARNING_PROGRESS_STORAGE_KEY = 'cryptography-museum-learning-progress-v1';
export const LEARNING_PROGRESS_UPDATED_EVENT = 'museum-learning-progress-updated';

interface PathProgressState {
  completedStepSlugs: string[];
  lastVisitedStepSlug: string | null;
  completedAt: string | null;
}

export interface LearningProgressStore {
  version: 1;
  paths: Record<string, PathProgressState>;
}

const EMPTY_STORE: LearningProgressStore = {
  version: 1,
  paths: {},
};

function createEmptyProgressStore(): LearningProgressStore {
  return {
    version: 1,
    paths: {},
  };
}

function uniqueStrings(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  for (const item of items) {
    if (typeof item === 'string' && item.trim().length > 0) {
      seen.add(item);
    }
  }
  return Array.from(seen);
}

function sanitizePathState(raw: unknown): PathProgressState {
  if (!raw || typeof raw !== 'object') {
    return {
      completedStepSlugs: [],
      lastVisitedStepSlug: null,
      completedAt: null,
    };
  }

  const record = raw as Record<string, unknown>;
  const completedStepSlugs = uniqueStrings(record.completedStepSlugs);
  const lastVisitedStepSlug =
    typeof record.lastVisitedStepSlug === 'string' && record.lastVisitedStepSlug.trim().length > 0
      ? record.lastVisitedStepSlug
      : null;
  const completedAt =
    typeof record.completedAt === 'string' && record.completedAt.trim().length > 0
      ? record.completedAt
      : null;

  return {
    completedStepSlugs,
    lastVisitedStepSlug,
    completedAt,
  };
}

export function parseLearningProgress(raw: string | null): LearningProgressStore {
  if (!raw) return createEmptyProgressStore();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyProgressStore();
    }

    const obj = parsed as Record<string, unknown>;

    // Current v1 schema
    if (obj.version === 1 && obj.paths && typeof obj.paths === 'object' && !Array.isArray(obj.paths)) {
      const sanitizedPaths: Record<string, PathProgressState> = {};
      for (const [slug, state] of Object.entries(obj.paths as Record<string, unknown>)) {
        if (slug.trim().length > 0) {
          sanitizedPaths[slug] = sanitizePathState(state);
        }
      }
      return { version: 1, paths: sanitizedPaths };
    }

    // Legacy v0 migration: { paths: { [slug]: string[] | PathProgressState } } or version: 0
    if (
      (obj.version === undefined || obj.version === 0) &&
      obj.paths &&
      typeof obj.paths === 'object' &&
      !Array.isArray(obj.paths)
    ) {
      const migratedPaths: Record<string, PathProgressState> = {};
      for (const [slug, value] of Object.entries(obj.paths as Record<string, unknown>)) {
        if (slug.trim().length === 0) continue;
        if (Array.isArray(value)) {
          migratedPaths[slug] = {
            completedStepSlugs: uniqueStrings(value),
            lastVisitedStepSlug: null,
            completedAt: null,
          };
        } else {
          migratedPaths[slug] = sanitizePathState(value);
        }
      }
      return { version: 1, paths: migratedPaths };
    }

    // Incompatible future or unrecognized schema versions fall back safely
    return createEmptyProgressStore();
  } catch {
    return createEmptyProgressStore();
  }
}

export function getEmptyProgressSnapshot(): LearningProgressStore {
  return EMPTY_STORE;
}

export function loadLearningProgress(): LearningProgressStore {
  if (typeof window === 'undefined') return createEmptyProgressStore();
  try {
    const raw = window.localStorage.getItem(LEARNING_PROGRESS_STORAGE_KEY);
    return parseLearningProgress(raw);
  } catch {
    return createEmptyProgressStore();
  }
}

function saveLearningProgress(store: LearningProgressStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LEARNING_PROGRESS_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new Event(LEARNING_PROGRESS_UPDATED_EVENT));
  } catch {
    // Gracefully ignore storage quota or private-browsing errors
  }
}

export function recordStepVisit(pathSlug: string, stepSlug: string): LearningProgressStore {
  const store = loadLearningProgress();
  const existing = store.paths[pathSlug] ?? {
    completedStepSlugs: [],
    lastVisitedStepSlug: null,
    completedAt: null,
  };
  if (existing.lastVisitedStepSlug === stepSlug) {
    return store;
  }

  const next: LearningProgressStore = {
    version: 1,
    paths: {
      ...store.paths,
      [pathSlug]: {
        ...existing,
        lastVisitedStepSlug: stepSlug,
      },
    },
  };
  saveLearningProgress(next);
  return next;
}

export function markStepCompleted(
  pathSlug: string,
  stepSlug: string,
  allStepSlugs: string[]
): LearningProgressStore {
  const store = loadLearningProgress();
  const existing = store.paths[pathSlug] ?? {
    completedStepSlugs: [],
    lastVisitedStepSlug: null,
    completedAt: null,
  };

  const completedSet = new Set(existing.completedStepSlugs);
  completedSet.add(stepSlug);
  const completedStepSlugs = Array.from(completedSet);

  const allCompleted =
    allStepSlugs.length > 0 && allStepSlugs.every((slug) => completedSet.has(slug));
  const completedAt = allCompleted
    ? existing.completedAt ?? new Date().toISOString()
    : existing.completedAt;

  const next: LearningProgressStore = {
    version: 1,
    paths: {
      ...store.paths,
      [pathSlug]: {
        completedStepSlugs,
        lastVisitedStepSlug: stepSlug,
        completedAt,
      },
    },
  };
  saveLearningProgress(next);
  return next;
}

export function resetPathProgress(pathSlug: string): LearningProgressStore {
  const store = loadLearningProgress();
  if (!(pathSlug in store.paths)) {
    return store;
  }
  const rest = { ...store.paths };
  delete rest[pathSlug];
  const next: LearningProgressStore = {
    version: 1,
    paths: rest,
  };
  saveLearningProgress(next);
  return next;
}

export function resetAllLearningProgress(): LearningProgressStore {
  const empty = createEmptyProgressStore();
  if (typeof window === 'undefined') return empty;
  try {
    window.localStorage.removeItem(LEARNING_PROGRESS_STORAGE_KEY);
    window.dispatchEvent(new Event(LEARNING_PROGRESS_UPDATED_EVENT));
  } catch {
    // Gracefully ignore private-browsing or storage errors
  }
  return empty;
}
