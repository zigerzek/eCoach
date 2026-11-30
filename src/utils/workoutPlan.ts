import { EXERCISES, type Exercise, type ExerciseId } from '../data/exercises';
import { fitDays, TEMPLATE_DAYS, type AdaptivePlan, type TemplateDay } from '../data/programs';
import type {
  FitnessLevel, Goal, HealthIssue, Language, PlannedExercise, UserProfile, WorkoutDay, WorkoutProgram,
} from '../types';

const LEVEL_RANK: Record<FitnessLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };
const MAX_EXERCISES: Record<FitnessLevel, number> = { beginner: 5, intermediate: 6, advanced: 7 };

interface Prescription { sets: number; reps: string; restSec: number; unit?: 'min' }

const PRESCRIPTION: Record<Goal, Record<Exercise['category'], Prescription>> = {
  lose_weight: {
    compound: { sets: 3, reps: '12-15', restSec: 60 },
    isolation: { sets: 3, reps: '15-20', restSec: 45 },
    cardio: { sets: 1, reps: '25-35', restSec: 60, unit: 'min' },
  },
  maintain: {
    compound: { sets: 3, reps: '10-12', restSec: 90 },
    isolation: { sets: 3, reps: '12-15', restSec: 60 },
    cardio: { sets: 1, reps: '15-20', restSec: 60, unit: 'min' },
  },
  gain_muscle: {
    compound: { sets: 4, reps: '6-10', restSec: 120 },
    isolation: { sets: 3, reps: '10-12', restSec: 75 },
    cardio: { sets: 1, reps: '10-15', restSec: 60, unit: 'min' },
  },
};

type ProfileLike = Pick<UserProfile, 'goal' | 'level' | 'healthIssues'>;

export function prescribe(exercise: Exercise, profile: ProfileLike): Prescription {
  const base = PRESCRIPTION[profile.goal][exercise.category];
  let { sets, reps, restSec } = base;
  if (exercise.category !== 'cardio') {
    if (profile.level === 'beginner') sets = Math.min(sets, 3);
    if (profile.level === 'advanced' && exercise.category === 'compound') sets += 1;
  }
  if (profile.healthIssues.includes('hypertension')) {
    // Без важких малоповторних підходів, довший відпочинок
    if (reps === '6-10') reps = '10-12';
    restSec += 30;
  }
  return base.unit ? { sets, reps, restSec, unit: base.unit } : { sets, reps, restSec };
}

interface Resolution {
  exercise: Exercise;
  substitutedFrom?: ExerciseId;
  reason?: HealthIssue | 'level';
}

/**
 * Підбирає безпечну вправу: якщо є протипоказання або рівень недостатній —
 * переходить по ланцюжку safeAlternativeId. null — безпечної заміни немає.
 */
export function resolveSafeExercise(id: ExerciseId, profile: Pick<UserProfile, 'level' | 'healthIssues'>): Resolution | null {
  let current: Exercise | undefined = EXERCISES[id];
  let reason: Resolution['reason'];
  const visited = new Set<string>();
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    const conflict = current.contraindications.find((c) => profile.healthIssues.includes(c));
    const tooHard = LEVEL_RANK[current.minLevel] > LEVEL_RANK[profile.level];
    if (!conflict && !tooHard) {
      return current.id === id ? { exercise: current } : { exercise: current, substitutedFrom: id, reason };
    }
    reason = reason ?? conflict ?? 'level';
    current = current.safeAlternativeId ? EXERCISES[current.safeAlternativeId] : undefined;
  }
  return null;
}

/** Вправа підходить без заміни: немає протипоказань і рівень достатній */
const isAllowed = (id: ExerciseId, profile: Pick<UserProfile, 'level' | 'healthIssues'>) =>
  !EXERCISES[id].contraindications.some((c) => profile.healthIssues.includes(c)) &&
  LEVEL_RANK[EXERCISES[id].minLevel] <= LEVEL_RANK[profile.level];

function parseReps(reps: string): [number, number] | null {
  const m = /^(\d{1,3})(?:-(\d{1,3}))?$/.exec(reps);
  return m ? [Number(m[1]), Number(m[2] ?? m[1])] : null;
}

/** Повторення з шаблону (база — набір маси) → під мету користувача */
export function adaptReps(reps: string, goal: Goal): string {
  const r = parseReps(reps);
  if (!r || goal === 'gain_muscle') return reps;
  const [min] = r;
  if (goal === 'maintain') return min < 8 ? '8-10' : reps;
  // Схуднення: більше повторень, менше відпочинку
  if (min < 8) return '10-12';
  if (min < 12) return '12-15';
  return reps;
}

function adaptiveRest(exercise: Exercise, reps: string, profile: ProfileLike): number {
  const min = parseReps(reps)?.[0] ?? 15;
  let rest = exercise.category === 'cardio' ? 60
    : exercise.category === 'compound' ? (min <= 6 ? 150 : min <= 10 ? 105 : 90)
    : 60;
  if (profile.goal === 'lose_weight' && exercise.category !== 'cardio') rest -= 15;
  if (profile.healthIssues.includes('hypertension')) rest += 30;
  return rest;
}

function buildDay(day: TemplateDay, index: number, profile: UserProfile, lang: Language): WorkoutDay {
  const exercises: PlannedExercise[] = [];
  const used = new Set<string>();
  let strength = 0;
  for (const te of day.exercises) {
    const isCardio = te.unit === 'min';
    // Новачкам — менше вправ за тренування (з кінця списку)
    if (!isCardio && strength >= MAX_EXERCISES[profile.level]) continue;
    let res = resolveSafeExercise(te.id, profile);
    // Заміна вже є в цьому дні — пробуємо альтернативу з шаблону, інакше пропускаємо
    if (res && used.has(res.exercise.id)) {
      const reason = res.reason ?? 'level';
      const alt = (te.alt ?? []).find((a) => isAllowed(a, profile) && !used.has(a));
      res = alt ? { exercise: EXERCISES[alt], substitutedFrom: te.id, reason } : null;
    }
    if (!res) continue;
    const ex = res.exercise;
    used.add(ex.id);
    if (!isCardio) strength += 1;
    let reps = isCardio ? te.reps : adaptReps(te.reps, profile.goal);
    if (profile.healthIssues.includes('hypertension') && Number(reps.split('-')[0]) < 8) reps = '10-12';
    const sets = isCardio ? te.sets : profile.level === 'beginner' ? Math.min(te.sets, 3) : te.sets;
    const altIds = (te.alt ?? []).filter((a) => a !== ex.id && !used.has(a) && isAllowed(a, profile));
    exercises.push({
      exerciseId: ex.id,
      sets,
      reps,
      ...(te.unit ? { unit: te.unit } : {}),
      restSec: adaptiveRest(ex, reps, profile),
      ...(altIds.length ? { altIds } : {}),
      ...(res.substitutedFrom ? { substitutedFrom: res.substitutedFrom, substitutionReason: res.reason } : {}),
    });
  }
  // Для схуднення — кардіо в кінці, якщо його ще немає
  if (profile.goal === 'lose_weight' && !exercises.some((e) => e.unit === 'min')) {
    exercises.push({ exerciseId: 'cardio', ...prescribe(EXERCISES.cardio, profile) });
  }
  return { id: `d${index + 1}`, title: day.title[lang], exercises };
}

/**
 * Адаптивна програма: розклад під кількість тренувань на тиждень,
 * повторення й відпочинок — під мету, вправи — під рівень і здоров'я.
 */
export function buildAdaptiveProgram(
  plan: AdaptivePlan, daysPerWeek: number, profile: UserProfile, lang: Language,
): WorkoutProgram {
  const keys = plan.schedules[fitDays(plan, daysPerWeek)] ?? [];
  return {
    id: plan.id,
    name: plan.name[lang],
    isCustom: false,
    days: keys.map((k, i) => buildDay(TEMPLATE_DAYS[k], i, profile, lang)),
  };
}
