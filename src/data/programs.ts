import type { Localized } from '../types';
import type { ExerciseId } from './exercises';

export interface TemplateExercise {
  id: ExerciseId;
  sets: number;
  /** '6', '8-12' або 'max' (до відмови) */
  reps: string;
  unit?: 'min';
  /** Рівноцінні заміни: «жим / віджимання» */
  alt?: ExerciseId[];
}

export interface ProgramTemplate {
  id: string;
  name: Localized;
  description: Localized;
  days: { title: Localized; exercises: TemplateExercise[] }[];
}

/** Готові програми тренувань (безкоштовні, редагуються через конструктор) */
export const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    id: 'tpl_upper_lower',
    name: { uk: 'Upper / Lower (верх / низ)', en: 'Upper / Lower' },
    description: {
      uk: '4 дні: силові та гіпертрофійні тренування окремо для верху й низу тіла.',
      en: '4 days: strength and hypertrophy sessions for the upper and lower body.',
    },
    days: [
      {
        title: { uk: 'Upper · сила', en: 'Upper · strength' },
        exercises: [
          { id: 'bench_press', sets: 4, reps: '6' },
          { id: 'bent_over_row', sets: 4, reps: '6', alt: ['seated_row'] },
          { id: 'upright_row', sets: 3, reps: '10' },
          { id: 'pull_up', sets: 4, reps: '6-8', alt: ['lat_pulldown'] },
          { id: 'triceps_pushdown', sets: 3, reps: '10', alt: ['french_press'] },
          { id: 'bicep_curl', sets: 3, reps: '10' },
        ],
      },
      {
        title: { uk: 'Lower · сила', en: 'Lower · strength' },
        exercises: [
          { id: 'squat', sets: 4, reps: '6', alt: ['hack_squat'] },
          { id: 'romanian_deadlift', sets: 3, reps: '6', alt: ['deadlift'] },
          { id: 'leg_press', sets: 3, reps: '10' },
          { id: 'leg_curl', sets: 3, reps: '10' },
          { id: 'calf_raise', sets: 4, reps: '15' },
        ],
      },
      {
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
      {
        title: { uk: 'Lower · гіпертрофія', en: 'Lower · hypertrophy' },
        exercises: [
          { id: 'leg_press', sets: 4, reps: '10', alt: ['hack_squat'] },
          { id: 'bulgarian_split_squat', sets: 3, reps: '12', alt: ['lunge'] },
          { id: 'leg_curl', sets: 3, reps: '12-15' },
          { id: 'seated_calf_raise', sets: 3, reps: '20' },
          { id: 'crunch', sets: 4, reps: '12-15' },
        ],
      },
    ],
  },
  {
    id: 'tpl_women',
    name: { uk: 'Для дівчат · 3 дні', en: 'Women · 3 days' },
    description: {
      uk: 'Ноги й сідниці двічі на тиждень, спина, груди, руки, прес і кардіо.',
      en: 'Legs and glutes twice a week, plus back, chest, arms, abs and cardio.',
    },
    days: [
      {
        title: { uk: 'Спина + ноги (ч. 1)', en: 'Back + legs (part 1)' },
        exercises: [
          { id: 'lat_pulldown', sets: 4, reps: '12-20' },
          { id: 'seated_row', sets: 4, reps: '12-20' },
          { id: 'leg_curl', sets: 3, reps: '12-15', alt: ['romanian_deadlift'] },
          { id: 'leg_extension', sets: 3, reps: '12-15', alt: ['goblet_squat'] },
          { id: 'calf_raise', sets: 3, reps: '20-25' },
        ],
      },
      {
        title: { uk: 'Груди + ноги (ч. 2)', en: 'Chest + legs (part 2)' },
        exercises: [
          { id: 'machine_chest_press', sets: 4, reps: '12-20', alt: ['push_up'] },
          { id: 'pec_deck', sets: 3, reps: '12-15' },
          { id: 'lunge', sets: 4, reps: '12-15' },
          { id: 'hip_adduction', sets: 3, reps: '12-20' },
          { id: 'hip_abduction', sets: 3, reps: '12-20' },
        ],
      },
      {
        title: { uk: 'Прес + руки + кардіо', en: 'Abs + arms + cardio' },
        exercises: [
          { id: 'crunch', sets: 3, reps: 'max' },
          { id: 'machine_crunch', sets: 3, reps: 'max' },
          { id: 'bicep_curl', sets: 3, reps: '12' },
          { id: 'triceps_pushdown', sets: 3, reps: '12-20' },
          { id: 'lateral_raise', sets: 4, reps: '12-20', alt: ['rear_delt_fly'] },
          { id: 'cardio', sets: 1, reps: '25-30', unit: 'min' },
        ],
      },
    ],
  },
  {
    id: 'tpl_ppl',
    name: { uk: 'Push / Pull / Legs', en: 'Push / Pull / Legs' },
    description: {
      uk: '3 дні: жими, тяги й ноги. Класичний спліт для набору маси — можна крутити 3 або 6 днів на тиждень.',
      en: '3 days: pushes, pulls and legs. A classic muscle-building split — run it 3 or 6 days a week.',
    },
    days: [
      {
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
      {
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
      {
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
    ],
  },
];
