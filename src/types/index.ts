export type Language = 'uk' | 'en';
export type Localized = Record<Language, string>;
export type LocalizedList = Record<Language, string[]>;

export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type Goal = 'lose_weight' | 'maintain' | 'gain_muscle';
export type HealthIssue = 'lower_back' | 'knees' | 'shoulders' | 'hypertension' | 'scoliosis';

export type MuscleGroup =
  | 'chest' | 'back' | 'lowerBack' | 'shoulders' | 'biceps' | 'triceps'
  | 'forearms' | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'abs' | 'adductors';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest', 'back', 'lowerBack', 'shoulders', 'biceps', 'triceps', 'forearms',
  'quads', 'hamstrings', 'glutes', 'adductors', 'calves', 'abs',
];

/** Власна вправа користувача (без анімації) */
export interface CustomExercise {
  id: string; // cx_...
  name: string;
  muscles: MuscleGroup[];
  notes: string;
}

export interface UserProfile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: ActivityLevel;
  level: FitnessLevel;
  goal: Goal;
  healthIssues: HealthIssue[];
}

export interface WeightEntry {
  date: string; // YYYY-MM-DD
  weightKg: number;
}

export interface Macros {
  bmr: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  waterMl: number;
}

export interface PlannedExercise {
  exerciseId: string;
  sets: number;
  /** '8-12', '10' або 'max' (до відмови) */
  reps: string;
  /** min — для кардіо (reps = хвилини) */
  unit?: 'reps' | 'min';
  restSec: number;
  /** Рівноцінні заміни (показуються під вправою) */
  altIds?: string[];
  /** id вправи, яку замінено через протипоказання або рівень */
  substitutedFrom?: string;
  substitutionReason?: HealthIssue | 'level';
}

export interface SetDraft {
  weight: string;
  reps: string;
  done: boolean;
}

/** Розпочате, але ще не збережене тренування */
export interface ActiveWorkout {
  programId: string;
  dayIndex: number;
  dayTitle: string;
  /** Склад дня на момент старту: якщо програму змінили, чернетка не підходить */
  exerciseIds: string[];
  startedAt: string;
  restEndsAt: number | null;
  drafts: SetDraft[][];
}

export interface TrainingPrefs {
  /** id основної програми (ai_plan, tpl_* або власна) */
  activeProgramId: string;
  /** Тренувань на тиждень: 2–6 */
  daysPerWeek: number;
}

export interface WorkoutDay {
  id: string;
  title: string;
  focus?: string;
  exercises: PlannedExercise[];
}

export interface WorkoutProgram {
  id: string;
  name: string;
  isCustom: boolean;
  days: WorkoutDay[];
}

export interface SetLog {
  weightKg: number;
  reps: number;
  done: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  sets: SetLog[];
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  startedAt: string; // ISO
  durationSec: number;
  programName: string;
  dayTitle: string;
  exercises: ExerciseLog[];
}

export interface WaterState {
  date: string;
  ml: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}
