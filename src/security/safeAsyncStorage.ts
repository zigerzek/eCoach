/**
 * AsyncStorage лише для НЕчутливих кешів (історія тренувань, вода, власні програми, мова).
 * Кожне читання валідується Zod: пошкоджений JSON не валить застосунок,
 * а повертає значення за замовчуванням.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { z } from 'zod';

export const STORAGE_KEYS = {
  sessions: 'ecoach.sessions.v1',
  programs: 'ecoach.programs.v1',
  customExercises: 'ecoach.customexercises.v1',
  water: 'ecoach.water.v1',
  prefs: 'ecoach.prefs.v1',
  training: 'ecoach.training.v1',
  activeWorkout: 'ecoach.activeworkout.v1',
} as const;

type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export async function readCache<T>(key: StorageKey, schema: z.ZodType<T>, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    if (__DEV__) console.warn(`[storage] invalid data for ${key}, resetting`);
    await AsyncStorage.removeItem(key);
    return fallback;
  } catch {
    return fallback;
  }
}

export async function writeCache<T>(key: StorageKey, schema: z.ZodType<T>, value: T): Promise<void> {
  const parsed = schema.parse(value);
  await AsyncStorage.setItem(key, JSON.stringify(parsed));
}

export async function removeCache(key: StorageKey): Promise<void> {
  await AsyncStorage.removeItem(key);
}

export async function wipeCache(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
}
