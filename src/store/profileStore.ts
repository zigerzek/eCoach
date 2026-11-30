import { create } from 'zustand';
import { profileSchema, weightLogSchema } from '../security/validation';
import { readSecure, SECURE_KEYS, writeSecure } from '../security/secureStorage';
import type { UserProfile, WeightEntry } from '../types';
import { toIsoDate } from '../utils/date';

interface ProfileState {
  hydrated: boolean;
  profile: UserProfile | null;
  weightLog: WeightEntry[];
  load: () => Promise<void>;
  saveProfile: (profile: UserProfile) => Promise<void>;
  logWeight: (weightKg: number) => Promise<void>;
  clear: () => void;
}

const MAX_WEIGHT_ENTRIES = 365;

export const useProfileStore = create<ProfileState>((set, get) => ({
  hydrated: false,
  profile: null,
  weightLog: [],

  load: async () => {
    const [profile, weightLog] = await Promise.all([
      readSecure(SECURE_KEYS.profile, profileSchema),
      readSecure(SECURE_KEYS.weightLog, weightLogSchema),
    ]);
    set({ profile, weightLog: weightLog ?? [], hydrated: true });
  },

  saveProfile: async (input) => {
    const profile = profileSchema.parse(input);
    await writeSecure(SECURE_KEYS.profile, profileSchema, profile);
    set({ profile });
    // Перша вага в історії — з анкети
    if (get().weightLog.length === 0) await get().logWeight(profile.weightKg);
  },

  logWeight: async (weightKg) => {
    const today = toIsoDate();
    const rest = get().weightLog.filter((e) => e.date !== today);
    const weightLog = [...rest, { date: today, weightKg }]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-MAX_WEIGHT_ENTRIES);
    await writeSecure(SECURE_KEYS.weightLog, weightLogSchema, weightLog);
    set({ weightLog });
    const profile = get().profile;
    if (profile && profile.weightKg !== weightKg) {
      const updated = { ...profile, weightKg };
      await writeSecure(SECURE_KEYS.profile, profileSchema, updated);
      set({ profile: updated });
    }
  },

  clear: () => set({ profile: null, weightLog: [] }),
}));
