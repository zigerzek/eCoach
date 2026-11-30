import { create } from 'zustand';
import { subscriptionSchema } from '../security/validation';
import { readSecure, SECURE_KEYS, writeSecure } from '../security/secureStorage';

export const FREE_AI_REQUESTS = 3;
export const FREE_CUSTOM_PROGRAMS = 2;

interface SubscriptionState {
  isPro: boolean;
  aiRequestsUsed: number;
  load: () => Promise<void>;
  canUseAi: () => boolean;
  registerAiRequest: () => Promise<void>;
  setPro: (isPro: boolean) => Promise<void>;
}

/** isPro та лічильник ШІ-запитів живуть лише в SecureStore (Android Keystore). */
export const useSubscriptionStore = create<SubscriptionState>((set, get) => {
  const persist = async (next: { isPro: boolean; aiRequestsUsed: number }) => {
    await writeSecure(SECURE_KEYS.subscription, subscriptionSchema, next);
    set(next);
  };

  return {
    isPro: false,
    aiRequestsUsed: 0,

    load: async () => {
      const stored = await readSecure(SECURE_KEYS.subscription, subscriptionSchema);
      set(stored ?? { isPro: false, aiRequestsUsed: 0 });
    },

    canUseAi: () => get().isPro || get().aiRequestsUsed < FREE_AI_REQUESTS,

    registerAiRequest: async () => {
      const { isPro, aiRequestsUsed } = get();
      await persist({ isPro, aiRequestsUsed: aiRequestsUsed + 1 });
    },

    // Demo для захисту проєкту. У продакшні — лише після серверної перевірки покупки.
    setPro: async (isPro) => {
      await persist({ isPro, aiRequestsUsed: isPro ? get().aiRequestsUsed : 0 });
    },
  };
});
