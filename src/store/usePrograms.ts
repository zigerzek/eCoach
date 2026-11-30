import { useCallback, useMemo } from 'react';
import { customToExercise, getExercise, type Exercise } from '../data/exercises';
import { fitDays, FREE_PLAN_ID, planCatalog, supportedDays, type AdaptivePlan } from '../data/programs';
import type { WorkoutProgram } from '../types';
import { buildAdaptiveProgram } from '../utils/workoutPlan';
import { useProfileStore } from './profileStore';
import { useSettingsStore } from './settingsStore';
import { useSubscriptionStore } from './subscriptionStore';
import { useWorkoutStore } from './workoutStore';

export interface CatalogEntry {
  program: WorkoutProgram;
  /** null — власна програма з конструктора */
  plan: AdaptivePlan | null;
  description?: string;
  /** Доступна лише з PRO */
  locked: boolean;
  /** Підтримувана кількість днів (для адаптивних програм) */
  days?: number[];
  /** Під скільки днів реально зібрано (може відрізнятися від бажаної) */
  fittedDays?: number;
}

/**
 * Каталог: «План ЄТренера» (безкоштовний, для жінок — на основі «Для дівчат»),
 * PRO-програми та власні програми. Усі адаптивні програми збираються під
 * кількість тренувань на тиждень, мету, рівень і здоров'я.
 */
export function useProgramCatalog(): CatalogEntry[] {
  const lang = useSettingsStore((s) => s.language);
  const profile = useProfileStore((s) => s.profile);
  const custom = useWorkoutStore((s) => s.customPrograms);
  const daysPerWeek = useWorkoutStore((s) => s.training.daysPerWeek);
  const isPro = useSubscriptionStore((s) => s.isPro);
  return useMemo(() => {
    const customEntries: CatalogEntry[] = custom.map((program) => ({ program, plan: null, locked: false }));
    if (!profile) return customEntries;
    const adaptive = planCatalog(profile.sex).map((plan): CatalogEntry => ({
      program: buildAdaptiveProgram(plan, daysPerWeek, profile, lang),
      plan,
      description: plan.description[lang],
      locked: plan.pro && !isPro,
      days: supportedDays(plan),
      fittedDays: fitDays(plan, daysPerWeek),
    }));
    return [...adaptive, ...customEntries];
  }, [profile, custom, lang, daysPerWeek, isPro]);
}

/** Програми, доступні користувачу (без заблокованих PRO) — для плеєра й конструктора */
export function usePrograms(): WorkoutProgram[] {
  const catalog = useProgramCatalog();
  return useMemo(() => catalog.filter((e) => !e.locked).map((e) => e.program), [catalog]);
}

/** Основна програма; якщо вона недоступна (видалена, PRO скінчився) — «План ЄТренера» */
export function useActiveProgram(): CatalogEntry | undefined {
  const catalog = useProgramCatalog();
  const activeId = useWorkoutStore((s) => s.training.activeProgramId);
  return useMemo(() => {
    const active = catalog.find((e) => e.program.id === activeId && !e.locked);
    return active ?? catalog.find((e) => e.program.id === FREE_PLAN_ID) ?? catalog[0];
  }, [catalog, activeId]);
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
