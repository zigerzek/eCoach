import { create } from 'zustand';
import { setAppLanguage } from '../i18n';
import { readCache, STORAGE_KEYS, writeCache } from '../security/safeAsyncStorage';
import { readSecure, SECURE_KEYS, writeSecure } from '../security/secureStorage';
import { appPrefsSchema, securitySettingsSchema } from '../security/validation';
import type { Language } from '../types';

interface SettingsState {
  language: Language;
  biometricEnabled: boolean;
  /** true — потрібна біометрична перевірка перед показом даних */
  locked: boolean;
  load: () => Promise<void>;
  setLanguage: (lang: Language) => Promise<void>;
  setBiometric: (enabled: boolean) => Promise<void>;
  lock: () => void;
  unlock: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  language: 'uk',
  biometricEnabled: false,
  locked: false,

  load: async () => {
    const [prefs, security] = await Promise.all([
      readCache(STORAGE_KEYS.prefs, appPrefsSchema, { language: 'uk' as Language }),
      // Налаштування безпеки — у SecureStore, щоб їх не можна було вимкнути редагуванням кешу
      readSecure(SECURE_KEYS.security, securitySettingsSchema),
    ]);
    setAppLanguage(prefs.language);
    const biometricEnabled = security?.biometricEnabled ?? false;
    set({ language: prefs.language, biometricEnabled, locked: biometricEnabled });
  },

  setLanguage: async (language) => {
    setAppLanguage(language);
    set({ language });
    await writeCache(STORAGE_KEYS.prefs, appPrefsSchema, { language });
  },

  setBiometric: async (biometricEnabled) => {
    await writeSecure(SECURE_KEYS.security, securitySettingsSchema, { biometricEnabled });
    set({ biometricEnabled });
  },

  lock: () => {
    if (get().biometricEnabled) set({ locked: true });
  },
  unlock: () => set({ locked: false }),
}));
