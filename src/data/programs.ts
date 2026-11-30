import type { Localized, Sex } from '../types';
import type { ExerciseId } from './exercises';

export interface TemplateExercise {
  id: ExerciseId;
  sets: number;
  /** Базові повторення під набір маси: '6', '8-12' або 'max'. Під мету адаптуються в workoutPlan.ts */
  reps: string;
  unit?: 'min';
  /** Рівноцінні заміни: «жим / віджимання» */
  alt?: ExerciseId[];
}

export interface TemplateDay {
  title: Localized;
  /** Порядок = пріоритет: для новачків зайві вправи з кінця відкидаються */
  exercises: TemplateExercise[];
}

/* ------------------------------------------------------------------ */
/*  Бібліотека тренувальних днів (спільна для всіх програм)            */
/* ------------------------------------------------------------------ */

const DAYS = {
  /* ---------- Full Body ---------- */
  fbA: {
    title: { uk: 'Full Body A · присід і жим', en: 'Full Body A · squat & press' },
    exercises: [
      { id: 'squat', sets: 4, reps: '6-8', alt: ['leg_press'] },
      { id: 'bench_press', sets: 4, reps: '6-8', alt: ['machine_chest_press'] },
      { id: 'lat_pulldown', sets: 3, reps: '8-12', alt: ['pull_up'] },
      { id: 'leg_curl', sets: 3, reps: '10-12' },
      { id: 'lateral_raise', sets: 3, reps: '12-15' },
      { id: 'crunch', sets: 3, reps: '15' },
    ],
  },
  fbB: {
    title: { uk: 'Full Body B · тяги', en: 'Full Body B · pulls' },
    exercises: [
      { id: 'romanian_deadlift', sets: 3, reps: '8-10' },
      { id: 'seated_row', sets: 3, reps: '8-12', alt: ['bent_over_row'] },
      { id: 'incline_press', sets: 3, reps: '8-10', alt: ['incline_dumbbell_press'] },
      { id: 'leg_extension', sets: 3, reps: '12' },
      { id: 'bicep_curl', sets: 3, reps: '10-12' },
      { id: 'triceps_pushdown', sets: 3, reps: '10-12' },
      { id: 'hyperextension', sets: 3, reps: '12-15' },
    ],
  },
  fbC: {
    title: { uk: 'Full Body C · жим ногами і плечі', en: 'Full Body C · leg press & shoulders' },
    exercises: [
      { id: 'leg_press', sets: 4, reps: '10-12', alt: ['hack_squat'] },
      { id: 'pull_up', sets: 3, reps: '6-10', alt: ['lat_pulldown'] },
      { id: 'dips', sets: 3, reps: '8-12', alt: ['push_up'] },
      { id: 'overhead_press', sets: 3, reps: '8-10' },
      { id: 'rear_delt_fly', sets: 3, reps: '15' },
      { id: 'calf_raise', sets: 4, reps: '15' },
      { id: 'machine_crunch', sets: 3, reps: '12-15' },
    ],
  },
  fbD: {
    title: { uk: 'Full Body D · гантелі', en: 'Full Body D · dumbbells' },
    exercises: [
      { id: 'goblet_squat', sets: 3, reps: '10-12', alt: ['lunge'] },
      { id: 'incline_dumbbell_press', sets: 3, reps: '10-12' },
      { id: 'bent_over_row', sets: 3, reps: '8-10', alt: ['seated_row'] },
      { id: 'leg_curl', sets: 3, reps: '12' },
      { id: 'upright_row', sets: 3, reps: '12' },
      { id: 'preacher_curl', sets: 3, reps: '12' },
      { id: 'french_press', sets: 3, reps: '12' },
    ],
  },

  /* ---------- Upper / Lower ---------- */
  upper1: {
    title: { uk: 'Upper · сила', en: 'Upper · strength' },
    exercises: [
      { id: 'bench_press', sets: 4, reps: '6' },
      { id: 'bent_over_row', sets: 4, reps: '6', alt: ['seated_row'] },
      { id: 'pull_up', sets: 4, reps: '6-8', alt: ['lat_pulldown'] },
      { id: 'upright_row', sets: 3, reps: '10' },
      { id: 'triceps_pushdown', sets: 3, reps: '10', alt: ['french_press'] },
      { id: 'bicep_curl', sets: 3, reps: '10' },
    ],
  },
  lower1: {
    title: { uk: 'Lower · сила', en: 'Lower · strength' },
    exercises: [
      { id: 'squat', sets: 4, reps: '6', alt: ['hack_squat'] },
      { id: 'romanian_deadlift', sets: 3, reps: '6', alt: ['deadlift'] },
      { id: 'leg_press', sets: 3, reps: '10' },
      { id: 'leg_curl', sets: 3, reps: '10' },
      { id: 'calf_raise', sets: 4, reps: '15' },
    ],
  },
  upper2: {
    title: { uk: 'Upper · гіпертрофія', en: 'Upper · hypertrophy' },
    exercises: [
      { id: 'incline_dumbbell_press', sets: 3, reps: '10-15' },
      { id: 'seated_row', sets: 3, reps: '10-12' },
      { id: 'lateral_raise', sets: 3, reps: '12-15' },
      { id: 'rear_delt_fly', sets: 3, reps: '12-15' },
      { id: 'triceps_pushdown', sets: 3, reps: '15' },
      { id: 'preacher_curl', sets: 3, reps: '12' },
    ],
  },
  lower2: {
    title: { uk: 'Lower · гіпертрофія', en: 'Lower · hypertrophy' },
    exercises: [
      { id: 'leg_press', sets: 4, reps: '10', alt: ['hack_squat'] },
      { id: 'bulgarian_split_squat', sets: 3, reps: '12', alt: ['lunge'] },
      { id: 'leg_curl', sets: 3, reps: '12-15' },
      { id: 'seated_calf_raise', sets: 3, reps: '20' },
      { id: 'crunch', sets: 4, reps: '12-15' },
    ],
  },
  arms: {
    title: { uk: 'Плечі + руки', en: 'Shoulders + arms' },
    exercises: [
      { id: 'overhead_press', sets: 3, reps: '8-10' },
      { id: 'lateral_raise', sets: 4, reps: '12-15' },
      { id: 'bicep_curl', sets: 3, reps: '10-12' },
      { id: 'triceps_pushdown', sets: 3, reps: '10-12' },
      { id: 'rear_delt_fly', sets: 3, reps: '15' },
      { id: 'preacher_curl', sets: 3, reps: '12' },
      { id: 'french_press', sets: 3, reps: '12' },
    ],
  },

  /* ---------- Push / Pull / Legs ---------- */
  push: {
    title: { uk: 'Push · груди, плечі, трицепс', en: 'Push · chest, shoulders, triceps' },
    exercises: [
      { id: 'bench_press', sets: 4, reps: '6-8' },
      { id: 'overhead_press', sets: 3, reps: '8-10' },
      { id: 'incline_dumbbell_press', sets: 3, reps: '10-12' },
      { id: 'lateral_raise', sets: 3, reps: '12-15' },
      { id: 'triceps_pushdown', sets: 3, reps: '12' },
      { id: 'french_press', sets: 3, reps: '10-12' },
    ],
  },
  pull: {
    title: { uk: 'Pull · спина, біцепс', en: 'Pull · back, biceps' },
    exercises: [
      { id: 'pull_up', sets: 4, reps: '6-8', alt: ['lat_pulldown'] },
      { id: 'bent_over_row', sets: 4, reps: '8-10', alt: ['seated_row'] },
      { id: 'seated_row', sets: 3, reps: '10-12' },
      { id: 'rear_delt_fly', sets: 3, reps: '15' },
      { id: 'bicep_curl', sets: 3, reps: '10-12' },
      { id: 'preacher_curl', sets: 3, reps: '12' },
    ],
  },
  legs: {
    title: { uk: 'Legs · ноги, прес', en: 'Legs · legs, abs' },
    exercises: [
      { id: 'squat', sets: 4, reps: '6-8', alt: ['hack_squat'] },
      { id: 'romanian_deadlift', sets: 3, reps: '8-10' },
      { id: 'leg_press', sets: 3, reps: '12' },
      { id: 'leg_curl', sets: 3, reps: '12' },
      { id: 'seated_calf_raise', sets: 4, reps: '15' },
      { id: 'machine_crunch', sets: 3, reps: '15' },
    ],
  },
  push2: {
    title: { uk: 'Push 2 · верх грудей, дельти', en: 'Push 2 · upper chest, delts' },
    exercises: [
      { id: 'incline_dumbbell_press', sets: 4, reps: '8-10' },
      { id: 'dips', sets: 3, reps: '8-12', alt: ['machine_chest_press'] },
      { id: 'lateral_raise', sets: 4, reps: '12-15' },
      { id: 'pec_deck', sets: 3, reps: '12-15' },
      { id: 'upright_row', sets: 3, reps: '12' },
      { id: 'french_press', sets: 3, reps: '10-12' },
    ],
  },
  pull2: {
    title: { uk: 'Pull 2 · ширина спини', en: 'Pull 2 · back width' },
    exercises: [
      { id: 'deadlift', sets: 3, reps: '5', alt: ['romanian_deadlift'] },
      { id: 'lat_pulldown', sets: 4, reps: '8-12', alt: ['pull_up'] },
      { id: 'seated_row', sets: 3, reps: '10-12' },
      { id: 'rear_delt_fly', sets: 3, reps: '15' },
      { id: 'preacher_curl', sets: 3, reps: '10-12' },
      { id: 'wrist_curl', sets: 3, reps: '15' },
    ],
  },
  legs2: {
    title: { uk: 'Legs 2 · квадрицепс, сідниці', en: 'Legs 2 · quads, glutes' },
    exercises: [
      { id: 'hack_squat', sets: 4, reps: '8-10', alt: ['leg_press'] },
      { id: 'bulgarian_split_squat', sets: 3, reps: '10', alt: ['lunge'] },
      { id: 'leg_curl', sets: 4, reps: '10-12' },
      { id: 'leg_extension', sets: 3, reps: '12-15' },
      { id: 'calf_raise', sets: 4, reps: '15-20' },
      { id: 'crunch', sets: 3, reps: '15' },
    ],
  },

  /* ---------- Для дівчат ---------- */
  w1: {
    title: { uk: 'Спина + ноги (ч. 1)', en: 'Back + legs (part 1)' },
    exercises: [
      { id: 'lat_pulldown', sets: 4, reps: '12-20' },
      { id: 'seated_row', sets: 4, reps: '12-20' },
      { id: 'leg_curl', sets: 3, reps: '12-15', alt: ['romanian_deadlift'] },
      { id: 'leg_extension', sets: 3, reps: '12-15', alt: ['goblet_squat'] },
      { id: 'calf_raise', sets: 3, reps: '20-25' },
    ],
  },
  w2: {
    title: { uk: 'Груди + ноги (ч. 2)', en: 'Chest + legs (part 2)' },
    exercises: [
      { id: 'machine_chest_press', sets: 4, reps: '12-20', alt: ['push_up'] },
      { id: 'lunge', sets: 4, reps: '12-15' },
      { id: 'hip_adduction', sets: 3, reps: '12-20' },
      { id: 'hip_abduction', sets: 3, reps: '12-20' },
      { id: 'pec_deck', sets: 3, reps: '12-15' },
    ],
  },
  w3: {
    title: { uk: 'Прес + руки + кардіо', en: 'Abs + arms + cardio' },
    exercises: [
      { id: 'crunch', sets: 3, reps: 'max' },
      { id: 'lateral_raise', sets: 4, reps: '12-20', alt: ['rear_delt_fly'] },
      { id: 'bicep_curl', sets: 3, reps: '12' },
      { id: 'triceps_pushdown', sets: 3, reps: '12-20' },
      { id: 'machine_crunch', sets: 3, reps: 'max' },
      { id: 'cardio', sets: 1, reps: '25-30', unit: 'min' },
    ],
  },
  wLegs: {
    title: { uk: 'Ноги + сідниці', en: 'Legs + glutes' },
    exercises: [
      { id: 'goblet_squat', sets: 4, reps: '10-12', alt: ['leg_press'] },
      { id: 'romanian_deadlift', sets: 3, reps: '10-12', alt: ['leg_curl'] },
      { id: 'lunge', sets: 3, reps: '12', alt: ['bulgarian_split_squat'] },
      { id: 'hip_abduction', sets: 3, reps: '15-20' },
      { id: 'hip_adduction', sets: 3, reps: '15-20' },
      { id: 'calf_raise', sets: 3, reps: '20' },
    ],
  },
  wUpper: {
    title: { uk: 'Верх + прес + кардіо', en: 'Upper body + abs + cardio' },
    exercises: [
      { id: 'lat_pulldown', sets: 4, reps: '12-15' },
      { id: 'machine_chest_press', sets: 3, reps: '12-15', alt: ['push_up'] },
      { id: 'seated_row', sets: 3, reps: '12-15' },
      { id: 'lateral_raise', sets: 3, reps: '15' },
      { id: 'crunch', sets: 3, reps: 'max' },
      { id: 'cardio', sets: 1, reps: '20-25', unit: 'min' },
    ],
  },
  wGlutes: {
    title: { uk: 'Сідниці + задня поверхня', en: 'Glutes + hamstrings' },
    exercises: [
      { id: 'romanian_deadlift', sets: 4, reps: '10-12', alt: ['leg_curl'] },
      { id: 'bulgarian_split_squat', sets: 3, reps: '10-12', alt: ['lunge'] },
      { id: 'hip_abduction', sets: 4, reps: '15-20' },
      { id: 'leg_curl', sets: 3, reps: '12-15' },
      { id: 'hyperextension', sets: 3, reps: '15' },
      { id: 'cardio', sets: 1, reps: '20', unit: 'min' },
    ],
  },
  wQuads: {
    title: { uk: 'Квадрицепс + сідниці', en: 'Quads + glutes' },
    exercises: [
      { id: 'leg_press', sets: 4, reps: '12-15', alt: ['hack_squat'] },
      { id: 'goblet_squat', sets: 3, reps: '12', alt: ['lunge'] },
      { id: 'leg_extension', sets: 3, reps: '15' },
      { id: 'hip_adduction', sets: 3, reps: '15-20' },
      { id: 'calf_raise', sets: 3, reps: '20-25' },
      { id: 'machine_crunch', sets: 3, reps: 'max' },
    ],
  },
  wUpper2: {
    title: { uk: 'Спина, груди, плечі', en: 'Back, chest, shoulders' },
    exercises: [
      { id: 'lat_pulldown', sets: 4, reps: '12-15' },
      { id: 'machine_chest_press', sets: 3, reps: '12-15', alt: ['push_up'] },
      { id: 'seated_row', sets: 3, reps: '12-15' },
      { id: 'lateral_raise', sets: 4, reps: '12-20' },
      { id: 'rear_delt_fly', sets: 3, reps: '15' },
      { id: 'triceps_pushdown', sets: 3, reps: '12-15' },
    ],
  },
  wFull: {
    title: { uk: 'Full Body + кардіо', en: 'Full Body + cardio' },
    exercises: [
      { id: 'leg_press', sets: 3, reps: '12-15' },
      { id: 'lat_pulldown', sets: 3, reps: '12-15' },
      { id: 'push_up', sets: 3, reps: 'max', alt: ['machine_chest_press'] },
      { id: 'hip_abduction', sets: 3, reps: '20' },
      { id: 'crunch', sets: 3, reps: 'max' },
      { id: 'cardio', sets: 1, reps: '25-30', unit: 'min' },
    ],
  },
} satisfies Record<string, TemplateDay>;

export type DayKey = keyof typeof DAYS;
export const TEMPLATE_DAYS: Record<DayKey, TemplateDay> = DAYS;

/* ------------------------------------------------------------------ */
/*  Адаптивні програми: розклад під 2–6 тренувань на тиждень           */
/* ------------------------------------------------------------------ */

export const DAYS_PER_WEEK = [2, 3, 4, 5, 6] as const;
export const DEFAULT_DAYS_PER_WEEK = 3;
export const FREE_PLAN_ID = 'ai_plan';

export interface AdaptivePlan {
  id: string;
  name: Localized;
  description: Localized;
  /** true — лише з ЄТренер PRO */
  pro: boolean;
  /** Набір днів для кожної кількості тренувань на тиждень */
  schedules: Partial<Record<number, DayKey[]>>;
}

/** Безкоштовний «План ЄТренера»: для жінок — на основі програми «Для дівчат» */
const FREE_PLAN: Record<Sex, AdaptivePlan> = {
  male: {
    id: FREE_PLAN_ID,
    name: { uk: 'План ЄТренера', en: 'eCoach plan' },
    description: {
      uk: 'Підлаштовується під графік: 2–3 дні — Full Body, 4 — Upper/Lower, 5–6 — Push/Pull/Legs.',
      en: 'Adapts to your schedule: 2–3 days — Full Body, 4 — Upper/Lower, 5–6 — Push/Pull/Legs.',
    },
    pro: false,
    schedules: {
      2: ['fbA', 'fbB'],
      3: ['fbA', 'fbB', 'fbC'],
      4: ['upper1', 'lower1', 'upper2', 'lower2'],
      5: ['push', 'pull', 'legs', 'upper2', 'lower2'],
      6: ['push', 'pull', 'legs', 'push2', 'pull2', 'legs2'],
    },
  },
  female: {
    id: FREE_PLAN_ID,
    name: { uk: 'План ЄТренера', en: 'eCoach plan' },
    description: {
      uk: 'На основі програми «Для дівчат»: ноги й сідниці частіше, плюс спина, груди, руки, прес і кардіо.',
      en: 'Based on the Women program: more legs and glutes, plus back, chest, arms, abs and cardio.',
    },
    pro: false,
    schedules: {
      2: ['wLegs', 'wUpper'],
      3: ['w1', 'w2', 'w3'],
      4: ['wGlutes', 'wUpper2', 'wQuads', 'w3'],
      5: ['wGlutes', 'wUpper2', 'wQuads', 'w3', 'wFull'],
      6: ['w1', 'w2', 'w3', 'wGlutes', 'wUpper2', 'wQuads'],
    },
  },
};

/** Програми ЄТренер PRO */
const PRO_PLANS: AdaptivePlan[] = [
  {
    id: 'tpl_upper_lower',
    name: { uk: 'Upper / Lower (верх / низ)', en: 'Upper / Lower' },
    description: {
      uk: 'Силові та гіпертрофійні тренування окремо для верху й низу тіла. На 5 днів — додатковий день плечей і рук.',
      en: 'Strength and hypertrophy sessions for the upper and lower body. On 5 days — an extra shoulders & arms day.',
    },
    pro: true,
    schedules: {
      2: ['upper1', 'lower1'],
      3: ['upper1', 'lower2', 'fbB'],
      4: ['upper1', 'lower1', 'upper2', 'lower2'],
      5: ['upper1', 'lower1', 'upper2', 'lower2', 'arms'],
    },
  },
  {
    id: 'tpl_ppl',
    name: { uk: 'Push / Pull / Legs', en: 'Push / Pull / Legs' },
    description: {
      uk: 'Жими, тяги й ноги — класичний спліт для набору маси. На 6 днів — два різні кола.',
      en: 'Pushes, pulls and legs — the classic muscle-building split. On 6 days — two different rounds.',
    },
    pro: true,
    schedules: {
      3: ['push', 'pull', 'legs'],
      4: ['push', 'pull', 'legs', 'arms'],
      5: ['push', 'pull', 'legs', 'upper1', 'lower2'],
      6: ['push', 'pull', 'legs', 'push2', 'pull2', 'legs2'],
    },
  },
  {
    id: 'tpl_full_body',
    name: { uk: 'Full Body', en: 'Full Body' },
    description: {
      uk: 'Усе тіло за кожне тренування з різними акцентами. Ідеально, якщо ходите в зал 2–4 рази на тиждень.',
      en: 'The whole body every session with different focuses. Ideal for 2–4 gym visits a week.',
    },
    pro: true,
    schedules: {
      2: ['fbA', 'fbB'],
      3: ['fbA', 'fbB', 'fbC'],
      4: ['fbA', 'fbB', 'fbC', 'fbD'],
    },
  },
  {
    id: 'tpl_glutes',
    name: { uk: 'Ноги та сідниці', en: 'Legs & glutes' },
    description: {
      uk: 'Акцент на сідниці, задню поверхню стегна й квадрицепс, верх — підтримувальний обсяг.',
      en: 'Focus on glutes, hamstrings and quads with maintenance volume for the upper body.',
    },
    pro: true,
    schedules: {
      3: ['wGlutes', 'wUpper2', 'wQuads'],
      4: ['wGlutes', 'wUpper2', 'wQuads', 'wLegs'],
      5: ['wGlutes', 'wUpper2', 'wQuads', 'wLegs', 'w3'],
    },
  },
];

/** Каталог програм для користувача: безкоштовна (за статтю) + PRO */
export function planCatalog(sex: Sex): AdaptivePlan[] {
  return [FREE_PLAN[sex], ...PRO_PLANS];
}

export function supportedDays(plan: AdaptivePlan): number[] {
  return DAYS_PER_WEEK.filter((n) => plan.schedules[n]);
}

/** Найближча підтримувана кількість днів */
export function fitDays(plan: AdaptivePlan, wanted: number): number {
  const list = supportedDays(plan);
  return list.reduce((best, n) => (Math.abs(n - wanted) < Math.abs(best - wanted) ? n : best), list[0]);
}
