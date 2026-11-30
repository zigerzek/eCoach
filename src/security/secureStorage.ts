/**
 * Апаратно-шифроване сховище (Android Keystore через expo-secure-store).
 *
 * Тут зберігаються ЛИШЕ чутливі дані:
 *   - медичний профіль (вік, вага, зріст, проблеми зі здоров'ям) та історія ваги тіла;
 *   - статус підписки isPro та лічильник aiRequestsUsed (щоб ліміт не можна було
 *     підробити редагуванням незашифрованого AsyncStorage);
 *   - налаштування біометричного захисту.
 *
 * Кожне читання проходить через Zod: пошкоджене або підроблене значення видаляється,
 * а застосунок продовжує роботу зі значенням за замовчуванням.
 *
 * Примітка: у продакшн-версії статус PRO має підтверджуватися сервером
 * (перевірка покупки Google Play на бекенді); локальне значення — лише кеш.
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { z } from 'zod';

export const SECURE_KEYS = {
  profile: 'ecoach.profile.v1',
  weightLog: 'ecoach.weightlog.v1',
  subscription: 'ecoach.subscription.v1',
  security: 'ecoach.security.v1',
} as const;

type SecureKey = (typeof SECURE_KEYS)[keyof typeof SECURE_KEYS];

const OPTIONS: SecureStore.SecureStoreOptions = {
  // Дані недоступні, поки пристрій заблоковано, і не переносяться на інші пристрої.
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/**
 * На вебі (лише для розробки/превʼю) SecureStore недоступний.
 * Використовуємо пам'ять процесу — нічого не пишемо в localStorage.
 */
const webMemory = new Map<string, string>();
const isWeb = Platform.OS === 'web';

async function rawGet(key: SecureKey): Promise<string | null> {
  if (isWeb) return webMemory.get(key) ?? null;
  return SecureStore.getItemAsync(key, OPTIONS);
}

async function rawSet(key: SecureKey, value: string): Promise<void> {
  if (isWeb) {
    webMemory.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value, OPTIONS);
}

async function rawDelete(key: SecureKey): Promise<void> {
  if (isWeb) {
    webMemory.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key, OPTIONS);
}

export async function readSecure<T>(key: SecureKey, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const raw = await rawGet(key);
    if (raw == null) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    await rawDelete(key); // пошкоджені/підроблені дані
    return null;
  } catch {
    return null;
  }
}

export async function writeSecure<T>(key: SecureKey, schema: z.ZodType<T>, value: T): Promise<void> {
  const parsed = schema.parse(value); // ніколи не записуємо невалідні дані
  await rawSet(key, JSON.stringify(parsed));
}

export async function deleteSecure(key: SecureKey): Promise<void> {
  try {
    await rawDelete(key);
  } catch {
    // ignore
  }
}

export async function wipeSecureStorage(): Promise<void> {
  await Promise.all(Object.values(SECURE_KEYS).map((k) => deleteSecure(k)));
}
