/**
 * Модель манекена для анімацій вправ.
 *
 * Світові координати: одиниця = зріст людини, y — вгору, x — вперед (людина дивиться праворуч).
 * Кути сегментів у градусах, напрямок dir(θ) = (sin θ, −cos θ):
 *   0 — вниз, 90 — вперед, 180 — вгору, −90 — назад.
 *
 * Поза — масив чисел (POSE_SIZE). Анімація інтерполює пози покадрово в UI-потоці (worklet).
 */
import type { MuscleGroup } from '../../types';

export const SEG = {
  torso: 0.29,
  neck: 0.05,
  headR: 0.058,
  thigh: 0.245,
  shin: 0.25,
  foot: 0.13,
  heel: 0.055,
  upperArm: 0.17,
  forearm: 0.15,
  hand: 0.07,
  shoulderHalfWidth: 0.1, // лише для фронтального виду
  hipHalfWidth: 0.055,
} as const;

export const POSE_FIELDS = [
  'rootX', 'rootY', 'torso', 'neck', 'thigh', 'shin', 'foot',
  'upperArm', 'forearm', 'hand', 'armScale', 'handX', 'handY', 'footX', 'footY',
  // друга (дальня) нога — для випадів, болгарських присідань, ходьби
  'thigh2', 'shin2', 'foot2', 'foot2X', 'foot2Y',
] as const;
export type PoseField = (typeof POSE_FIELDS)[number];
export type Pose = Record<PoseField, number>;
export const POSE_SIZE = POSE_FIELDS.length;

export const DEFAULT_POSE: Pose = {
  rootX: 0, rootY: 0.045, torso: 180, neck: 0, thigh: 0, shin: 0, foot: 78,
  upperArm: 0, forearm: 0, hand: 0, armScale: 1, handX: 0, handY: 0, footX: 0, footY: 0,
  thigh2: 0, shin2: 0, foot2: 78, foot2X: 0, foot2Y: 0,
};

export type Point = [number, number];

export type Equipment =
  | { type: 'barbell'; at: 'grip' | 'back'; plateR?: number }
  | { type: 'dumbbell' }
  | { type: 'handle' }
  | { type: 'cable'; anchor: Point }
  | { type: 'pad'; at: 'ankle' | 'knee' }
  /** Платформа під підошвою (жим ногами): завжди лежить зовні стопи, перпендикулярно до руху */
  | { type: 'footPlate'; length: number };

export type Prop =
  | { kind: 'poly'; points: Point[] }
  | { kind: 'line'; points: Point[]; width?: number }
  | { kind: 'guide'; x: number; from: number; to: number };

export interface AnimationSpec {
  view: 'side' | 'front';
  /** root = кульшовий суглоб або щиколотка */
  anchor: 'hip' | 'ankle';
  /** abs — кути у світі; rel — відносно корпусу; ik — кисть тягнеться до (handX, handY) або грифа на спині */
  armMode: 'abs' | 'rel' | 'ik';
  /** ik — стопа в (footX, footY), коліно розраховується (для жиму ногами, лежачих вправ) */
  legMode: 'fk' | 'ik';
  /** Друга нога: fk — кути thigh2/shin2; ik — стопа в (foot2X, foot2Y) */
  leg2?: 'fk' | 'ik';
  elbowSign?: 1 | -1;
  kneeSign?: 1 | -1;
  knee2Sign?: 1 | -1;
  showHand?: boolean;
  thighScale?: number;
  camX?: number;
  camY?: number;
  /** Ключові пози (2 або 3) — рівномірно розподілені по фазі руху 0…1 */
  poses: Partial<Pose>[];
  equipment: Equipment[];
  props: Prop[];
  /** Тривалість руху в один бік, мс */
  durationMs: number;
  holdMs?: number;
}

export function poseToArray(p: Partial<Pose>): number[] {
  const full: Pose = { ...DEFAULT_POSE, ...p };
  return POSE_FIELDS.map((f) => full[f]);
}

/** Розраховані координати (у пікселях SVG) */
export type Joints = Record<string, number>;

export const VIEWBOX = 240;
export const SCALE = 170;
const CENTER_X = 120;
const FLOOR_Y = 222;

export interface CompiledSpec {
  view: 0 | 1; // 0 side, 1 front
  anchorAnkle: boolean;
  armMode: 0 | 1 | 2; // abs, rel, ik
  legIk: boolean;
  leg2: 0 | 1 | 2; // none, fk, ik
  elbowSign: number;
  kneeSign: number;
  knee2Sign: number;
  thighScale: number;
  camX: number;
  camY: number;
  barOnBack: boolean;
  poses: number[][];
}

export function compileSpec(spec: AnimationSpec): CompiledSpec {
  return {
    view: spec.view === 'front' ? 1 : 0,
    anchorAnkle: spec.anchor === 'ankle',
    armMode: spec.armMode === 'abs' ? 0 : spec.armMode === 'rel' ? 1 : 2,
    legIk: spec.legMode === 'ik',
    leg2: spec.leg2 === 'fk' ? 1 : spec.leg2 === 'ik' ? 2 : 0,
    elbowSign: spec.elbowSign ?? 1,
    kneeSign: spec.kneeSign ?? 1,
    knee2Sign: spec.knee2Sign ?? 1,
    thighScale: spec.thighScale ?? 1,
    camX: spec.camX ?? 0,
    camY: spec.camY ?? 0,
    barOnBack: spec.equipment.some((e) => e.type === 'barbell' && e.at === 'back'),
    poses: spec.poses.map(poseToArray),
  };
}

export function toPx(x: number, y: number, camX = 0, camY = 0): Point {
  return [CENTER_X + (x - camX) * SCALE, FLOOR_Y - (y - camY) * SCALE];
}

/* ------------------------------------------------------------------ */
/*  Worklet-геометрія                                                  */
/* ------------------------------------------------------------------ */

const RAD = Math.PI / 180;

function interpolatePose(poses: number[][], t: number): number[] {
  'worklet';
  const segments = poses.length - 1;
  const pos = Math.min(Math.max(t, 0), 1) * segments;
  const i = Math.min(Math.floor(pos), segments - 1);
  const u = pos - i;
  const a = poses[i];
  const b = poses[i + 1];
  const out: number[] = [];
  for (let k = 0; k < a.length; k++) out.push(a[k] + (b[k] - a[k]) * u);
  return out;
}

/** Дволанкова IK: повертає [ліктьовий/колінний суглоб, кінцева точка]. */
function ik2(
  ax: number, ay: number, tx: number, ty: number, l1: number, l2: number, sign: number,
): number[] {
  'worklet';
  const dx = tx - ax;
  const dy = ty - ay;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const d = Math.min(Math.max(dist, Math.abs(l1 - l2) + 1e-4), l1 + l2 - 1e-4);
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const A = Math.acos(Math.min(Math.max(cosA, -1), 1));
  const base = Math.atan2(dy, dx);
  const ang = base + sign * A;
  const mx = ax + l1 * Math.cos(ang);
  const my = ay + l1 * Math.sin(ang);
  // кінцева точка — у напрямку цілі на відстані l2 (довжина сегмента зберігається)
  const ex = tx - mx;
  const ey = ty - my;
  const el = Math.sqrt(ex * ex + ey * ey) || 1;
  return [mx, my, mx + (ex / el) * l2, my + (ey / el) * l2];
}

/**
 * Пряма кінематика: поза → координати суглобів у пікселях SVG.
 * Для фронтального виду повертає праву половину; дзеркалення робиться при рендері.
 */
export function solveJoints(c: CompiledSpec, t: number): Joints {
  'worklet';
  const p = interpolatePose(c.poses, t);
  const [
    rootX, rootY, torsoA, neckA, thighA, shinA, footA, upperA, foreA, handA, armScale, handX, handY, footX, footY,
    thigh2A, shin2A, foot2A, foot2X, foot2Y,
  ] = p;
  const dx = (deg: number) => Math.sin(deg * RAD);
  const dy = (deg: number) => -Math.cos(deg * RAD);
  const thighL = SEG.thigh * c.thighScale;

  let hipX: number, hipY: number, kneeX: number, kneeY: number, ankleX: number, ankleY: number;
  if (c.anchorAnkle) {
    ankleX = rootX; ankleY = rootY;
    kneeX = ankleX - SEG.shin * dx(shinA); kneeY = ankleY - SEG.shin * dy(shinA);
    hipX = kneeX - thighL * dx(thighA); hipY = kneeY - thighL * dy(thighA);
  } else {
    hipX = rootX; hipY = rootY;
    if (c.legIk) {
      const r = ik2(hipX, hipY, footX, footY, thighL, SEG.shin, c.kneeSign);
      kneeX = r[0]; kneeY = r[1]; ankleX = r[2]; ankleY = r[3];
    } else {
      kneeX = hipX + thighL * dx(thighA); kneeY = hipY + thighL * dy(thighA);
      ankleX = kneeX + SEG.shin * dx(shinA); ankleY = kneeY + SEG.shin * dy(shinA);
    }
  }

  const front = c.view === 1;
  const footLen = front ? SEG.foot * 0.35 : SEG.foot;
  const toeX = ankleX + footLen * dx(footA);
  const toeY = ankleY + footLen * dy(footA);
  const heelX = ankleX + (front ? 0 : SEG.heel * dx(footA - 135));
  const heelY = ankleY + (front ? -0.03 : SEG.heel * dy(footA - 135));

  // Друга нога (завжди від таза)
  let knee2X = hipX, knee2Y = hipY, ankle2X = hipX, ankle2Y = hipY;
  if (c.leg2 === 1) {
    knee2X = hipX + thighL * dx(thigh2A); knee2Y = hipY + thighL * dy(thigh2A);
    ankle2X = knee2X + SEG.shin * dx(shin2A); ankle2Y = knee2Y + SEG.shin * dy(shin2A);
  } else if (c.leg2 === 2) {
    const r2 = ik2(hipX, hipY, foot2X, foot2Y, thighL, SEG.shin, c.knee2Sign);
    knee2X = r2[0]; knee2Y = r2[1]; ankle2X = r2[2]; ankle2Y = r2[3];
  }
  const toe2X = ankle2X + SEG.foot * dx(foot2A);
  const toe2Y = ankle2Y + SEG.foot * dy(foot2A);
  const heel2X = ankle2X + SEG.heel * dx(foot2A - 135);
  const heel2Y = ankle2Y + SEG.heel * dy(foot2A - 135);

  const shX = hipX + SEG.torso * dx(torsoA);
  const shY = hipY + SEG.torso * dy(torsoA);
  const headA = torsoA + neckA;
  const neckX = shX + SEG.neck * dx(headA);
  const neckY = shY + SEG.neck * dy(headA);
  const headX = shX + (SEG.neck + SEG.headR) * dx(headA);
  const headY = shY + (SEG.neck + SEG.headR) * dy(headA);

  // Гриф на трапеції: зміщений від плечей по нормалі «назад» (cos θ, sin θ)
  const barX = shX + 0.035 * Math.cos(torsoA * RAD);
  const barY = shY + 0.035 * Math.sin(torsoA * RAD);

  // Плечовий суглоб для рук (у фронтальному виді — зміщений убік)
  const sx = front ? shX + SEG.shoulderHalfWidth : shX;
  const sy = shY;
  const ua = SEG.upperArm * armScale;
  const fa = SEG.forearm * armScale;
  let elbowX: number, elbowY: number, handPX: number, handPY: number;
  const relOffset = c.armMode === 1 ? torsoA - 180 : 0;
  if (c.armMode === 2) {
    const tx = c.barOnBack ? barX : handX;
    const ty = c.barOnBack ? barY : handY;
    const r = ik2(sx, sy, tx, ty, ua, fa, c.elbowSign);
    elbowX = r[0]; elbowY = r[1]; handPX = r[2]; handPY = r[3];
  } else {
    elbowX = sx + ua * dx(upperA + relOffset); elbowY = sy + ua * dy(upperA + relOffset);
    handPX = elbowX + fa * dx(foreA + relOffset); handPY = elbowY + fa * dy(foreA + relOffset);
  }
  const gripX = handPX + SEG.hand * dx(handA);
  const gripY = handPY + SEG.hand * dy(handA);

  const lat = front ? SEG.hipHalfWidth : 0;
  const pts: Record<string, [number, number]> = {
    hip: [hipX, hipY], hipL: [hipX + lat, hipY], knee: [kneeX + lat, kneeY], ankle: [ankleX + lat, ankleY],
    toe: [toeX + lat, toeY], heel: [heelX + lat, heelY],
    shoulder: [shX, shY], shoulderL: [sx, sy], neck: [neckX, neckY], head: [headX, headY],
    elbow: [elbowX, elbowY], hand: [handPX, handPY], grip: [gripX, gripY], bar: [barX, barY],
    knee2: [knee2X, knee2Y], ankle2: [ankle2X, ankle2Y], toe2: [toe2X, toe2Y], heel2: [heel2X, heel2Y],
  };

  const out: Joints = { cx: 120 + (hipX - c.camX) * SCALE, progress: t };
  const keys = Object.keys(pts);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const [x, y] = pts[k];
    out[k + 'X'] = 120 + (x - c.camX) * SCALE;
    out[k + 'Y'] = 222 - (y - c.camY) * SCALE;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/*  Підсвітка м'язів                                                   */
/* ------------------------------------------------------------------ */

export interface MuscleOverlay {
  from: string;
  to: string;
  t0: number;
  t1: number;
  /** зміщення в пікселях; + = «перед» кінцівки / «спина» корпусу (поворот напрямку проти год. стрілки в SVG-координатах) */
  offset: number;
  width: number;
  limb: boolean; // дзеркалити у фронтальному виді
}

export const MUSCLE_OVERLAYS: Record<Exclude<MuscleGroup, 'shoulders'>, MuscleOverlay> = {
  chest: { from: 'hip', to: 'shoulder', t0: 0.6, t1: 0.93, offset: -6, width: 7, limb: false },
  abs: { from: 'hip', to: 'shoulder', t0: 0.08, t1: 0.55, offset: -6, width: 7, limb: false },
  back: { from: 'hip', to: 'shoulder', t0: 0.45, t1: 0.92, offset: 6, width: 7, limb: false },
  lowerBack: { from: 'hip', to: 'shoulder', t0: 0.05, t1: 0.45, offset: 6, width: 7, limb: false },
  glutes: { from: 'hipL', to: 'knee', t0: -0.05, t1: 0.3, offset: -5, width: 7, limb: true },
  quads: { from: 'hipL', to: 'knee', t0: 0.15, t1: 0.85, offset: 4, width: 6, limb: true },
  hamstrings: { from: 'hipL', to: 'knee', t0: 0.3, t1: 0.9, offset: -4, width: 6, limb: true },
  calves: { from: 'knee', to: 'ankle', t0: 0.12, t1: 0.6, offset: -4, width: 6, limb: true },
  biceps: { from: 'shoulderL', to: 'elbow', t0: 0.2, t1: 0.85, offset: 3, width: 5, limb: true },
  triceps: { from: 'shoulderL', to: 'elbow', t0: 0.15, t1: 0.85, offset: -3, width: 5, limb: true },
  forearms: { from: 'elbow', to: 'hand', t0: 0.1, t1: 0.9, offset: 0, width: 5, limb: true },
  adductors: { from: 'hipL', to: 'knee', t0: 0.1, t1: 0.85, offset: 0, width: 5, limb: true },
};

export function overlayLine(j: Joints, o: MuscleOverlay, front: boolean, mirror: boolean): number[] {
  'worklet';
  const ax = j[o.from + 'X'];
  const ay = j[o.from + 'Y'];
  const bx = j[o.to + 'X'];
  const by = j[o.to + 'Y'];
  const vx = bx - ax;
  const vy = by - ay;
  const len = Math.sqrt(vx * vx + vy * vy) || 1;
  // У SVG y вниз, тому «поворот проти год. стрілки у світі» = (uy, −ux) у пікселях
  const nx = vy / len;
  const ny = -vx / len;
  const off = front ? 0 : o.offset;
  let x1 = ax + vx * o.t0 + nx * off;
  const y1 = ay + vy * o.t0 + ny * off;
  let x2 = ax + vx * o.t1 + nx * off;
  const y2 = ay + vy * o.t1 + ny * off;
  if (mirror) {
    x1 = 2 * j.cx - x1;
    x2 = 2 * j.cx - x2;
  }
  return [x1, y1, x2, y2];
}
