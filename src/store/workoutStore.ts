import { create } from 'zustand';
import { readCache, STORAGE_KEYS, writeCache } from '../security/safeAsyncStorage';
import { programsSchema, sessionsSchema, waterSchema } from '../security/validation';
import type { WaterState, WorkoutProgram, WorkoutSession } from '../types';
import { toIsoDate } from '../utils/date';

export const WATER_STEP_ML = 250;

interface WorkoutState {
  sessions: WorkoutSession[];
  customPrograms: WorkoutProgram[];
  water: WaterState;
  load: () => Promise<void>;
  addSession: (session: WorkoutSession) => Promise<void>;
  addProgram: (program: WorkoutProgram) => Promise<void>;
  deleteProgram: (id: string) => Promise<void>;
  changeWater: (deltaMl: number) => Promise<void>;
  clear: () => void;
}

const emptyWater = (): WaterState => ({ date: toIsoDate(), ml: 0 });

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  sessions: [],
  customPrograms: [],
  water: emptyWater(),

  load: async () => {
    const [sessions, customPrograms, water] = await Promise.all([
      readCache(STORAGE_KEYS.sessions, sessionsSchema, []),
      readCache(STORAGE_KEYS.programs, programsSchema, []),
      readCache(STORAGE_KEYS.water, waterSchema, emptyWater()),
    ]);
    // Трекер води скидається щодня
    set({ sessions, customPrograms, water: water.date === toIsoDate() ? water : emptyWater() });
  },

  addSession: async (session) => {
    const sessions = [...get().sessions, session];
    await writeCache(STORAGE_KEYS.sessions, sessionsSchema, sessions);
    set({ sessions });
  },

  addProgram: async (program) => {
    const customPrograms = [...get().customPrograms, program];
    await writeCache(STORAGE_KEYS.programs, programsSchema, customPrograms);
    set({ customPrograms });
  },

  deleteProgram: async (id) => {
    const customPrograms = get().customPrograms.filter((p) => p.id !== id);
    await writeCache(STORAGE_KEYS.programs, programsSchema, customPrograms);
    set({ customPrograms });
  },

  changeWater: async (deltaMl) => {
    const current = get().water.date === toIsoDate() ? get().water : emptyWater();
    const water = { date: current.date, ml: Math.min(10_000, Math.max(0, current.ml + deltaMl)) };
    set({ water });
    await writeCache(STORAGE_KEYS.water, waterSchema, water);
  },

  clear: () => set({ sessions: [], customPrograms: [], water: emptyWater() }),
}));
