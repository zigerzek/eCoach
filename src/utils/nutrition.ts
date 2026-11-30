import type { ActivityLevel, Goal, Macros, UserProfile } from '../types';

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_CALORIE_FACTOR: Record<Goal, number> = {
  lose_weight: 0.85, // дефіцит 15%
  maintain: 1,
  gain_muscle: 1.1, // профіцит 10%
};

const PROTEIN_PER_KG: Record<Goal, number> = {
  lose_weight: 2.0,
  maintain: 1.6,
  gain_muscle: 1.8,
};

const FAT_PER_KG = 0.9;
export const WATER_ML_PER_KG = 35;

/** Формула Міффліна — Сан-Жеора. */
export function calculateBmr(p: Pick<UserProfile, 'sex' | 'weightKg' | 'heightCm' | 'age'>): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return p.sex === 'male' ? base + 5 : base - 161;
}

export function calculateMacros(p: UserProfile): Macros {
  const bmr = calculateBmr(p);
  const tdee = bmr * ACTIVITY_FACTORS[p.activity];
  // Не опускаємося нижче базового обміну навіть при схудненні.
  const calories = Math.round(Math.max(tdee * GOAL_CALORIE_FACTOR[p.goal], bmr));

  const protein = Math.round(p.weightKg * PROTEIN_PER_KG[p.goal]);
  const fat = Math.round(Math.max(p.weightKg * FAT_PER_KG, (calories * 0.2) / 9));
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));

  return {
    bmr: Math.round(bmr),
    calories,
    protein,
    fat,
    carbs,
    waterMl: Math.round((p.weightKg * WATER_ML_PER_KG) / 50) * 50,
  };
}
