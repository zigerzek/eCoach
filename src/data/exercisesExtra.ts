import type { BuiltInExercise } from './exercises';
import { flatBench, midfootGuide, seat } from './scene';

/**
 * Розширена база вправ (програми Upper/Lower, «Для дівчат», Push/Pull/Legs).
 * Пози задано так само, як у exercises.ts: кути сегментів у градусах, dir(θ) = (sin θ, −cos θ).
 */
export const EXTRA_EXERCISES = {
  incline_dumbbell_press: {
    id: 'incline_dumbbell_press',
    name: { uk: 'Жим гантелей на похилій лаві 45°', en: 'Incline dumbbell press (45°)' },
    muscles: ['chest', 'shoulders', 'triceps'],
    category: 'compound', minLevel: 'beginner',
    contraindications: ['shoulders'], safeAlternativeId: 'machine_chest_press',
    technique: {
      uk: [
        'Лава 30–45°, лопатки зведені, стопи впираються в підлогу.',
        'Опускайте гантелі до рівня верхньої частини грудей, лікті ~45° до корпусу.',
        'Видих — вижміть угору, трохи зводячи гантелі над плечима.',
        'Не стукайте гантелями вгорі та не розслабляйте плечі внизу.',
      ],
      en: [
        'Bench at 30–45°, shoulder blades retracted, feet driving into the floor.',
        'Lower the dumbbells to upper-chest level, elbows ~45° from the torso.',
        'Exhale and press up, bringing the dumbbells slightly together over the shoulders.',
        'Do not clash the dumbbells at the top or relax the shoulders at the bottom.',
      ],
    },
    health: {
      uk: [
        'Гантелі дають природну траєкторію для кожної руки — менше навантаження на плечі, ніж зі штангою.',
        'Вирівнює дисбаланс сили між лівою та правою стороною.',
        'При болю в плечах — жим у тренажері.',
      ],
      en: [
        'Dumbbells allow a natural path for each arm — less shoulder stress than a barbell.',
        'Evens out strength imbalances between the left and right side.',
        'With shoulder pain use the machine press.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootX: 0.05, rootY: 0.3, torso: 230, thigh: 90, shin: 0, foot: 90, upperArm: 180, forearm: 180 },
        { rootX: 0.05, rootY: 0.3, torso: 230, thigh: 90, shin: 0, foot: 90, upperArm: 60, forearm: 165 },
      ],
      equipment: [{ type: 'dumbbell' }],
      props: [
        ...seat(-0.02, 0.2, 0.26, 0.06),
        { kind: 'poly', points: [[0.02, 0.265], [-0.28, 0.52], [-0.305, 0.49], [-0.005, 0.235]] },
      ],
      durationMs: 1500, holdMs: 300,
    },
  },

  push_up: {
    id: 'push_up',
    name: { uk: 'Віджимання від підлоги', en: 'Push-up' },
    muscles: ['chest', 'triceps', 'shoulders'],
    category: 'compound', minLevel: 'beginner',
    contraindications: ['shoulders'], safeAlternativeId: 'machine_chest_press',
    technique: {
      uk: [
        'Долоні трохи ширше плечей, тіло — пряма лінія від п’ят до голови.',
        'Напружте прес і сідниці: таз не провисає й не задирається.',
        'Опускайтесь, доки груди майже не торкнуться підлоги, лікті ~45° до корпусу.',
        'Видих — вижміться, повністю випрямляючи руки. Легший варіант — з колін.',
      ],
      en: [
        'Hands slightly wider than shoulders, body in a straight line from heels to head.',
        'Brace the abs and glutes: hips neither sag nor pike.',
        'Lower until the chest almost touches the floor, elbows ~45° from the torso.',
        'Exhale and push up to straight arms. Easier option — from the knees.',
      ],
    },
    health: {
      uk: [
        'Розвиває груди, трицепс і м’язи кору без обладнання.',
        'Зміцнює стабілізатори лопаток — корисно для постави.',
        'При болю в зап’ястях віджимайтесь на кулаках або упорах.',
      ],
      en: [
        'Builds chest, triceps and core with no equipment.',
        'Strengthens shoulder-blade stabilizers — good for posture.',
        'With wrist pain push up on fists or push-up handles.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'ik', legMode: 'fk', elbowSign: -1, camX: 0.07,
      poses: [
        { rootX: -0.35, rootY: 0.06, shin: -68, thigh: -68, torso: 112, foot: 60, handX: 0.4, handY: 0.02 },
        { rootX: -0.35, rootY: 0.06, shin: -81, thigh: -81, torso: 99, foot: 60, handX: 0.4, handY: 0.02 },
      ],
      equipment: [],
      props: [],
      durationMs: 1200, holdMs: 250,
    },
  },

  pull_up: {
    id: 'pull_up',
    name: { uk: 'Підтягування (з вагою)', en: 'Pull-up (weighted)' },
    muscles: ['back', 'biceps'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['shoulders'], safeAlternativeId: 'lat_pulldown',
    technique: {
      uk: [
        'Хват трохи ширший за плечі, старт із повного вису з активними лопатками.',
        'Тягніться грудьми до перекладини, ведучи лікті вниз до ребер.',
        'Підборіддя вище перекладини — без ривків ногами й розгойдування.',
        'Опускайтесь під контролем до прямих рук. Вагу додавайте поясом лише після 10+ чистих повторень.',
      ],
      en: [
        'Grip slightly wider than shoulders, start from a full hang with active shoulder blades.',
        'Pull your chest toward the bar, driving the elbows down to the ribs.',
        'Chin over the bar — no kipping or swinging.',
        'Lower under control to straight arms. Add weight with a belt only after 10+ clean reps.',
      ],
    },
    health: {
      uk: [
        'Одна з найкращих вправ для ширини спини та сили хвату.',
        'Повний вис розвантажує хребет, але навантажує плечові суглоби.',
        'При болю в плечах — тяга вертикального блока.',
      ],
      en: [
        'One of the best exercises for back width and grip strength.',
        'A full hang decompresses the spine but loads the shoulder joints.',
        'With shoulder pain use the lat pulldown.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'ik', legMode: 'fk', elbowSign: -1,
      poses: [
        { rootX: -0.01, rootY: 0.53, torso: 182, thigh: 15, shin: -55, foot: 30, handX: 0.03, handY: 1.15 },
        { rootX: -0.01, rootY: 0.72, torso: 188, thigh: 15, shin: -55, foot: 30, handX: 0.03, handY: 1.15 },
      ],
      equipment: [],
      props: [{ kind: 'line', points: [[-0.15, 1.15], [0.22, 1.15]], width: 0.02 }],
      durationMs: 1400, holdMs: 300,
    },
  },

  bent_over_row: {
    id: 'bent_over_row',
    name: { uk: 'Тяга штанги в нахилі', en: 'Barbell bent-over row' },
    muscles: ['back', 'biceps', 'lowerBack'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['lower_back', 'scoliosis'], safeAlternativeId: 'seated_row',
    technique: {
      uk: [
        'Нахил корпусу ~45°, коліна злегка зігнуті, спина рівна.',
        'Тягніть гриф до низу живота, зводячи лопатки.',
        'Корпус нерухомий: не випрямляйтесь під час тяги.',
        'Можна виконувати з гантелями — так легше утримати спину.',
      ],
      en: [
        'Torso bent ~45°, knees slightly bent, back flat.',
        'Pull the bar to the lower abdomen, squeezing the shoulder blades.',
        'Keep the torso still: do not stand up during the pull.',
        'Can be done with dumbbells — easier to keep the back neutral.',
      ],
    },
    health: {
      uk: [
        'Розвиває товщину спини та задні дельти.',
        'Статичне навантаження на поперек: при його проблемах — горизонтальна тяга в тренажері.',
        'Округлення спини з вагою — головний ризик травми.',
      ],
      en: [
        'Builds back thickness and rear delts.',
        'Static lower-back load: with back issues use the seated cable row.',
        'Rounding the back under load is the main injury risk.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'ik', legMode: 'fk', elbowSign: -1,
      poses: [
        { shin: -12, thigh: 50, torso: 115, neck: -20, handX: 0.13, handY: 0.26 },
        { shin: -12, thigh: 50, torso: 115, neck: -20, handX: 0.0, handY: 0.42 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.1 }],
      props: [],
      durationMs: 1100, holdMs: 300,
    },
  },

  deadlift: {
    id: 'deadlift',
    name: { uk: 'Станова тяга (класична)', en: 'Conventional deadlift' },
    muscles: ['glutes', 'hamstrings', 'back', 'lowerBack'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['lower_back', 'scoliosis', 'hypertension'], safeAlternativeId: 'romanian_deadlift',
    technique: {
      uk: [
        'Гриф над серединою стопи, хват трохи ширший за ноги, гомілки торкаються грифа.',
        'Спина рівна, груди вперед, плечі трохи попереду грифа.',
        'Тисніть ногами в підлогу: гриф іде вертикально вздовж ніг (зелена лінія).',
        'Вгорі — таз уперед без відхилення назад; опускайте тим самим шляхом.',
      ],
      en: [
        'Bar over mid-foot, grip just outside the legs, shins touching the bar.',
        'Flat back, chest up, shoulders slightly in front of the bar.',
        'Push the floor away: the bar travels vertically along the legs (green line).',
        'At the top drive the hips forward without leaning back; lower along the same path.',
      ],
    },
    health: {
      uk: [
        'Розвиває всю задню поверхню тіла та силу хвату, підвищує щільність кісток.',
        'Дуже високе навантаження на хребет і тиск: при проблемах з попереком, сколіозі чи гіпертонії — не виконувати.',
        'Техніку краще ставити з тренером на легкій вазі.',
      ],
      en: [
        'Develops the entire posterior chain and grip, improves bone density.',
        'Very high spinal load and blood pressure: avoid with back issues, scoliosis or hypertension.',
        'Learn the technique with a coach using light weights.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'ik', legMode: 'fk', elbowSign: -1,
      poses: [
        { shin: -15, thigh: 85, torso: 115, neck: -15, handX: 0.04, handY: 0.125 },
        { shin: 0, thigh: 0, torso: 180, neck: 0, handX: 0.03, handY: 0.51 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.125 }],
      props: [midfootGuide],
      durationMs: 1800, holdMs: 350,
    },
  },

  hack_squat: {
    id: 'hack_squat',
    name: { uk: 'Гак-присідання / присідання в тренажері', en: 'Hack squat (machine squat)' },
    muscles: ['quads', 'glutes'],
    category: 'compound', minLevel: 'beginner',
    contraindications: ['knees'], safeAlternativeId: 'leg_press',
    technique: {
      uk: [
        'Спина й таз щільно притиснуті до спинки, плечі під валиками.',
        'Стопи на ширині плечей посередині платформи.',
        'Опускайтесь до паралелі стегон з платформою, коліна в напрямку носків.',
        'Вставайте, тиснучи всією стопою, не розгинаючи коліна до клацання.',
      ],
      en: [
        'Back and hips pressed into the pad, shoulders under the rollers.',
        'Feet shoulder-width in the middle of the platform.',
        'Descend until the thighs are parallel to the platform, knees tracking the toes.',
        'Stand up through the whole foot without snapping the knees into lockout.',
      ],
    },
    health: {
      uk: [
        'Акцент на квадрицепс із мінімальним навантаженням на поперек.',
        'Фіксована траєкторія — безпечніше для початківців, ніж штанга.',
        'При болю в колінах зменште амплітуду або оберіть жим ногами.',
      ],
      en: [
        'Quad-focused with minimal lower-back load.',
        'Fixed path — safer for beginners than a barbell.',
        'With knee pain shorten the range or choose the leg press.',
      ],
    },
    animation: {
      // Спина лежить на санях, що їздять уздовж похилої рами (кут корпусу сталий)
      view: 'side', anchor: 'hip', armMode: 'rel', legMode: 'ik', kneeSign: 1,
      poses: [
        { rootX: 0.02, rootY: 0.52, torso: 200, footX: 0.12, footY: 0.045, foot: 85, upperArm: 25, forearm: 165 },
        { rootX: 0.095, rootY: 0.313, torso: 200, footX: 0.12, footY: 0.045, foot: 85, upperArm: 25, forearm: 165 },
      ],
      equipment: [],
      props: [
        { kind: 'line', points: [[0.06, 0.25], [-0.15, 0.83]], width: 0.03 },
        { kind: 'line', points: [[0.06, 0.25], [0.06, 0]], width: 0.025 },
        { kind: 'poly', points: [[0.0, 0.04], [0.26, 0.04], [0.26, 0], [0.0, 0]] },
      ],
      durationMs: 1500, holdMs: 250,
    },
  },

  goblet_squat: {
    id: 'goblet_squat',
    name: { uk: 'Присідання з гантеллю (гоблет)', en: 'Goblet squat' },
    muscles: ['quads', 'glutes'],
    category: 'compound', minLevel: 'beginner',
    contraindications: ['knees'], safeAlternativeId: 'leg_press',
    technique: {
      uk: [
        'Тримайте гантель вертикально біля грудей, лікті вниз.',
        'Стопи трохи ширше плечей, носки назовні.',
        'Опускайтесь між колінами, корпус максимально вертикальний.',
        'Вставайте, тиснучи п’ятами, коліна не завалюються всередину.',
      ],
      en: [
        'Hold the dumbbell vertically at the chest, elbows down.',
        'Feet slightly wider than shoulders, toes out.',
        'Sit down between the knees, torso as upright as possible.',
        'Drive up through the heels, knees not caving in.',
      ],
    },
    health: {
      uk: [
        'Найкращий спосіб навчитися присідати: вага спереду вирівнює корпус.',
        'Значно менше навантаження на хребет, ніж штанга на спині.',
        'Підходить для домашніх тренувань.',
      ],
      en: [
        'The best way to learn the squat: the front load keeps the torso upright.',
        'Much less spinal load than a back squat.',
        'Works well for home training.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'rel', legMode: 'fk',
      poses: [
        { shin: -2, thigh: -3, torso: 176, upperArm: 20, forearm: 160 },
        { shin: -22, thigh: 48, torso: 158, neck: -5, upperArm: 20, forearm: 160 },
        { shin: -35, thigh: 100, torso: 152, neck: -8, upperArm: 20, forearm: 160 },
      ],
      equipment: [{ type: 'dumbbell' }],
      props: [],
      durationMs: 1500, holdMs: 250,
    },
  },

  lunge: {
    id: 'lunge',
    name: { uk: 'Випади з гантелями', en: 'Dumbbell lunge (split squat)' },
    muscles: ['quads', 'glutes'],
    category: 'compound', minLevel: 'beginner',
    contraindications: ['knees'], safeAlternativeId: 'leg_press',
    technique: {
      uk: [
        'Широкий крок: передня стопа повністю на підлозі, задня — на носку.',
        'Корпус вертикальний, гантелі опущені вздовж тіла.',
        'Опускайтесь, доки заднє коліно майже не торкнеться підлоги.',
        'Вставайте за рахунок передньої ноги, коліно в напрямку носка.',
      ],
      en: [
        'Long stance: front foot flat, back foot on the toes.',
        'Upright torso, dumbbells hanging at your sides.',
        'Lower until the back knee almost touches the floor.',
        'Drive up with the front leg, knee tracking the toes.',
      ],
    },
    health: {
      uk: [
        'Розвиває ноги й сідниці окремо для кожної сторони, покращує баланс.',
        'Тренує стабілізатори таза й колінного суглоба.',
        'При болю в колінах — жим ногами з комфортною амплітудою.',
      ],
      en: [
        'Builds legs and glutes one side at a time and improves balance.',
        'Trains pelvic and knee stabilizers.',
        'With knee pain use the leg press in a comfortable range.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'abs', legMode: 'fk', leg2: 'ik', knee2Sign: 1,
      poses: [
        { rootX: 0.15, shin: -2, thigh: 25, torso: 178, foot2: 45, foot2X: -0.22, foot2Y: 0.1 },
        { rootX: 0.15, shin: -18, thigh: 85, torso: 174, foot2: 45, foot2X: -0.22, foot2Y: 0.1 },
      ],
      equipment: [{ type: 'dumbbell' }],
      props: [],
      durationMs: 1400, holdMs: 250,
    },
  },

  bulgarian_split_squat: {
    id: 'bulgarian_split_squat',
    name: { uk: 'Болгарські випади', en: 'Bulgarian split squat' },
    muscles: ['quads', 'glutes'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['knees'], safeAlternativeId: 'lunge',
    technique: {
      uk: [
        'Задня стопа підйомом на лаві, передня — на крок попереду.',
        'Опускайтесь вертикально вниз, вага на передній нозі.',
        'Передня п’ята не відривається, коліно в напрямку носка.',
        'Невеликий нахил корпусу вперед зміщує акцент на сідниці.',
      ],
      en: [
        'Rear foot laces-down on a bench, front foot a stride ahead.',
        'Lower straight down with the weight on the front leg.',
        'Front heel stays down, knee tracks the toes.',
        'A slight forward lean shifts emphasis to the glutes.',
      ],
    },
    health: {
      uk: [
        'Сильна одностороння вправа для ніг і сідниць без важкої штанги.',
        'Вимагає балансу й рухливості таза — починайте з власної ваги.',
        'При болю в колінах — звичайні випади або жим ногами.',
      ],
      en: [
        'A strong single-leg exercise for legs and glutes without a heavy barbell.',
        'Requires balance and hip mobility — start with bodyweight.',
        'With knee pain use regular lunges or the leg press.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'abs', legMode: 'fk', leg2: 'ik', knee2Sign: 1, camX: -0.05,
      poses: [
        { rootX: 0.15, shin: -2, thigh: 15, torso: 176, foot2: -100, foot2X: -0.33, foot2Y: 0.29 },
        { rootX: 0.15, shin: -22, thigh: 85, torso: 168, foot2: -100, foot2X: -0.33, foot2Y: 0.29 },
      ],
      equipment: [{ type: 'dumbbell' }],
      props: flatBench(-0.52, -0.26, 0.27),
      durationMs: 1400, holdMs: 250,
    },
  },

  hip_adduction: {
    id: 'hip_adduction',
    name: { uk: 'Зведення ніг у тренажері', en: 'Hip adduction machine' },
    muscles: ['adductors'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Сядьте рівно, спина притиснута, подушки на внутрішній стороні колін.',
        'Зводьте ноги до центру плавно, без ривка.',
        'На секунду затримайтесь у зведеному положенні.',
        'Повертайтесь повільно, не дозволяючи вазі «кинути» ноги.',
      ],
      en: [
        'Sit upright, back against the pad, pads on the inner knees.',
        'Squeeze the legs together smoothly, without jerking.',
        'Hold the closed position for a second.',
        'Return slowly without letting the weight snap the legs open.',
      ],
    },
    health: {
      uk: [
        'Зміцнює привідні м’язи стегна — стабільність колін і таза.',
        'Знижує ризик розтягнень паху при бігу та присіданнях.',
        'Не працюйте з надто великою вагою в крайній точці розведення.',
      ],
      en: [
        'Strengthens the hip adductors — knee and pelvic stability.',
        'Reduces groin strain risk in running and squats.',
        'Avoid heavy loads at the widest stretched position.',
      ],
    },
    animation: {
      view: 'front', anchor: 'hip', armMode: 'abs', legMode: 'fk', thighScale: 0.35,
      poses: [
        { rootY: 0.4, thigh: 35, shin: 25, foot: 150, upperArm: 15, forearm: 35 },
        { rootY: 0.4, thigh: 6, shin: 3, foot: 150, upperArm: 15, forearm: 35 },
      ],
      equipment: [{ type: 'pad', at: 'knee' }],
      props: [
        { kind: 'poly', points: [[-0.1, 0.4], [0.1, 0.4], [0.1, 0.82], [-0.1, 0.82]] },
        ...seat(-0.2, 0.2, 0.38, 0),
      ],
      durationMs: 1200, holdMs: 400,
    },
  },

  hip_abduction: {
    id: 'hip_abduction',
    name: { uk: 'Розведення ніг у тренажері', en: 'Hip abduction machine' },
    muscles: ['glutes'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Сядьте рівно, подушки на зовнішній стороні колін.',
        'Розводьте ноги в сторони за рахунок сідниць, без ривків.',
        'Невеликий нахил уперед сильніше включає верхню частину сідниць.',
        'Повертайтесь повільно, тримаючи напругу.',
      ],
      en: [
        'Sit upright, pads on the outer knees.',
        'Push the legs apart using the glutes, without jerking.',
        'A slight forward lean hits the upper glutes harder.',
        'Return slowly while keeping tension.',
      ],
    },
    health: {
      uk: [
        'Зміцнює середній сідничний м’яз — стабілізатор таза при ходьбі й бігу.',
        'Допомагає утримувати коліна від завалювання всередину в присіданнях.',
        'Безпечна для спини.',
      ],
      en: [
        'Strengthens the gluteus medius — a pelvic stabilizer in walking and running.',
        'Helps keep the knees from caving in during squats.',
        'Safe for the back.',
      ],
    },
    animation: {
      view: 'front', anchor: 'hip', armMode: 'abs', legMode: 'fk', thighScale: 0.35,
      poses: [
        { rootY: 0.4, thigh: 6, shin: 3, foot: 150, upperArm: 15, forearm: 35 },
        { rootY: 0.4, thigh: 35, shin: 25, foot: 150, upperArm: 15, forearm: 35 },
      ],
      equipment: [{ type: 'pad', at: 'knee' }],
      props: [
        { kind: 'poly', points: [[-0.1, 0.4], [0.1, 0.4], [0.1, 0.82], [-0.1, 0.82]] },
        ...seat(-0.2, 0.2, 0.38, 0),
      ],
      durationMs: 1200, holdMs: 400,
    },
  },

  seated_calf_raise: {
    id: 'seated_calf_raise',
    name: { uk: 'Підйом на носки сидячи', en: 'Seated calf raise' },
    muscles: ['calves'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Подушка тренажера на стегнах біля колін, носки на краю платформи.',
        'Опустіть п’яти якнайнижче — відчуйте розтягнення.',
        'Підніміться максимально високо на носки, затримайтесь на 1–2 с.',
        'Рухайтесь повільно, без пружинення.',
      ],
      en: [
        'Machine pad on the thighs near the knees, balls of the feet on the platform edge.',
        'Lower the heels as far as possible — feel the stretch.',
        'Rise as high as possible onto the toes and hold for 1–2 s.',
        'Move slowly, without bouncing.',
      ],
    },
    health: {
      uk: [
        'Акцент на камбалоподібний м’яз — витривалість і стабільність гомілкостопу.',
        'Не навантажує хребет.',
        'Покращує кровообіг у ногах при сидячій роботі.',
      ],
      en: [
        'Targets the soleus — endurance and ankle stability.',
        'No spinal load.',
        'Improves leg circulation for desk workers.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootX: 0, rootY: 0.42, torso: 180, thigh: 90, shin: 0, foot: 95, upperArm: 30, forearm: 80 },
        { rootX: 0, rootY: 0.42, torso: 180, thigh: 108, shin: 0, foot: 60, upperArm: 30, forearm: 80 },
      ],
      equipment: [{ type: 'pad', at: 'knee' }],
      props: [
        ...seat(-0.15, 0.15, 0.39, 0),
        { kind: 'poly', points: [[0.3, 0.165], [0.46, 0.165], [0.46, 0], [0.3, 0]] },
      ],
      durationMs: 900, holdMs: 500,
    },
  },

  overhead_press: {
    id: 'overhead_press',
    name: { uk: 'Жим штанги стоячи (армійський)', en: 'Overhead press' },
    muscles: ['shoulders', 'triceps'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['shoulders', 'lower_back'], safeAlternativeId: 'lateral_raise',
    technique: {
      uk: [
        'Гриф на передніх дельтах, хват трохи ширший за плечі, лікті трохи попереду.',
        'Напружте сідниці й прес — поперек не прогинається.',
        'Вижміть гриф вертикально вгору, голова трохи відходить назад і повертається під гриф.',
        'Вгорі гриф над серединою стопи, опускайте під контролем.',
      ],
      en: [
        'Bar on the front delts, grip slightly wider than shoulders, elbows slightly forward.',
        'Brace the glutes and abs — no lower-back arch.',
        'Press straight up; the head moves back slightly and returns under the bar.',
        'At the top the bar is over mid-foot; lower under control.',
      ],
    },
    health: {
      uk: [
        'Базова вправа для сильних плечей і стабільного корпусу.',
        'Прогин у попереку під вагою — частий ризик: при проблемах зі спиною виконуйте сидячи або махи.',
        'При болю в плечах — махи гантелями з легкою вагою.',
      ],
      en: [
        'A foundational lift for strong shoulders and a stable core.',
        'Arching the lower back under load is a common risk: with back issues press seated or do raises.',
        'With shoulder pain use light lateral raises.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'ik', legMode: 'fk', elbowSign: -1,
      poses: [
        { torso: 180, neck: -8, handX: 0.07, handY: 0.84 },
        { torso: 180, neck: 0, handX: 0.0, handY: 1.14 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.1 }],
      props: [],
      durationMs: 1300, holdMs: 300,
    },
  },

  upright_row: {
    id: 'upright_row',
    name: { uk: 'Тяга штанги до підборіддя', en: 'Upright row' },
    muscles: ['shoulders', 'back'],
    category: 'compound', minLevel: 'intermediate',
    contraindications: ['shoulders'], safeAlternativeId: 'rear_delt_fly',
    technique: {
      uk: [
        'Хват на ширині плечей або ширше — вузький хват перевантажує плечі.',
        'Тягніть гриф уздовж тіла до рівня нижньої частини грудей, лікті вище кистей.',
        'Не піднімайте лікті вище плечей.',
        'Опускайте повільно, без ривків корпусом.',
      ],
      en: [
        'Shoulder-width or wider grip — a narrow grip overloads the shoulders.',
        'Pull the bar along the body to lower-chest height, elbows above the hands.',
        'Do not raise the elbows above shoulder height.',
        'Lower slowly, without swinging the torso.',
      ],
    },
    health: {
      uk: [
        'Розвиває середні дельти й трапеції.',
        'Ризик імпінджменту при вузькому хваті та високому підйомі ліктів.',
        'При болю в плечах — задня дельта в тренажері.',
      ],
      en: [
        'Builds the side delts and traps.',
        'Impingement risk with a narrow grip and high elbows.',
        'With shoulder pain use the reverse pec deck.',
      ],
    },
    animation: {
      view: 'side', anchor: 'ankle', armMode: 'ik', legMode: 'fk', elbowSign: 1,
      poses: [
        { handX: 0.04, handY: 0.52 },
        { handX: 0.07, handY: 0.79 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.08 }],
      props: [],
      durationMs: 1100, holdMs: 300,
    },
  },

  preacher_curl: {
    id: 'preacher_curl',
    name: { uk: 'Згинання на біцепс на лаві Скотта / у тренажері', en: 'Preacher curl (machine)' },
    muscles: ['biceps'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Пахви щільно на верхньому краю подушки, плечі нерухомі.',
        'Згинайте руки до скорочення біцепса, не відриваючи лікті.',
        'Опускайте повільно, майже до прямих рук, без ривка внизу.',
        'Вага помірна: нижня точка — найвразливіша для ліктя.',
      ],
      en: [
        'Armpits snug on the top edge of the pad, upper arms still.',
        'Curl up to a full biceps contraction without lifting the elbows.',
        'Lower slowly to almost straight arms, no bounce at the bottom.',
        'Use moderate weight: the bottom position is the most vulnerable for the elbow.',
      ],
    },
    health: {
      uk: [
        'Ізолює біцепс: неможливо «читерити» корпусом.',
        'Безпечна для спини.',
        'При болю в ліктях зменште вагу та амплітуду внизу.',
      ],
      en: [
        'Isolates the biceps: no cheating with the torso.',
        'Safe for the back.',
        'With elbow pain reduce the load and the bottom range.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'fk',
      poses: [
        { rootX: 0, rootY: 0.3, torso: 165, thigh: 88, shin: 0, foot: 90, upperArm: 45, forearm: 50 },
        { rootX: 0, rootY: 0.3, torso: 165, thigh: 88, shin: 0, foot: 90, upperArm: 45, forearm: 165 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.06 }],
      props: [
        ...seat(-0.15, 0.15, 0.27, 0),
        { kind: 'line', points: [[0.065, 0.525], [0.185, 0.405]], width: 0.035 },
        { kind: 'line', points: [[0.13, 0.46], [0.13, 0]], width: 0.025 },
      ],
      durationMs: 1100, holdMs: 300,
    },
  },

  french_press: {
    id: 'french_press',
    name: { uk: 'Французький жим лежачи', en: 'Lying triceps extension (skull crusher)' },
    muscles: ['triceps'],
    category: 'isolation', minLevel: 'intermediate',
    contraindications: [], safeAlternativeId: 'triceps_pushdown',
    technique: {
      uk: [
        'Лежачи на лаві, EZ-гриф над очима, руки трохи нахилені до голови.',
        'Згинайте лише в ліктях, опускаючи гриф за голову або до чола.',
        'Лікті дивляться вгору й не розходяться в сторони.',
        'Розгинайте руки, напружуючи трицепс; вага невелика.',
      ],
      en: [
        'Lying on a bench, EZ bar over the eyes, arms slightly angled toward the head.',
        'Bend only at the elbows, lowering the bar behind the head or to the forehead.',
        'Elbows point up and do not flare out.',
        'Extend the arms by squeezing the triceps; keep the weight light.',
      ],
    },
    health: {
      uk: [
        'Розтягує довгу голівку трицепса — максимальний розвиток рук.',
        'Створює навантаження на ліктьові суглоби: розминайтесь і не беріть велику вагу.',
        'При болю в ліктях — розгинання на блоці.',
      ],
      en: [
        'Stretches the long head of the triceps — maximal arm development.',
        'Stresses the elbow joints: warm up and avoid heavy weights.',
        'With elbow pain use cable pushdowns.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'ik', kneeSign: 1,
      poses: [
        { rootX: 0.1, rootY: 0.28, torso: -90, footX: 0.32, footY: 0.045, foot: 90, upperArm: 195, forearm: 190 },
        { rootX: 0.1, rootY: 0.28, torso: -90, footX: 0.32, footY: 0.045, foot: 90, upperArm: 195, forearm: 262 },
      ],
      equipment: [{ type: 'barbell', at: 'grip', plateR: 0.07 }],
      props: flatBench(-0.45, 0.2, 0.24),
      durationMs: 1200, holdMs: 300,
    },
  },

  machine_crunch: {
    id: 'machine_crunch',
    name: { uk: 'Скручування в тренажері', en: 'Machine crunch' },
    muscles: ['abs'],
    category: 'isolation', minLevel: 'beginner',
    contraindications: ['lower_back'], safeAlternativeId: null,
    technique: {
      uk: [
        'Сядьте, тримайтесь за рукоятки біля плечей, стопи під валиками.',
        'Видих — скручуйте корпус, наближаючи ребра до таза.',
        'Рух іде від преса, а не від рук.',
        'Повертайтесь повільно, не кидаючи вагу.',
      ],
      en: [
        'Sit down, hold the handles near the shoulders, feet under the rollers.',
        'Exhale and curl the torso, bringing the ribs toward the pelvis.',
        'Move with the abs, not the arms.',
        'Return slowly without dropping the weight.',
      ],
    },
    health: {
      uk: [
        'Дозоване навантаження на прес із контрольованою амплітудою.',
        'Повторювані згинання хребта небажані при проблемах із попереком.',
        'Сильний прес допомагає стабілізувати корпус у базових вправах.',
      ],
      en: [
        'Adjustable ab loading in a controlled range.',
        'Repeated spinal flexion is not advised with lower-back issues.',
        'Strong abs help stabilize the trunk in compound lifts.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'rel', legMode: 'fk',
      poses: [
        { rootX: 0, rootY: 0.32, torso: 185, neck: 0, thigh: 88, shin: 0, foot: 90, upperArm: 30, forearm: 170 },
        { rootX: 0, rootY: 0.32, torso: 142, neck: 15, thigh: 88, shin: 0, foot: 90, upperArm: 30, forearm: 170 },
      ],
      equipment: [{ type: 'handle' }],
      props: seat(-0.15, 0.15, 0.29, 0),
      durationMs: 1000, holdMs: 400,
    },
  },

  cardio: {
    id: 'cardio',
    name: { uk: 'Кардіо: бігова доріжка / ходьба', en: 'Cardio: treadmill / walking' },
    muscles: ['quads', 'calves'],
    category: 'cardio', minLevel: 'beginner',
    contraindications: [], safeAlternativeId: null,
    technique: {
      uk: [
        'Швидка ходьба під нахилом 5–10% або легкий біг.',
        'Пульс у зоні 60–70% від максимуму: ви можете говорити реченнями.',
        'Не тримайтесь за поручні — так навантаження зменшується.',
        'Після силового тренування 15–30 хв кардіо — найкращий час.',
      ],
      en: [
        'Brisk walk at a 5–10% incline or an easy jog.',
        'Heart rate at 60–70% of max: you can still speak in sentences.',
        'Do not hold the handrails — it reduces the workload.',
        '15–30 min of cardio after strength training works best.',
      ],
    },
    health: {
      uk: [
        'Зміцнює серце та судини, покращує витривалість і відновлення.',
        'Допомагає створювати дефіцит калорій при схудненні.',
        'При гіпертонії тримайте помірний пульс і уникайте різких прискорень.',
      ],
      en: [
        'Strengthens the heart and blood vessels, improves endurance and recovery.',
        'Helps create a calorie deficit for fat loss.',
        'With hypertension keep a moderate heart rate and avoid sudden sprints.',
      ],
    },
    animation: {
      view: 'side', anchor: 'hip', armMode: 'abs', legMode: 'fk', leg2: 'fk',
      poses: [
        { rootX: 0, rootY: 0.52, torso: 177, thigh: 22, shin: 5, foot: 85, thigh2: -18, shin2: -40, foot2: 60, upperArm: -20, forearm: 30 },
        { rootX: 0, rootY: 0.53, torso: 177, thigh: -18, shin: -40, foot: 60, thigh2: 22, shin2: 5, foot2: 85, upperArm: 22, forearm: 70 },
      ],
      equipment: [],
      props: [
        { kind: 'poly', points: [[-0.45, 0.03], [0.4, 0.03], [0.4, 0], [-0.45, 0]] },
        { kind: 'line', points: [[0.36, 0.03], [0.42, 0.62]], width: 0.02 },
        { kind: 'line', points: [[0.42, 0.62], [0.28, 0.64]], width: 0.02 },
      ],
      durationMs: 450, holdMs: 0,
    },
  },
} satisfies Record<string, BuiltInExercise>;
