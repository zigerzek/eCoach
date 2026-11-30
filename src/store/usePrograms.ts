import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { WorkoutProgram } from '../types';
import { generateWorkoutPlan } from '../utils/workoutPlan';
import { useProfileStore } from './profileStore';
import { useWorkoutStore } from './workoutStore';

/** План ЄТренера (генерується з профілю, не зберігається) + власні програми. */
export function usePrograms(): WorkoutProgram[] {
  const { t, i18n } = useTranslation();
  const profile = useProfileStore((s) => s.profile);
  const custom = useWorkoutStore((s) => s.customPrograms);
  return useMemo(() => {
    const ai = profile ? [generateWorkoutPlan(profile, (k) => t(k))] : [];
    return [...ai, ...custom];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, custom, i18n.language]);
}
