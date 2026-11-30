import { create } from 'zustand';
import { readCache, STORAGE_KEYS, writeCache } from '../security/safeAsyncStorage';
import { customExercisesSchema, programsSchema, sessionsSchema, waterSchema } from '../security/validation';
import type { CustomExercise, WaterState, WorkoutProgram, WorkoutSession } from '../types';
import { toIsoDate } from '../utils/date';

export const WATER_STEP_ML = 250;

interface WorkoutState {
  sessions: WorkoutSession[];
  customPrograms: WorkoutProgram[];
  customExercises: CustomExercise[];
  water: WaterState;
  load: () => Promise<void>;
  addSession: (session: WorkoutSession) => Promise<void>;
  /** Створює нову програму або оновлює наявну з тим самим id */
  saveProgram: (program: WorkoutProgram) => Promise<void>;
  deleteProgram: (id: string) => Promise<void>;
  addCustomExercise: (exercise: CustomExercise) => Promise<CustomExercise>;
  deleteCustomExercise: (id: string) => Promise<void>;
  changeWater: (deltaMl: number) => Promise<void>;
  clear: () => void;
}

const emptyWater = (): WaterState => ({ date: toIsoDate(), ml: 0 });

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  sessions: [],
  customPrograms: [],
  customExercises: [],
  water: emptyWater(),

  load: async () => {
    const [sessions, customPrograms, customExercises, water] = await Promise.all([
      readCache(STORAGE_KEYS.sessions, sessionsSchema, []),
      readCache(STORAGE_KEYS.programs, programsSchema, []),
      readCache(STORAGE_KEYS.customExercises, customExercisesSchema, []),
      readCache(STORAGE_KEYS.water, waterSchema, emptyWater()),
    ]);
    // Трекер води скидається щодня
    set({ sessions, customPrograms, customExercises, water: water.date === toIsoDate() ? water : emptyWater() });
  },

  addSession: async (session) => {
    const sessions = [...get().sessions, session];
    await writeCache(STORAGE_KEYS.sessions, sessionsSchema, sessions);
    set({ sessions });
  },

  saveProgram: async (program) => {
    const current = get().customPrograms;
    const exists = current.some((p) => p.id === program.id);
    const customPrograms = exists ? current.map((p) => (p.id === program.id ? program : p)) : [...current, program];
    await writeCache(STORAGE_KEYS.programs, programsSchema, customPrograms);
    set({ customPrograms });
  },

  deleteProgram: async (id) => {
    const customPrograms = get().customPrograms.filter((p) => p.id !== id);
    await writeCache(STORAGE_KEYS.programs, programsSchema, customPrograms);
    set({ customPrograms });
  },

  addCustomExercise: async (exercise) => {
    const parsed = customExercisesSchema.element.parse(exercise);
    const customExercises = [...get().customExercises, parsed];
    await writeCache(STORAGE_KEYS.customExercises, customExercisesSchema, customExercises);
    set({ customExercises });
    return parsed;
  },

  deleteCustomExercise: async (id) => {
    const customExercises = get().customExercises.filter((e) => e.id !== id);
    await writeCache(STORAGE_KEYS.customExercises, customExercisesSchema, customExercises);
    set({ customExercises });
  },

  changeWater: async (deltaMl) => {
    const current = get().water.date === toIsoDate() ? get().water : emptyWater();
    const water = { date: current.date, ml: Math.min(10_000, Math.max(0, current.ml + deltaMl)) };
    set({ water });
    await writeCache(STORAGE_KEYS.water, waterSchema, water);
  },

  clear: () => set({ sessions: [], customPrograms: [], customExercises: [], water: emptyWater() }),
}));
