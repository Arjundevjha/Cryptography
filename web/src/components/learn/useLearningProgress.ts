'use client';

import { useSyncExternalStore } from 'react';
import {
  LEARNING_PROGRESS_STORAGE_KEY,
  LEARNING_PROGRESS_UPDATED_EVENT,
  getEmptyProgressSnapshot,
  parseLearningProgress,
  type LearningProgressStore,
} from '@/src/lib/learningProgress';

let cachedRaw: string | null | undefined;
let cachedStore: LearningProgressStore = getEmptyProgressSnapshot();

function getClientSnapshot(): LearningProgressStore {
  if (typeof window === 'undefined') {
    return getEmptyProgressSnapshot();
  }
  try {
    const raw = window.localStorage.getItem(LEARNING_PROGRESS_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedStore = parseLearningProgress(raw);
    }
    return cachedStore;
  } catch {
    return getEmptyProgressSnapshot();
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LEARNING_PROGRESS_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener(LEARNING_PROGRESS_UPDATED_EVENT, callback);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(LEARNING_PROGRESS_UPDATED_EVENT, callback);
    window.removeEventListener('storage', handleStorage);
  };
}

export function useLearningProgress(): LearningProgressStore {
  return useSyncExternalStore(subscribe, getClientSnapshot, getEmptyProgressSnapshot);
}
