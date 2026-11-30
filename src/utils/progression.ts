import type { Exercise } from '../data/exercises';
import type { PlannedExercise, SetLog, WorkoutSession } from '../types';
import { parseIsoDate, toIsoDate, weekStart } from './date';

/** Рекомендації вмикаються після першого повного тижня тренувань */
export const HISTORY_DAYS = 7;

const DAY_MS = 24 * 3600 * 1000;
const LOWER_BODY = new Set(['quads', 'hamstrings', 'glutes']);

export function historyStatus(sessions: WorkoutSession[], today: Date = new Date()): { ready: boolean; daysLeft: number } {
  if (!sessions.length) return { ready: false, daysLeft: HISTORY_DAYS };
  const first = sessions.reduce((min, s) => (s.date < min ? s.date : min), sessions[0].date);
  const days = Math.floor((parseIsoDate(toIsoDate(today)).getTime() - parseIsoDate(first).getTime()) / DAY_MS);
  return { ready: days >= HISTORY_DAYS, daysLeft: Math.max(0, HISTORY_DAYS - days) };
}

export type Trend = 'up' | 'same' | 'down';

export interface Recommendation {
  weightKg: number;
  trend: Trend;
  /** Робоча вага й повторення минулого разу */
  lastWeightKg: number;
  lastReps: number[];
}

const roundTo = (v: number, step: number) => Math.round(v / step) * step;

/** Крок збільшення: базові для ніг — 5 кг, інші базові — 2,5 кг, ізолюючі — 1–2,5 кг */
function weightStep(exercise: Exercise, current: number): number {
  if (exercise.category === 'compound') {
    return exercise.muscles.some((m) => LOWER_BODY.has(m)) ? 5 : 2.5;
  }
  return current < 20 ? 1 : 2.5;
}

/** Останнє виконання вправи з вагою (сесії зберігаються в хронологічному порядку) */
function lastPerformance(exerciseId: string, sessions: WorkoutSession[]): SetLog[] | null {
  for (let i = sessions.length - 1; i >= 0; i--) {
    const log = sessions[i].exercises.find((e) => e.exerciseId === exerciseId);
    const sets = log?.sets.filter((s) => s.done && s.weightKg > 0 && s.reps > 0);
    if (sets?.length) return sets;
  }
  return null;
}

/**
 * Подвійна прогресія: якщо в усіх робочих підходах досягнуто верхньої межі
 * повторень — додаємо вагу; якщо більшість підходів нижче нижньої межі — знижуємо на ~10 %;
 * інакше лишаємо вагу й добираємо повторення.
 */
export function recommendWeight(exercise: Exercise, planned: PlannedExercise, sessions: WorkoutSession[]): Recommendation | null {
  if (planned.unit === 'min' || exercise.category === 'cardio') return null;
  const sets = lastPerformance(exercise.id, sessions);
  if (!sets) return null;

  const top = Math.max(...sets.map((s) => s.weightKg));
  const working = sets.filter((s) => s.weightKg === top);
  const reps = working.map((s) => s.reps);
  const base = { lastWeightKg: top, lastReps: reps };

  const m = /^(\d{1,3})(?:-(\d{1,3}))?$/.exec(planned.reps);
  if (!m) return { weightKg: top, trend: 'same', ...base }; // 'max' — вага та сама, більше повторень
  const min = Number(m[1]);
  const max = Number(m[2] ?? m[1]);

  const allTop = working.length >= Math.min(planned.sets, 2) && reps.every((r) => r >= max);
  const mostlyLow = reps.filter((r) => r < min).length > reps.length / 2;

  if (allTop) {
    return { weightKg: roundTo(top + weightStep(exercise, top), 0.5), trend: 'up', ...base };
  }
  if (mostlyLow) {
    const lower = Math.max(0.5, roundTo(top * 0.9, 0.5));
    return { weightKg: lower, trend: 'down', ...base };
  }
  return { weightKg: top, trend: 'same', ...base };
}

/* ------------------------------------------------------------------ */
/*  Аналітика для графіків                                             */
/* ------------------------------------------------------------------ */

const setVolume = (s: SetLog) => (s.done ? s.weightKg * s.reps : 0);

export function sessionVolume(session: WorkoutSession): number {
  return session.exercises.reduce((sum, e) => sum + e.sets.reduce((a, s) => a + setVolume(s), 0), 0);
}

export interface WeekPoint { week: string; volume: number; workouts: number }

/** Тоннаж і кількість тренувань за останні N тижнів (від понеділка) */
export function weeklyVolume(sessions: WorkoutSession[], weeks = 8, today: Date = new Date()): WeekPoint[] {
  const current = parseIsoDate(weekStart(toIsoDate(today)));
  const points: WeekPoint[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const d = new Date(current);
    d.setDate(d.getDate() - i * 7);
    points.push({ week: toIsoDate(d), volume: 0, workouts: 0 });
  }
  const byWeek = new Map(points.map((p) => [p.week, p]));
  for (const s of sessions) {
    const p = byWeek.get(weekStart(s.date));
    if (!p) continue;
    p.volume += sessionVolume(s);
    p.workouts += 1;
  }
  return points.map((p) => ({ ...p, volume: Math.round(p.volume) }));
}

export interface ExercisePoint { date: string; topWeight: number; reps: number; e1rm: number }

/** Оцінка повторного максимуму за формулою Еплі */
export const estimate1rm = (weight: number, reps: number) => weight * (1 + Math.min(reps, 12) / 30);

/** Найкращий підхід вправи в кожному тренуванні */
export function exerciseHistory(exerciseId: string, sessions: WorkoutSession[]): ExercisePoint[] {
  const points: ExercisePoint[] = [];
  for (const s of sessions) {
    const sets = s.exercises.find((e) => e.exerciseId === exerciseId)?.sets.filter((x) => x.done && x.weightKg > 0 && x.reps > 0);
    if (!sets?.length) continue;
    const best = sets.reduce((a, b) => (estimate1rm(b.weightKg, b.reps) > estimate1rm(a.weightKg, a.reps) ? b : a));
    points.push({
      date: s.date,
      topWeight: Math.max(...sets.map((x) => x.weightKg)),
      reps: best.reps,
      e1rm: Math.round(estimate1rm(best.weightKg, best.reps) * 10) / 10,
    });
  }
  return points;
}

/** Вправи з вагою в історії — від найчастіших */
export function trackedExercises(sessions: WorkoutSession[]): string[] {
  const counts = new Map<string, number>();
  for (const s of sessions) {
    for (const e of s.exercises) {
      if (e.sets.some((x) => x.done && x.weightKg > 0)) counts.set(e.exerciseId, (counts.get(e.exerciseId) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
