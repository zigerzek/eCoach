import { EXERCISES, type Exercise, type ExerciseId } from '../data/exercises';
import type { ProgramTemplate } from '../data/programs';
import type {
  FitnessLevel, Goal, HealthIssue, Language, PlannedExercise, UserProfile, WorkoutDay, WorkoutProgram,
} from '../types';

const LEVEL_RANK: Record<FitnessLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };
const MAX_EXERCISES: Record<FitnessLevel, number> = { beginner: 5, intermediate: 6, advanced: 7 };

/** Full Body спліт на 3 дні з різними акцентами (порядок = пріоритет). */
const SPLIT_TEMPLATE: { id: string; titleKey: string; exercises: ExerciseId[] }[] = [
  {
    id: 'day1', titleKey: 'days.d1',
    exercises: ['squat', 'bench_press', 'lat_pulldown', 'leg_extension', 'lateral_raise', 'crunch', 'calf_raise'],
  },
  {
    id: 'day2', titleKey: 'days.d2',
    exercises: ['romanian_deadlift', 'seated_row', 'incline_press', 'leg_curl', 'bicep_curl', 'hyperextension', 'wrist_curl'],
  },
  {
    id: 'day3', titleKey: 'days.d3',
    exercises: ['leg_press', 'dips', 'pec_deck', 'rear_delt_fly', 'triceps_pushdown', 'calf_raise', 'crunch'],
  },
];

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

/** Відпочинок для вправ із готових програм: залежить від типу вправи та кількості повторень */
function templateRest(exercise: Exercise, reps: string, profile: ProfileLike): number {
  const minReps = reps === 'max' ? 15 : Number(reps.split('-')[0]);
  let rest = exercise.category === 'cardio' ? 60
    : exercise.category === 'compound' ? (minReps <= 8 ? 150 : 90)
    : 60;
  if (profile.healthIssues.includes('hypertension')) rest += 30;
  return rest;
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

export function generateWorkoutPlan(
  profile: UserProfile,
  translate: (key: string) => string = (k) => k,
): WorkoutProgram {
  const days: WorkoutDay[] = SPLIT_TEMPLATE.map((day) => {
    const used = new Set<string>();
    const exercises: PlannedExercise[] = [];
    for (const id of day.exercises) {
      if (exercises.length >= MAX_EXERCISES[profile.level]) break;
      const res = resolveSafeExercise(id, profile);
      if (!res || used.has(res.exercise.id)) continue;
      used.add(res.exercise.id);
      exercises.push({
        exerciseId: res.exercise.id,
        ...prescribe(res.exercise, profile),
        ...(res.substitutedFrom ? { substitutedFrom: res.substitutedFrom, substitutionReason: res.reason } : {}),
      });
    }
    // Для схуднення — кардіо в кінці кожного тренування
    if (profile.goal === 'lose_weight') {
      exercises.push({ exerciseId: 'cardio', ...prescribe(EXERCISES.cardio, profile) });
    }
    return { id: day.id, title: translate(day.titleKey), focus: translate('days.fullBody'), exercises };
  });

  return { id: 'ai_plan', name: translate('dashboard.aiProgram'), isCustom: false, days };
}

/**
 * Готова програма → план із урахуванням здоров'я: вправи з протипоказаннями
 * замінюються безпечними, а альтернативи показуються лише безпечні.
 */
export function buildTemplateProgram(tpl: ProgramTemplate, profile: UserProfile, lang: Language): WorkoutProgram {
  const days: WorkoutDay[] = tpl.days.map((day, di) => {
    const exercises: PlannedExercise[] = [];
    const used = new Set<string>();
    for (const te of day.exercises) {
      let res = resolveSafeExercise(te.id, profile);
      // Заміна вже є в цьому дні — пробуємо альтернативу з шаблону, інакше пропускаємо
      if (res && used.has(res.exercise.id)) {
        const reason = res.reason ?? 'level';
        const alt = (te.alt ?? []).find((a) => isAllowed(a, profile) && !used.has(a));
        res = alt ? { exercise: EXERCISES[alt], substitutedFrom: te.id, reason } : null;
      }
      if (!res) continue;
      const chosen = res.exercise.id;
      used.add(chosen);
      const altIds = (te.alt ?? []).filter((a) => a !== chosen && isAllowed(a, profile));
      exercises.push({
        exerciseId: res.exercise.id,
        sets: te.sets,
        reps: te.reps,
        ...(te.unit ? { unit: te.unit } : {}),
        restSec: templateRest(res.exercise, te.reps, profile),
        ...(altIds.length ? { altIds } : {}),
        ...(res.substitutedFrom ? { substitutedFrom: res.substitutedFrom, substitutionReason: res.reason } : {}),
      });
    }
    return { id: `d${di + 1}`, title: day.title[lang], exercises };
  });
  return { id: tpl.id, name: tpl.name[lang], isCustom: false, days };
}
