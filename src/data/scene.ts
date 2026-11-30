import type { Prop } from '../components/mannequin/model';

/* Спільні елементи сцени для анімацій (координати — частки зросту) */

export const flatBench = (x0: number, x1: number, top: number): Prop[] => [
  { kind: 'poly', points: [[x0, top], [x1, top], [x1, top - 0.04], [x0, top - 0.04]] },
  { kind: 'line', points: [[x0 + 0.06, top - 0.04], [x0 + 0.06, 0]], width: 0.02 },
  { kind: 'line', points: [[x1 - 0.06, top - 0.04], [x1 - 0.06, 0]], width: 0.02 },
];

export const seat = (x0: number, x1: number, top: number, postX: number): Prop[] => [
  { kind: 'poly', points: [[x0, top], [x1, top], [x1, top - 0.04], [x0, top - 0.04]] },
  { kind: 'line', points: [[postX, top - 0.04], [postX, 0]], width: 0.025 },
];

export const midfootGuide: Prop = { kind: 'guide', x: 0.03, from: 0, to: 1.1 };
