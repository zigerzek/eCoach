import type { AnimationSpec } from '../components/mannequin/model';
import type { CustomExercise, FitnessLevel, HealthIssue, Localized, LocalizedList, MuscleGroup } from '../types';
import { EXTRA_EXERCISES } from './exercisesExtra';
import { flatBench, midfootGuide, seat } from './scene';

export const EXERCISE_IDS = [
  // груди
  'bench_press', 'machine_chest_press', 'incline_press', 'incline_dumbbell_press', 'pec_deck', 'dips', 'push_up',
  // спина
  'lat_pulldown', 'pull_up', 'seated_row', 'bent_over_row', 'hyperextension', 'deadlift',
  // ноги
  'squat', 'hack_squat', 'goblet_squat', 'leg_press', 'lunge', 'bulgarian_split_squat',
  'leg_extension', 'leg_curl', 'romanian_deadlift', 'hip_adduction', 'hip_abduction',
  'calf_raise', 'seated_calf_raise',
  // плечі
  'overhead_press', 'lateral_raise', 'upright_row', 'rear_delt_fly',
  // руки
  'bicep_curl', 'preacher_curl', 'triceps_pushdown', 'french_press', 'wrist_curl',
  // прес і кардіо
  'crunch', 'machine_crunch', 'cardio',
] as const;
export type ExerciseId = (typeof EXERCISE_IDS)[number];

export interface Exercise {
  id: string;
  name: Localized;
  muscles: MuscleGroup[];
  category: 'compound' | 'isolation' | 'cardio';
  minLevel: FitnessLevel;
  contraindications: HealthIssue[];
  safeAlternativeId: ExerciseId | null;
  technique: LocalizedList;
  health: LocalizedList;
  /** Відсутня у власних вправ користувача */
  animation?: AnimationSpec;
  isCustom?: boolean;
}

export type BuiltInExercise = Exercise & { id: ExerciseId; animation: AnimationSpec };

/* ------------------------------------ база ------------------------------------ */

const BASE_EXERCISES = {
  bench_press: {
    id: 'bench_press',
    name: { uk: 'Жим штанги лежачи', en: 'Barbell bench press' },
    muscles: ['chest', 'triceps', 'shoulders'],
    category: 'compound', minLevel: 'beginner',
    contraindications: ['shoulders'], safeAlternativeId: 'machine_chest_press',
    technique: {
      uk: [
        'Лопатки зведені й опущені, у попереку природний прогин, сідниці на лаві.',
        'Стопи стоять повністю на підлозі, гриф над очима на старті.',
        'Опускайте гриф 2–3 с до нижньої частини грудей, лікті під кутом ~45° до корпусу.',
        'Видих — потужний жим угору над плечима, не відриваючи таз.',
      ],
      en: [
        'Retract and depress the shoulder blades, keep a natural arch, glutes on the bench.',
        'Feet flat on the floor, bar over the eyes at the start.',
        'Lower the bar for 2–3 s to the lower chest, elbows ~45° from the torso.',
        'Exhale and press up over the shoulders without lifting the hips.',
      ],
    },
    health: {
      uk: [
        'Розвиває силу грудних, трицепсів і передніх дельт, зміцнює кістки верхньої частини тіла.',
        'При проблемах з плечима — ризик імпінджменту: краще жим у тренажері з контрольованою траєкторією.',
        'При гіпертонії не затримуйте дихання і уникайте максимальних ваг.',
      ],
      en: [
        'Builds chest, triceps and front delt strength and supports upper-body bone density.',
        'With shoulder issues there is an impingement risk — a machine press is safer.',
        'With hypertension do not hold your breath and avoid maximal loads.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'ik', kneeSign: 1,
      poses: [
        { rootX: 0.1, rootY: 0.28, torso: -90, footX: 0.32, footY: 0.045, foot: 90, upperArm: 175, forearm: 180 },
        { rootX: 0.1, rootY: 0.28, torso: -90, footX: 0.32, footY: 0.045, foot: 90, upperArm: 80, forearm: 160 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.1 }],
      props: flatBench(-0.45, 0.2, 0.24),
      durationMs: 1600, holdMs: 300,
    },
  },

  machine_chest_press: {
    id: 'machine_chest_press',
    name: { uk: 'Жим від грудей у тренажері', en: 'Machine chest press' },
    muscles: ['chest', 'triceps', 'shoulders'],
    category: 'compound', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Налаштуйте сидіння: рукоятки на рівні середини грудей.',
        'Спина та лопатки притиснуті до спинки, стопи на підлозі.',
        'Видих — вижміть рукоятки вперед, не розгинаючи лікті до клацання.',
        'Повільно поверніться до відчуття легкого розтягнення грудей.',
      ],
      en: [
        'Adjust the seat so the handles are at mid-chest height.',
        'Back and shoulder blades against the pad, feet on the floor.',
        'Exhale and press forward without snapping the elbows into lockout.',
        'Return slowly until you feel a light chest stretch.',
      ],
    },
    health: {
      uk: [
        'Фіксована траєкторія знижує навантаження на стабілізатори плеча — підходить при травмах плечей.',
        'Спинка тренажера розвантажує поперек.',
        'Безпечний варіант для початківців: не потрібна страховка.',
      ],
      en: [
        'The fixed path reduces stress on shoulder stabilizers — suitable with shoulder issues.',
        'The backrest offloads the lower back.',
        'A safe option for beginners: no spotter required.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootX: -0.05, rootY: 0.3, torso: 190, neck: -5, thigh: 85, shin: 5, foot: 90, upperArm: -35, forearm: 90 },
        { rootX: -0.05, rootY: 0.3, torso: 190, neck: -5, thigh: 85, shin: 5, foot: 90, upperArm: 88, forearm: 90 },
      ],
      equipment: [{ type: 'handle' }],
      props: [
        ...seat(-0.17, 0.15, 0.27, 0),
        { kind: 'poly', points: [[-0.15, 0.27], [-0.1, 0.27], [-0.16, 0.64], [-0.21, 0.64]] },
      ],
      durationMs: 1400, holdMs: 250,
    },
  },

  incline_press: {
    id: 'incline_press',
    name: { uk: 'Жим штанги на похилій лаві', en: 'Incline barbell press' },
    muscles: ['chest', 'shoulders', 'triceps'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['shoulders'], safeAlternativeId: 'machine_chest_press',
    technique: {
      uk: [
        'Кут лави 30–45°: більший кут переносить навантаження на плечі.',
        'Лопатки зведені, стопи впираються в підлогу.',
        'Опускайте гриф до верхньої частини грудей, лікті трохи нижче грифа.',
        'Жміть угору й трохи назад — над плечовими суглобами.',
      ],
      en: [
        'Bench angle 30–45°: steeper angles shift work to the shoulders.',
        'Shoulder blades retracted, feet driving into the floor.',
        'Lower the bar to the upper chest, elbows slightly below the bar.',
        'Press up and slightly back — over the shoulder joints.',
      ],
    },
    health: {
      uk: [
        'Акцент на верхню частину грудних м’язів — покращує поставу при «округлених» плечах.',
        'Створює більше навантаження на плечовий суглоб, ніж горизонтальний жим.',
        'При болю в плечах замініть на жим у тренажері.',
      ],
      en: [
        'Emphasizes the upper chest — helps posture with rounded shoulders.',
        'Loads the shoulder joint more than a flat press.',
        'With shoulder pain switch to the machine press.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootX: 0.05, rootY: 0.3, torso: 230, thigh: 90, shin: 0, foot: 90, upperArm: 180, forearm: 180 },
        { rootX: 0.05, rootY: 0.3, torso: 230, thigh: 90, shin: 0, foot: 90, upperArm: 60, forearm: 165 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.1 }],
      props: [
        ...seat(-0.02, 0.2, 0.26, 0.06),
        { kind: 'poly', points: [[0.02, 0.265], [-0.28, 0.52], [-0.305, 0.49], [-0.005, 0.235]] },
      ],
      durationMs: 1600, holdMs: 300,
    },
  },

  pec_deck: {
    id: 'pec_deck',
    name: { uk: 'Зведення рук у тренажері «метелик»', en: 'Pec deck fly' },
    muscles: ['chest', 'shoulders'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: ['shoulders'], safeAlternativeId: 'machine_chest_press',
    technique: {
      uk: [
        'Сидіння таке, щоб плечі були на рівні рукояток, спина притиснута.',
        'Лікті трохи зігнуті й зафіксовані протягом усього руху.',
        'Зводьте руки перед грудьми, на секунду стисніть грудні м’язи.',
        'Повертайтесь повільно, не заводячи лікті за лінію плечей.',
      ],
      en: [
        'Set the seat so the shoulders are level with the handles, back against the pad.',
        'Keep the elbows slightly bent and fixed throughout.',
        'Bring the arms together in front of the chest and squeeze for a second.',
        'Return slowly without letting the elbows pass behind the shoulders.',
      ],
    },
    health: {
      uk: [
        'Ізолює грудні м’язи без навантаження на поперек.',
        'Надмірне розведення рук перевантажує передню капсулу плеча.',
        'Добре підходить для «доопрацювання» після базових жимів.',
      ],
      en: [
        'Isolates the chest without lower-back load.',
        'Overstretching at the back loads the front shoulder capsule.',
        'Good as a finisher after compound presses.',
      ],
    },
    animation: {
      view: 'front', anchor: 'hip', armMode: 'abs', legMode: 'fk', thighScale: 0.35,
      poses: [
        { rootY: 0.36, thigh: 12, shin: 3, foot: 120, upperArm: 90, forearm: 180, armScale: 1 },
        { rootY: 0.36, thigh: 12, shin: 3, foot: 120, upperArm: 90, forearm: 180, armScale: 0.3 },
      ],
      equipment: [{ type: 'handle' }],
      props: [
        { kind: 'poly', points: [[-0.1, 0.36], [0.1, 0.36], [0.1, 0.8], [-0.1, 0.8]] },
        ...seat(-0.16, 0.16, 0.34, 0),
      ],
      durationMs: 1300, holdMs: 400,
    },
  },

  dips: {
    id: 'dips',
    name: { uk: 'Віджимання на брусах', en: 'Parallel bar dips' },
    muscles: ['chest', 'triceps', 'shoulders'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['shoulders'], safeAlternativeId: 'triceps_pushdown',
    technique: {
      uk: [
        'Старт на прямих руках, плечі опущені від вух.',
        'Нахил корпусу вперед ~20–30° — акцент на груди; вертикально — на трицепс.',
        'Опускайтесь до кута в ліктях ~90°, не глибше.',
        'Видих — вижміться вгору, не «провалюючись» у плечах.',
      ],
      en: [
        'Start on straight arms, shoulders pulled down away from the ears.',
        'Lean forward ~20–30° for chest; stay upright for triceps.',
        'Lower until the elbows reach ~90°, not deeper.',
        'Exhale and press up without sinking into the shoulders.',
      ],
    },
    health: {
      uk: [
        'Потужна вправа з власною вагою для грудних і трицепсів.',
        'Глибоке опускання створює велике навантаження на передню частину плеча.',
        'При болю в плечах замініть на розгинання рук на блоці.',
      ],
      en: [
        'A powerful bodyweight exercise for chest and triceps.',
        'Deep dips put heavy stress on the front of the shoulder.',
        'With shoulder pain switch to triceps pushdowns.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'ik', legMode: 'fk', elbowSign: -1,
      poses: [
        { rootX: 0, rootY: 0.74, torso: 178, thigh: 20, shin: -60, foot: 30, handX: 0.03, handY: 0.74 },
        { rootX: -0.02, rootY: 0.6, torso: 158, thigh: 25, shin: -55, foot: 35, handX: 0.03, handY: 0.74 },
      ],
      equipment: [],
      props: [
        { kind: 'line', points: [[-0.12, 0.735], [0.18, 0.735]], width: 0.025 },
        { kind: 'line', points: [[0.16, 0.735], [0.16, 0]], width: 0.025 },
      ],
      durationMs: 1500, holdMs: 250,
    },
  },

  lat_pulldown: {
    id: 'lat_pulldown',
    name: { uk: 'Тяга вертикального блока', en: 'Lat pulldown' },
    muscles: ['back', 'biceps'],
    category: 'compound', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Стегна зафіксовані валиком, хват трохи ширший за плечі.',
        'Невеликий нахил назад (10–15°), груди вперед.',
        'Тягніть рукоять до верхньої частини грудей, ведучи лікті вниз до боків.',
        'Повільно поверніть руки вгору, відчуйте розтягнення найширших.',
      ],
      en: [
        'Thighs locked under the pad, grip slightly wider than shoulders.',
        'Lean back slightly (10–15°), chest up.',
        'Pull the bar to the upper chest, driving the elbows down to your sides.',
        'Return slowly and feel the lats stretch.',
      ],
    },
    health: {
      uk: [
        'Зміцнює м’язи спини, покращує поставу і стабільність плечей.',
        'Безпечна альтернатива підтягуванням для будь-якого рівня.',
        'Не тягніть за голову — це перевантажує плечові суглоби та шию.',
      ],
      en: [
        'Strengthens the back, improves posture and shoulder stability.',
        'A safe alternative to pull-ups at any level.',
        'Never pull behind the neck — it overloads the shoulders and neck.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'ik', legMode: 'fk', elbowSign: -1,
      poses: [
        { rootX: 0, rootY: 0.3, torso: 188, thigh: 88, shin: 5, foot: 90, handX: 0.03, handY: 0.93 },
        { rootX: 0, rootY: 0.3, torso: 198, thigh: 88, shin: 5, foot: 90, handX: 0.06, handY: 0.6 },
      ],
      equipment: [{ type: 'cable', anchor: [0.03, 1.2] }, { type: 'handle' }],
      props: [
        ...seat(-0.15, 0.15, 0.27, 0),
        { kind: 'poly', points: [[0.12, 0.38], [0.28, 0.38], [0.28, 0.35], [0.12, 0.35]] },
      ],
      durationMs: 1400, holdMs: 300,
    },
  },

  seated_row: {
    id: 'seated_row',
    name: { uk: 'Горизонтальна тяга блока', en: 'Seated cable row' },
    muscles: ['back', 'biceps'],
    category: 'compound', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Коліна трохи зігнуті, спина рівна, груди вперед.',
        'Тягніть рукоять до низу живота, зводячи лопатки.',
        'Корпус майже нерухомий: без розгойдування й ривків.',
        'Поверніть руки вперед під контролем, не округлюючи спину.',
      ],
      en: [
        'Knees slightly bent, back straight, chest up.',
        'Pull the handle to the lower abdomen, squeezing the shoulder blades.',
        'Keep the torso almost still: no swinging or jerking.',
        'Extend the arms under control without rounding the back.',
      ],
    },
    health: {
      uk: [
        'Зміцнює середину спини — протидіє сутулості від сидячої роботи.',
        'Опора на ноги розвантажує поперек порівняно з тягою в нахилі.',
        'Округлення спини з великою вагою може травмувати поперек.',
      ],
      en: [
        'Strengthens the mid-back — counters slouching from desk work.',
        'Leg support offloads the lower back compared to bent-over rows.',
        'Rounding the back with heavy weights can injure the lower back.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'ik', legMode: 'fk', elbowSign: -1, camX: 0.08,
      poses: [
        { rootX: 0, rootY: 0.27, torso: 168, thigh: 75, shin: 50, foot: 170, handX: 0.5, handY: 0.42 },
        { rootX: 0, rootY: 0.27, torso: 184, thigh: 75, shin: 50, foot: 170, handX: 0.1, handY: 0.4 },
      ],
      equipment: [{ type: 'cable', anchor: [0.62, 0.12] }, { type: 'handle' }],
      props: [
        ...flatBench(-0.22, 0.26, 0.24),
        { kind: 'poly', points: [[0.47, 0.22], [0.5, 0.22], [0.5, 0], [0.47, 0]] },
      ],
      durationMs: 1400, holdMs: 300,
    },
  },

  hyperextension: {
    id: 'hyperextension',
    name: { uk: 'Гіперекстензія', en: 'Back extension (45°)' },
    muscles: ['lowerBack', 'glutes', 'hamstrings'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: ['lower_back'], safeAlternativeId: 'leg_curl',
    technique: {
      uk: [
        'Валик під тазом (не під животом), п’яти впираються в упор.',
        'Руки схрещені на грудях, спина рівна протягом усього руху.',
        'Опускайтесь, згинаючись у тазостегнових суглобах, а не в попереку.',
        'Підніміться до прямої лінії тіла — без перерозгинання назад.',
      ],
      en: [
        'Pad under the hips (not the belly), heels against the support.',
        'Arms crossed on the chest, back straight throughout.',
        'Lower by hinging at the hips, not by rounding the lower back.',
        'Rise to a straight body line — no hyperextending backward.',
      ],
    },
    health: {
      uk: [
        'Зміцнює м’язи-розгиначі спини та сідниці — профілактика болю в попереку.',
        'При гострому болю чи грижі в попереку виконувати лише після дозволу лікаря.',
        'Перерозгинання у верхній точці стискає міжхребцеві диски.',
      ],
      en: [
        'Strengthens the spinal erectors and glutes — helps prevent lower-back pain.',
        'With acute pain or a disc herniation, only with a doctor’s approval.',
        'Hyperextending at the top compresses the spinal discs.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'rel', legMode: 'fk', camX: -0.02, camY: 0.05,
      poses: [
        { rootX: 0.05, rootY: 0.55, torso: 35, thigh: -45, shin: -45, foot: 45, upperArm: 20, forearm: 150 },
        { rootX: 0.05, rootY: 0.55, torso: 135, thigh: -45, shin: -45, foot: 45, upperArm: 20, forearm: 150 },
      ],
      equipment: [{ type: 'pad', at: 'ankle' }],
      props: [
        { kind: 'line', points: [[-0.36, 0.06], [0.1, 0.52]], width: 0.03 },
        { kind: 'line', points: [[-0.36, 0.06], [-0.36, 0]], width: 0.03 },
      ],
      durationMs: 1600, holdMs: 400,
    },
  },

  squat: {
    id: 'squat',
    name: { uk: 'Присідання зі штангою', en: 'Barbell back squat' },
    muscles: ['quads', 'glutes'],
    category: 'compound', minLevel: 'beginner',
    contraindications: ['lower_back', 'knees', 'scoliosis'], safeAlternativeId: 'leg_press',
    technique: {
      uk: [
        'Гриф на трапеціях, стопи на ширині плечей, носки трохи назовні.',
        'Гриф весь час над серединою стопи (зелена лінія), п’яти не відриваються.',
        'Таз назад і вниз, коліна йдуть у напрямку носків.',
        'Опускайтесь, доки таз не буде трохи нижче колін; спина нейтральна.',
        'Вставайте, тиснучи всією стопою, таз і плечі піднімаються разом.',
      ],
      en: [
        'Bar on the upper traps, feet shoulder-width, toes slightly out.',
        'Keep the bar over mid-foot (green line), heels down.',
        'Hips back and down, knees track over the toes.',
        'Descend until the hips are slightly below the knees; neutral spine.',
        'Drive up through the whole foot, hips and shoulders rising together.',
      ],
    },
    health: {
      uk: [
        'Базова вправа для ніг і сідниць, підвищує щільність кісток.',
        'Осьове навантаження на хребет: при проблемах з попереком і сколіозі — жим ногами.',
        'При болю в колінах зменште глибину або замініть на жим ногами.',
      ],
      en: [
        'A foundational leg and glute exercise that improves bone density.',
        'Axial spinal loading: with lower-back issues or scoliosis use the leg press.',
        'With knee pain reduce depth or switch to the leg press.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'ik', legMode: 'fk', elbowSign: 1,
      poses: [
        { rootX: 0, rootY: 0.045, shin: -2, thigh: -3, torso: 171.4, neck: -3 },
        { rootX: 0, rootY: 0.045, shin: -22.3, thigh: 48.5, torso: 149.5, neck: -10 },
        { rootX: 0, rootY: 0.045, shin: -35, thigh: 100, torso: 147, neck: -12 },
      ],
      equipment: [{ type: 'barbell', at: 'back', plateR: 0.125 }],
      props: [midfootGuide],
      durationMs: 1600, holdMs: 250,
    },
  },

  leg_press: {
    id: 'leg_press',
    name: { uk: 'Жим ногами в тренажері', en: 'Leg press' },
    muscles: ['quads', 'glutes'],
    category: 'compound', minLevel: 'beginner',
    contraindications: ['hypertension'], safeAlternativeId: 'leg_extension',
    technique: {
      uk: [
        'Поперек і таз щільно притиснуті до спинки — не відривайте їх унизу.',
        'Стопи на ширині плечей посередині платформи.',
        'Опускайте платформу до кута в колінах ~90°.',
        'Вижимайте п’ятами, не випрямляючи коліна до кінця.',
      ],
      en: [
        'Lower back and hips pressed into the pad — do not let them lift at the bottom.',
        'Feet shoulder-width in the middle of the platform.',
        'Lower the sled until the knees reach ~90°.',
        'Press through the heels without fully locking the knees.',
      ],
    },
    health: {
      uk: [
        'Навантажує ноги без осьового тиску на хребет — альтернатива присіданням.',
        'Положення лежачи з ногами вгору підвищує тиск: при гіпертонії обережно.',
        'Повне розгинання колін з великою вагою небезпечне для суглобів.',
      ],
      en: [
        'Loads the legs without axial spinal pressure — an alternative to squats.',
        'The reclined, legs-up position raises blood pressure: caution with hypertension.',
        'Locking the knees under heavy load is dangerous for the joints.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'ik', kneeSign: 1, camX: -0.02,
      poses: [
        { rootX: -0.05, rootY: 0.22, torso: 240, foot: 225, footX: 0.134, footY: 0.404, upperArm: 60, forearm: 100 },
        { rootX: -0.05, rootY: 0.22, torso: 240, foot: 225, footX: 0.282, footY: 0.552, upperArm: 60, forearm: 100 },
      ],
      equipment: [{ type: 'footPlate', length: 0.32 }],
      props: [
        { kind: 'poly', points: [[-0.072, 0.181], [-0.392, 0.366], [-0.41, 0.336], [-0.09, 0.151]] },
        { kind: 'line', points: [[-0.1, 0.15], [-0.1, 0]], width: 0.025 },
        { kind: 'line', points: [[0.12, 0.25], [0.46, 0.59]], width: 0.02 },
        { kind: 'line', points: [[0.12, 0.25], [0.12, 0]], width: 0.025 },
      ],
      durationMs: 1500, holdMs: 250,
    },
  },

  leg_extension: {
    id: 'leg_extension',
    name: { uk: 'Розгинання ніг у тренажері', en: 'Leg extension' },
    muscles: ['quads'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: ['knees'], safeAlternativeId: 'leg_curl',
    technique: {
      uk: [
        'Вісь тренажера на рівні колінного суглоба, валик над щиколотками.',
        'Тримайтесь за рукоятки, таз притиснутий до сидіння.',
        'Розгинайте ноги до майже прямих, на секунду затримайтесь.',
        'Опускайте повільно, без ривків і «кидання» ваги.',
      ],
      en: [
        'Machine axis level with the knee joint, pad above the ankles.',
        'Hold the handles, hips pressed into the seat.',
        'Extend to almost straight legs and pause for a second.',
        'Lower slowly, without jerking or dropping the weight.',
      ],
    },
    health: {
      uk: [
        'Ізольовано зміцнює квадрицепс — стабілізатор колінного суглоба.',
        'Створює зсувне навантаження на коліно: при болю в колінах — згинання ніг.',
        'Легкі ваги й часткова амплітуда використовуються в реабілітації лише за призначенням.',
      ],
      en: [
        'Isolates the quads — key stabilizers of the knee joint.',
        'Creates shear stress on the knee: with knee pain use leg curls instead.',
        'Light loads and partial range are used in rehab only when prescribed.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootX: 0, rootY: 0.42, torso: 185, thigh: 88, shin: -5, foot: 85, upperArm: 10, forearm: 40 },
        { rootX: 0, rootY: 0.42, torso: 185, thigh: 88, shin: 85, foot: 175, upperArm: 10, forearm: 40 },
      ],
      equipment: [{ type: 'pad', at: 'ankle' }],
      props: [
        ...seat(-0.12, 0.27, 0.39, 0.07),
        { kind: 'poly', points: [[-0.12, 0.39], [-0.07, 0.39], [-0.1, 0.76], [-0.15, 0.76]] },
      ],
      durationMs: 1300, holdMs: 400,
    },
  },

  leg_curl: {
    id: 'leg_curl',
    name: { uk: 'Згинання ніг лежачи', en: 'Lying leg curl' },
    muscles: ['hamstrings'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Ляжте так, щоб коліна були трохи за краєм лави, валик над п’ятами.',
        'Таз притиснутий до лави — не піднімайте його під час згинання.',
        'Згинайте ноги, підтягуючи п’яти до сідниць.',
        'Повільно опускайте, не випрямляючи коліна різко.',
      ],
      en: [
        'Lie with the knees just past the bench edge, pad above the heels.',
        'Hips pressed into the bench — do not lift them while curling.',
        'Curl the heels toward the glutes.',
        'Lower slowly without snapping the knees straight.',
      ],
    },
    health: {
      uk: [
        'Зміцнює задню поверхню стегна — баланс із квадрицепсом захищає коліна.',
        'Мінімальне навантаження на хребет — підходить при проблемах із попереком.',
        'Знижує ризик розтягнення біцепса стегна при бігу.',
      ],
      en: [
        'Strengthens the hamstrings — balance with the quads protects the knees.',
        'Minimal spinal load — suitable with lower-back issues.',
        'Reduces the risk of hamstring strains when running.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootX: 0.05, rootY: 0.31, torso: 90, neck: 10, thigh: -90, shin: -90, foot: 0, upperArm: 30, forearm: 90 },
        { rootX: 0.05, rootY: 0.31, torso: 90, neck: 10, thigh: -90, shin: -198, foot: -108, upperArm: 30, forearm: 90 },
      ],
      equipment: [{ type: 'pad', at: 'ankle' }],
      props: flatBench(-0.3, 0.45, 0.27),
      durationMs: 1300, holdMs: 350,
    },
  },

  romanian_deadlift: {
    id: 'romanian_deadlift',
    name: { uk: 'Румунська тяга', en: 'Romanian deadlift' },
    muscles: ['hamstrings', 'glutes', 'lowerBack'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['lower_back', 'scoliosis'], safeAlternativeId: 'hyperextension',
    technique: {
      uk: [
        'Стопи на ширині таза, коліна злегка зігнуті й зафіксовані.',
        'Відводьте таз назад, гриф ковзає вздовж ніг над серединою стопи.',
        'Спина рівна, лопатки зведені — опускайтесь до середини гомілки.',
        'Підніміться, подаючи таз уперед і напружуючи сідниці.',
      ],
      en: [
        'Feet hip-width, knees slightly bent and locked in place.',
        'Push the hips back, bar sliding along the legs over mid-foot.',
        'Flat back, shoulder blades set — lower to mid-shin.',
        'Stand up by driving the hips forward and squeezing the glutes.',
      ],
    },
    health: {
      uk: [
        'Розвиває задню поверхню стегна і сідниці, навчає правильному нахилу.',
        'Високе навантаження на поперек: при його проблемах чи сколіозі — гіперекстензія.',
        'Округлення спини з вагою — головна причина травм.',
      ],
      en: [
        'Builds hamstrings and glutes and teaches a proper hip hinge.',
        'High lower-back load: with back issues or scoliosis use back extensions.',
        'Rounding the back under load is the main cause of injury.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'ik', legMode: 'fk', elbowSign: -1,
      poses: [
        { rootX: 0, rootY: 0.045, shin: 0, thigh: 0, torso: 180, handX: 0.03, handY: 0.52 },
        { rootX: 0, rootY: 0.045, shin: -12, thigh: 45, torso: 110, neck: -15, handX: 0.07, handY: 0.27 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.1 }],
      props: [midfootGuide],
      durationMs: 1800, holdMs: 300,
    },
  },

  calf_raise: {
    id: 'calf_raise',
    name: { uk: 'Підйом на носки з гантелями', en: 'Standing calf raise' },
    muscles: ['calves'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Стопи на ширині таза, вага розподілена на передню частину стопи.',
        'Підніміться максимально високо на носки, затримайтесь на 1 с.',
        'Опускайтесь повільно, не «падаючи» на п’яти.',
        'Коліна прямі, але не заблоковані; корпус рівний.',
      ],
      en: [
        'Feet hip-width, weight over the balls of the feet.',
        'Rise as high as possible onto the toes and hold for 1 s.',
        'Lower slowly without dropping onto the heels.',
        'Knees straight but not locked; torso upright.',
      ],
    },
    health: {
      uk: [
        'Зміцнює литкові м’язи й ахіллове сухожилля, покращує стабільність гомілкостопу.',
        'Литки — «другий насос»: вправа покращує венозний відтік із ніг.',
        'Безпечна для спини й колін.',
      ],
      en: [
        'Strengthens the calves and Achilles tendon and improves ankle stability.',
        'Calves act as a “second heart”: the exercise improves venous return.',
        'Safe for the back and knees.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootX: 0, rootY: 0.045, foot: 75 },
        { rootX: 0.04, rootY: 0.11, foot: 40 },
      ],
      equipment: [{ type: 'dumbbell' }],
      props: [],
      durationMs: 900, holdMs: 500,
    },
  },

  lateral_raise: {
    id: 'lateral_raise',
    name: { uk: 'Махи гантелями в сторони', en: 'Dumbbell lateral raise' },
    muscles: ['shoulders'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: ['shoulders'], safeAlternativeId: 'rear_delt_fly',
    technique: {
      uk: [
        'Стоячи, корпус трохи нахилений уперед, лікті ледь зігнуті.',
        'Піднімайте руки через сторони до рівня плечей, не вище.',
        'Ведіть рух ліктями, кисті не вище ліктів.',
        'Опускайте повільно, без розгойдування корпусом.',
      ],
      en: [
        'Standing, torso slightly forward, elbows softly bent.',
        'Raise the arms out to the sides up to shoulder height, not higher.',
        'Lead with the elbows, hands not higher than the elbows.',
        'Lower slowly without swinging the body.',
      ],
    },
    health: {
      uk: [
        'Розвиває середні дельти — ширші й стабільніші плечі.',
        'Підйом вище плечей або з розвернутими вниз кистями провокує імпінджмент.',
        'При болю в плечах — задня дельта в тренажері з легкою вагою.',
      ],
      en: [
        'Builds the side delts — broader, more stable shoulders.',
        'Raising above shoulder height or with thumbs down can cause impingement.',
        'With shoulder pain use the light reverse pec deck instead.',
      ],
    },
    animation: {
      view: 'front', anchor: 'ankle', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootY: 0.045, foot: 150, shin: 3, thigh: 3, upperArm: 10, forearm: 14 },
        { rootY: 0.045, foot: 150, shin: 3, thigh: 3, upperArm: 88, forearm: 96 },
      ],
      equipment: [{ type: 'dumbbell' }],
      props: [],
      durationMs: 1200, holdMs: 350,
    },
  },

  rear_delt_fly: {
    id: 'rear_delt_fly',
    name: { uk: 'Задня дельта в тренажері «метелик»', en: 'Reverse pec deck' },
    muscles: ['shoulders', 'back'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Сядьте обличчям до тренажера, груди притиснуті до спинки.',
        'Руки прямі на рівні плечей, лікті ледь зігнуті.',
        'Розводьте руки в сторони, зводячи лопатки в кінці руху.',
        'Повертайтесь повільно, не втрачаючи напруги.',
      ],
      en: [
        'Sit facing the machine, chest against the pad.',
        'Arms straight at shoulder height, elbows soft.',
        'Open the arms to the sides, squeezing the shoulder blades at the end.',
        'Return slowly while keeping tension.',
      ],
    },
    health: {
      uk: [
        'Зміцнює задні дельти та м’язи між лопатками — профілактика сутулості.',
        'Балансує розвиток плечей після жимових вправ, знижує ризик травм.',
        'Опора грудьми розвантажує поперек.',
      ],
      en: [
        'Strengthens the rear delts and mid-back — helps prevent slouching.',
        'Balances shoulder development after pressing, reducing injury risk.',
        'Chest support offloads the lower back.',
      ],
    },
    animation: {
      view: 'front', anchor: 'hip', armMode: 'abs', legMode: 'fk', thighScale: 0.35,
      poses: [
        { rootY: 0.36, thigh: 12, shin: 3, foot: 120, upperArm: 90, forearm: 90, armScale: 0.3 },
        { rootY: 0.36, thigh: 12, shin: 3, foot: 120, upperArm: 90, forearm: 92, armScale: 1 },
      ],
      equipment: [{ type: 'handle' }],
      props: seat(-0.16, 0.16, 0.34, 0),
      durationMs: 1200, holdMs: 400,
    },
  },

  bicep_curl: {
    id: 'bicep_curl',
    name: { uk: 'Згинання рук з гантелями', en: 'Dumbbell biceps curl' },
    muscles: ['biceps', 'forearms'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Стоячи, лікті притиснуті до боків і нерухомі.',
        'Згинайте руки, розвертаючи долоні вгору (супінація).',
        'Без розгойдування корпусом і поштовхів спиною.',
        'Опускайте повільно до майже прямих рук.',
      ],
      en: [
        'Standing, elbows pinned to the sides and still.',
        'Curl up while turning the palms up (supination).',
        'No swinging of the torso or back.',
        'Lower slowly to almost straight arms.',
      ],
    },
    health: {
      uk: [
        'Зміцнює біцепс і передпліччя — сила хвату в побуті.',
        'Розгойдування з великою вагою перевантажує поперек.',
        'Безпечна вправа для більшості обмежень.',
      ],
      en: [
        'Strengthens the biceps and forearms — everyday grip strength.',
        'Swinging heavy weights overloads the lower back.',
        'Safe for most limitations.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'abs', legMode: 'fk',
      poses: [
        { upperArm: 2, forearm: 5 },
        { upperArm: 8, forearm: 150 },
      ],
      equipment: [{ type: 'dumbbell' }],
      props: [],
      durationMs: 1100, holdMs: 300,
    },
  },

  triceps_pushdown: {
    id: 'triceps_pushdown',
    name: { uk: 'Розгинання рук на блоці', en: 'Triceps cable pushdown' },
    muscles: ['triceps'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Стоячи перед блоком, легкий нахил корпусу вперед.',
        'Лікті притиснуті до боків — рухаються лише передпліччя.',
        'Розгинайте руки до повного випрямлення, напружте трицепс.',
        'Повертайте рукоять повільно до рівня грудей.',
      ],
      en: [
        'Stand facing the cable, slight forward lean.',
        'Elbows pinned to the sides — only the forearms move.',
        'Extend the arms fully and squeeze the triceps.',
        'Return the handle slowly to chest level.',
      ],
    },
    health: {
      uk: [
        'Зміцнює трицепс без навантаження на плечовий суглоб.',
        'Безпечна альтернатива брусам при проблемах з плечима.',
        'Не відводьте лікті вперед — це перевантажує плечі.',
      ],
      en: [
        'Strengthens the triceps without loading the shoulder joint.',
        'A safe alternative to dips with shoulder issues.',
        'Do not let the elbows drift forward — it overloads the shoulders.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'abs', legMode: 'fk',
      poses: [
        { shin: -5, thigh: 5, torso: 172, upperArm: -3, forearm: 145 },
        { shin: -5, thigh: 5, torso: 172, upperArm: -3, forearm: 5 },
      ],
      equipment: [{ type: 'cable', anchor: [0.22, 1.2] }, { type: 'handle' }],
      props: [],
      durationMs: 1100, holdMs: 300,
    },
  },

  wrist_curl: {
    id: 'wrist_curl',
    name: { uk: 'Згинання кистей сидячи', en: 'Seated wrist curl' },
    muscles: ['forearms'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Сидячи, передпліччя лежать на стегнах, кисті звисають за коліна.',
        'Долоні дивляться вгору, гантель у пальцях.',
        'Згинайте кисті вгору лише за рахунок передпліч.',
        'Опускайте повільно, дозволяючи гантелі скотитися до пальців.',
      ],
      en: [
        'Seated, forearms resting on the thighs, hands past the knees.',
        'Palms up, dumbbell in the fingers.',
        'Curl the wrists up using only the forearms.',
        'Lower slowly, letting the dumbbell roll to the fingers.',
      ],
    },
    health: {
      uk: [
        'Зміцнює хват і передпліччя — профілактика «ліктя гольфіста».',
        'Невеликі ваги: зв’язки зап’ястя чутливі до перевантаження.',
        'При тунельному синдромі — лише після консультації лікаря.',
      ],
      en: [
        'Strengthens grip and forearms — helps prevent “golfer’s elbow”.',
        'Use light weights: wrist ligaments are sensitive to overload.',
        'With carpal tunnel syndrome — only after medical advice.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'ik', legMode: 'fk', elbowSign: -1, showHand: true,
      poses: [
        { rootX: 0, rootY: 0.32, torso: 150, neck: 10, thigh: 85, shin: 0, foot: 90, handX: 0.27, handY: 0.37, hand: 40 },
        { rootX: 0, rootY: 0.32, torso: 150, neck: 10, thigh: 85, shin: 0, foot: 90, handX: 0.27, handY: 0.37, hand: 140 },
      ],
      equipment: [{ type: 'dumbbell' }],
      props: seat(-0.15, 0.15, 0.29, 0),
      durationMs: 900, holdMs: 300,
    },
  },

  crunch: {
    id: 'crunch',
    name: { uk: 'Скручування на прес', en: 'Crunch' },
    muscles: ['abs'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: ['lower_back'], safeAlternativeId: null,
    technique: {
      uk: [
        'Лежачи на спині, коліна зігнуті, стопи на підлозі.',
        'Руки схрещені на грудях або біля скронь (не тягніть голову).',
        'Видих — підніміть лопатки від підлоги, скручуючи ребра до таза.',
        'Поперек весь час притиснутий до підлоги, опускайтесь повільно.',
      ],
      en: [
        'Lie on your back, knees bent, feet on the floor.',
        'Arms crossed on the chest or at the temples (do not pull the head).',
        'Exhale and lift the shoulder blades, curling the ribs toward the pelvis.',
        'Keep the lower back on the floor and lower slowly.',
      ],
    },
    health: {
      uk: [
        'Зміцнює прямий м’яз живота, покращує контроль корпусу.',
        'Повторювані згинання хребта небажані при проблемах із попереком.',
        'Не тягніть голову руками — це перевантажує шию.',
      ],
      en: [
        'Strengthens the rectus abdominis and improves trunk control.',
        'Repeated spinal flexion is not advised with lower-back issues.',
        'Never pull the head with the hands — it strains the neck.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'rel', legMode: 'fk', camX: 0.05,
      poses: [
        { rootX: 0.05, rootY: 0.07, torso: -90, neck: 0, thigh: 135, shin: 40, foot: 90, upperArm: 20, forearm: 150 },
        { rootX: 0.05, rootY: 0.07, torso: -114, neck: -20, thigh: 135, shin: 40, foot: 90, upperArm: 20, forearm: 150 },
      ],
      equipment: [],
      props: [],
      durationMs: 1000, holdMs: 400,
    },
  },
} satisfies Record<string, BuiltInExercise>;

export const EXERCISES = { ...BASE_EXERCISES, ...EXTRA_EXERCISES } as Record<ExerciseId, BuiltInExercise>;

export const EXERCISE_LIST: BuiltInExercise[] = EXERCISE_IDS.map((id) => EXERCISES[id]).filter(Boolean);

if (__DEV__) {
  const missing = EXERCISE_IDS.filter((id) => !EXERCISES[id]);
  if (missing.length) console.warn('[exercises] missing definitions:', missing);
}

export function getExercise(id: string): Exercise | undefined {
  return (EXERCISES as Record<string, Exercise>)[id];
}

/** Власна вправа → загальний формат (без анімації, з нотатками як «технікою») */
export function customToExercise(c: CustomExercise): Exercise {
  const notes = c.notes ? [c.notes] : [];
  return {
    id: c.id,
    name: { uk: c.name, en: c.name },
    muscles: c.muscles,
    category: 'isolation',
    minLevel: 'beginner',
    contraindications: [],
    safeAlternativeId: null,
    technique: { uk: notes, en: notes },
    health: { uk: [], en: [] },
    isCustom: true,
  };
}
