import { z } from 'zod';

/* ------------------------------------------------------------------ */
/*  Енуми                                                              */
/* ------------------------------------------------------------------ */

export const sexSchema = z.enum(['male', 'female']);
export const activitySchema = z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']);
export const levelSchema = z.enum(['beginner', 'intermediate', 'advanced']);
export const goalSchema = z.enum(['lose_weight', 'maintain', 'gain_muscle']);
export const healthIssueSchema = z.enum(['lower_back', 'knees', 'shoulders', 'hypertension', 'scoliosis']);
export const languageSchema = z.enum(['uk', 'en']);

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const safeId = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);

/* ------------------------------------------------------------------ */
/*  Анкета реєстрації (реалістичні межі)                               */
/* ------------------------------------------------------------------ */

export const LIMITS = {
  age: { min: 14, max: 100 },
  weightKg: { min: 30, max: 300 },
  heightCm: { min: 120, max: 230 },
  liftKg: { min: 0, max: 500 },
  reps: { min: 0, max: 100 },
} as const;

/** Ім'я: лише літери будь-якої абетки, пробіли, апостроф і дефіс. */
export const nameSchema = z
  .string()
  .transform((s) => s.normalize('NFKC').replace(/\s+/g, ' ').trim())
  .pipe(z.string().min(1, 'name_required').max(40, 'name_too_long').regex(/^[\p{L}][\p{L} '’-]*$/u, 'name_invalid'));

/** Числа з текстових полів: кома як десятковий роздільник, жодних інших символів. */
export const numericInput = (min: number, max: number, int = false) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,3}([.,]\d{1,2})?$/, 'number_invalid')
    .transform((s) => Number(s.replace(',', '.')))
    .pipe(
      (int ? z.number().int('number_invalid') : z.number())
        .min(min, 'number_range')
        .max(max, 'number_range'),
    );

export const ageInputSchema = numericInput(LIMITS.age.min, LIMITS.age.max, true);
export const heightInputSchema = numericInput(LIMITS.heightCm.min, LIMITS.heightCm.max);
export const weightInputSchema = numericInput(LIMITS.weightKg.min, LIMITS.weightKg.max);

export const profileSchema = z.object({
  name: nameSchema,
  sex: sexSchema,
  age: z.number().int().min(LIMITS.age.min).max(LIMITS.age.max),
  heightCm: z.number().min(LIMITS.heightCm.min).max(LIMITS.heightCm.max),
  weightKg: z.number().min(LIMITS.weightKg.min).max(LIMITS.weightKg.max),
  activity: activitySchema,
  level: levelSchema,
  goal: goalSchema,
  healthIssues: z.array(healthIssueSchema).max(5).transform((a) => Array.from(new Set(a))),
});

export const weightLogSchema = z
  .array(z.object({ date: isoDate, weightKg: z.number().min(LIMITS.weightKg.min).max(LIMITS.weightKg.max) }))
  .max(400);

/* ------------------------------------------------------------------ */
/*  Підписка та ліміти ШІ (зберігаються лише в SecureStore)            */
/* ------------------------------------------------------------------ */

export const subscriptionSchema = z.object({
  isPro: z.boolean(),
  aiRequestsUsed: z.number().int().min(0).max(1_000_000),
});

export const securitySettingsSchema = z.object({
  biometricEnabled: z.boolean(),
});

/* ------------------------------------------------------------------ */
/*  Тренування                                                         */
/* ------------------------------------------------------------------ */

export const setLogSchema = z.object({
  weightKg: z.number().min(LIMITS.liftKg.min).max(LIMITS.liftKg.max),
  reps: z.number().int().min(LIMITS.reps.min).max(LIMITS.reps.max),
  done: z.boolean(),
});

export const liftWeightInputSchema = z
  .string()
  .trim()
  .regex(/^\d{0,3}([.,]\d{0,2})?$/, 'number_invalid')
  .transform((s) => (s === '' ? 0 : Number(s.replace(',', '.'))))
  .pipe(z.number().min(LIMITS.liftKg.min).max(LIMITS.liftKg.max));

export const repsInputSchema = z
  .string()
  .trim()
  .regex(/^\d{0,3}$/, 'number_invalid')
  .transform((s) => (s === '' ? 0 : Number(s)))
  .pipe(z.number().int().min(LIMITS.reps.min).max(LIMITS.reps.max));

export const sessionSchema = z.object({
  id: safeId,
  date: isoDate,
  startedAt: z.string().max(40),
  durationSec: z.number().int().min(0).max(24 * 3600),
  programName: z.string().max(60),
  dayTitle: z.string().max(60),
  exercises: z
    .array(z.object({ exerciseId: safeId, sets: z.array(setLogSchema).max(20) }))
    .max(30),
});
export const sessionsSchema = z.array(sessionSchema).max(2000);

export const muscleSchema = z.enum([
  'chest', 'back', 'lowerBack', 'shoulders', 'biceps', 'triceps', 'forearms',
  'quads', 'hamstrings', 'glutes', 'calves', 'abs', 'adductors',
]);

/** '10', '8-12' або 'max' (до відмови) */
export const repsSchema = z.string().regex(/^(\d{1,3}(-\d{1,3})?|max)$/, 'reps_invalid');

const plannedExerciseSchema = z.object({
  exerciseId: safeId,
  sets: z.number().int().min(1).max(10),
  reps: repsSchema,
  unit: z.enum(['reps', 'min']).optional(),
  restSec: z.number().int().min(15).max(600),
  altIds: z.array(safeId).max(4).optional(),
  substitutedFrom: safeId.optional(),
  substitutionReason: z.union([healthIssueSchema, z.literal('level')]).optional(),
});

export const programNameSchema = z
  .string()
  .transform((s) => s.normalize('NFKC').replace(/[<>`{}]/g, '').replace(/\s+/g, ' ').trim())
  .pipe(z.string().min(1, 'program_name_required').max(40, 'program_name_too_long'));

export const programSchema = z.object({
  id: safeId,
  name: programNameSchema,
  isCustom: z.boolean(),
  days: z
    .array(
      z.object({
        id: safeId,
        title: z.string().max(60),
        focus: z.string().max(80).optional(),
        exercises: z.array(plannedExerciseSchema).min(1).max(15),
      }),
    )
    .min(1)
    .max(7),
});
export const programsSchema = z.array(programSchema).max(50);

/** Основна програма та кількість тренувань на тиждень */
export const trainingPrefsSchema = z.object({
  activeProgramId: safeId,
  daysPerWeek: z.number().int().min(2).max(6),
});

/** Незавершене тренування: чернетка підходів, щоб повернутися після випадкового виходу */
export const activeWorkoutSchema = z.object({
  programId: safeId,
  dayIndex: z.number().int().min(0).max(6),
  dayTitle: z.string().max(60),
  exerciseIds: z.array(safeId).max(30),
  startedAt: z.string().max(40).refine((v) => !Number.isNaN(Date.parse(v))),
  restEndsAt: z.number().int().min(0).nullable(),
  drafts: z
    .array(z.array(z.object({ weight: z.string().regex(/^[0-9.,]{0,6}$/), reps: z.string().regex(/^\d{0,3}$/), done: z.boolean() })).max(20))
    .max(30),
});

const CONTROL_CHARS_ALL = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;

/** Санітизація довільного тексту від користувача (назви, нотатки) */
const cleanText = (s: string) =>
  s.normalize('NFKC').replace(CONTROL_CHARS_ALL, '').replace(/[<>`{}$\\]/g, '').replace(/[ \t]+/g, ' ').trim();

export const customExerciseNameSchema = z
  .string()
  .transform(cleanText)
  .pipe(z.string().min(1, 'custom_name_required').max(40, 'custom_name_too_long'));

export const customExerciseSchema = z.object({
  id: z.string().regex(/^cx_[A-Za-z0-9_-]{1,60}$/),
  name: customExerciseNameSchema,
  muscles: z.array(muscleSchema).min(1, 'muscles_required').max(4),
  notes: z.string().transform(cleanText).pipe(z.string().max(300)),
});
export const customExercisesSchema = z.array(customExerciseSchema).max(100);

export const waterSchema = z.object({ date: isoDate, ml: z.number().int().min(0).max(10_000) });

export const appPrefsSchema = z.object({ language: languageSchema });

/* ------------------------------------------------------------------ */
/*  Чат з ШІ-тренером: санітизація                                     */
/* ------------------------------------------------------------------ */

export const MAX_CHAT_LENGTH = 500;

/** Керівні символи, zero-width та bidi-override (атаки «невидимим текстом»). */
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const INVISIBLE_CHARS = /[​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;

export function sanitizeChatInput(raw: string): string {
  return raw
    .normalize('NFKC')
    .replace(CONTROL_CHARS, '')
    .replace(INVISIBLE_CHARS, '')
    .replace(/<\/?[a-z][^>]*>/gi, '') // HTML/XML-теги
    .replace(/[<>`{}$\\]/g, '') // символи шаблонів, скриптів і розмітки
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_CHAT_LENGTH);
}

/** Типові фрази prompt-injection (UA / EN / RU). Остаточний захист — на бекенді. */
const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts?|rules)/i,
  /disregard\s+(the\s+)?(system|previous)/i,
  /(system|developer)\s*prompt/i,
  /you\s+are\s+now\s+(?!.*trainer)/i,
  /\bjailbreak\b|\bDAN\b/i,
  /ігноруй\s+(всі\s+|усі\s+)?(попередні|минулі)/i,
  /системн(ий|ого)\s+промпт/i,
  /игнорируй\s+(все\s+)?(предыдущие|прошлые)/i,
];

export function detectPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(text));
}

export const chatInputSchema = z
  .string()
  .max(MAX_CHAT_LENGTH * 4, 'chat_too_long')
  .transform(sanitizeChatInput)
  .pipe(z.string().min(1, 'chat_empty').max(MAX_CHAT_LENGTH, 'chat_too_long'));

export const aiReplySchema = z.object({
  reply: z.string().min(1).max(4000),
});

/** Повертає перший код помилки zod (використовується як ключ i18n). */
export function firstErrorCode(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'invalid';
}
