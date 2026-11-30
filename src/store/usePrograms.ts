import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { customToExercise, getExercise, type Exercise } from '../data/exercises';
import { PROGRAM_TEMPLATES } from '../data/programs';
import type { WorkoutProgram } from '../types';
import { buildTemplateProgram, generateWorkoutPlan } from '../utils/workoutPlan';
import { useProfileStore } from './profileStore';
import { useSettingsStore } from './settingsStore';
import { useWorkoutStore } from './workoutStore';

/**
 * Усі програми: план ЄТренера (генерується з профілю) + готові шаблони
 * (адаптовані під здоров'я) + власні програми користувача.
 */
export function usePrograms(): WorkoutProgram[] {
  const { t } = useTranslation();
  const lang = useSettingsStore((s) => s.language);
  const profile = useProfileStore((s) => s.profile);
  const custom = useWorkoutStore((s) => s.customPrograms);
  return useMemo(() => {
    if (!profile) return custom;
    const ai = generateWorkoutPlan(profile, (k) => t(k));
    const templates = PROGRAM_TEMPLATES.map((tpl) => buildTemplateProgram(tpl, profile, lang));
    return [ai, ...templates, ...custom];
    // t змінюється разом із lang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, custom, lang]);
}

/** Пошук вправи серед вбудованих і власних (без анімації) */
export function useExerciseLookup(): (id: string) => Exercise | undefined {
  const customExercises = useWorkoutStore((s) => s.customExercises);
  return useCallback(
    (id: string) => {
      const builtIn = getExercise(id);
      if (builtIn) return builtIn;
      const custom = customExercises.find((c) => c.id === id);
      return custom ? customToExercise(custom) : undefined;
    },
    [customExercises],
  );
}
