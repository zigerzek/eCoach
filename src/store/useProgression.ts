import { useCallback, useMemo } from 'react';
import type { PlannedExercise } from '../types';
import { historyStatus, recommendWeight, type Recommendation } from '../utils/progression';
import { useSubscriptionStore } from './subscriptionStore';
import { useExerciseLookup } from './usePrograms';
import { useWorkoutStore } from './workoutStore';

export interface Progression {
  isPro: boolean;
  /** Є щонайменше один повний тиждень тренувань */
  ready: boolean;
  daysLeft: number;
  /** null — немає даних (нова вправа, кардіо, без PRO або ще не минув тиждень) */
  recommend: (pe: PlannedExercise) => Recommendation | null;
}

/** Рекомендована вага на наступне тренування (лише ЄТренер PRO) */
export function useProgression(): Progression {
  const isPro = useSubscriptionStore((s) => s.isPro);
  const sessions = useWorkoutStore((s) => s.sessions);
  const lookup = useExerciseLookup();
  const { ready, daysLeft } = useMemo(() => historyStatus(sessions), [sessions]);
  const recommend = useCallback(
    (pe: PlannedExercise) => {
      if (!isPro || !ready) return null;
      const ex = lookup(pe.exerciseId);
      return ex ? recommendWeight(ex, pe, sessions) : null;
    },
    [isPro, ready, lookup, sessions],
  );
  return { isPro, ready, daysLeft, recommend };
}
