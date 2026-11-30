import React, { useEffect, useMemo } from 'react';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import type { Exercise } from '../../data/exercises';
import { colors } from '../../theme/theme';
import {
  compileSpec,
  MUSCLE_OVERLAYS,
  overlayLine,
  SCALE,
  solveJoints,
  toPx,
  VIEWBOX,
  type Joints,
  type MuscleOverlay,
  type Point,
} from './model';

const ALine = Animated.createAnimatedComponent(Line);
const ACircle = Animated.createAnimatedComponent(Circle);
const APath = Animated.createAnimatedComponent(Path);

const BODY = colors.hero;
const PROP = '#CBD5E1';
const MUSCLE = colors.muscle;

type J = SharedValue<Joints>;

interface Props {
  exercise: Exercise;
  size: number;
  paused?: boolean;
  highlightMuscles?: boolean;
}

export function ExerciseMannequin({ exercise, size, paused = false, highlightMuscles = true }: Props) {
  const spec = exercise.animation;
  const compiled = useMemo(() => compileSpec(spec), [spec]);
  const progress = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reducedMotion) {
      cancelAnimation(progress);
      if (reducedMotion) progress.value = 1;
      return;
    }
    const cfg = { duration: spec.durationMs, easing: Easing.inOut(Easing.sin) };
    const hold = spec.holdMs ?? 300;
    progress.value = withRepeat(
      withSequence(withDelay(hold, withTiming(1, cfg)), withDelay(hold, withTiming(0, cfg))),
      -1,
    );
    return () => cancelAnimation(progress);
  }, [paused, reducedMotion, spec, progress]);

  const joints = useDerivedValue(() => solveJoints(compiled, progress.value));

  const front = spec.view === 'front';
  const mirrors = front ? [false, true] : [false];
  const gripJoint = spec.showHand ? 'grip' : 'hand';
  const cam = (p: Point) => toPx(p[0], p[1], compiled.camX, compiled.camY);
  const floor = [cam([-0.7, 0]), cam([0.7, 0])];

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
      <Line x1={floor[0][0]} y1={floor[0][1]} x2={floor[1][0]} y2={floor[1][1]} stroke={PROP} strokeWidth={3} />

      {spec.props.map((p, i) => {
        if (p.kind === 'guide') {
          const a = cam([p.x, p.from]);
          const b = cam([p.x, p.to]);
          return (
            <Line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}
              stroke={colors.success} strokeWidth={2} strokeDasharray="6 5" strokeOpacity={0.85} />
          );
        }
        const d = p.points.map((pt, k) => `${k === 0 ? 'M' : 'L'}${cam(pt).join(' ')}`).join(' ');
        return p.kind === 'poly' ? (
          <Path key={i} d={`${d} Z`} fill={PROP} stroke={PROP} strokeWidth={2} strokeLinejoin="round" />
        ) : (
          <Path key={i} d={d} stroke={PROP} strokeWidth={(p.width ?? 0.02) * SCALE} strokeLinecap="round" fill="none" />
        );
      })}

      {spec.equipment.map((e, i) =>
        e.type === 'cable'
          ? mirrors.map((m) => (
              <AnchorLine key={`c${i}${m}`} j={joints} joint={gripJoint} anchor={cam(e.anchor)} mirror={m} />
            ))
          : null,
      )}

      {/* Ноги */}
      {mirrors.map((m) => (
        <React.Fragment key={`leg${m}`}>
          <FootShape j={joints} mirror={m} />
          <Seg j={joints} a="hipL" b="knee" width={12.5} mirror={m} />
          <Seg j={joints} a="knee" b="ankle" width={11} mirror={m} />
        </React.Fragment>
      ))}

      {spec.equipment.map((e, i) =>
        e.type === 'footPlate' ? <FootPlate key={`fp${i}`} j={joints} angle={e.angle} length={e.length * SCALE} /> : null,
      )}

      {/* Корпус і голова */}
      {front ? <FrontTorso j={joints} /> : <Seg j={joints} a="hip" b="shoulder" width={17} />}
      <Seg j={joints} a="shoulder" b="neck" width={7} />
      <JointCircle j={joints} joint="head" r={0.058 * SCALE} fill={BODY} />

      {/* Руки */}
      {mirrors.map((m) => (
        <React.Fragment key={`arm${m}`}>
          <Seg j={joints} a="shoulderL" b="elbow" width={8.5} mirror={m} />
          <Seg j={joints} a="elbow" b="hand" width={7.5} mirror={m} />
          {spec.showHand ? <Seg j={joints} a="hand" b="grip" width={5} mirror={m} /> : null}
        </React.Fragment>
      ))}

      {/* Підсвітка цільових м'язів */}
      {highlightMuscles
        ? exercise.muscles.map((muscle) => {
            if (muscle === 'shoulders') {
              return mirrors.map((m) => (
                <JointCircle key={`ms${m}`} j={joints} joint="shoulderL" r={6} fill={MUSCLE} pulse mirror={m} />
              ));
            }
            const o = MUSCLE_OVERLAYS[muscle];
            return (o.limb ? mirrors : [false]).map((m) => (
              <MuscleLine key={`${muscle}${m}`} j={joints} overlay={o} front={front} mirror={m} />
            ));
          })
        : null}

      {/* Обладнання в руках / на спині */}
      {spec.equipment.map((e, i) => {
        switch (e.type) {
          case 'barbell': {
            const joint = e.at === 'back' ? 'bar' : gripJoint;
            return (
              <React.Fragment key={`b${i}`}>
                <JointCircle j={joints} joint={joint} r={(e.plateR ?? 0.1) * SCALE} fill={colors.accent} fillOpacity={0.12} stroke={colors.accent} />
                <JointCircle j={joints} joint={joint} r={4} fill={BODY} />
              </React.Fragment>
            );
          }
          case 'dumbbell':
            return mirrors.map((m) => (
              <React.Fragment key={`d${i}${m}`}>
                <JointCircle j={joints} joint={gripJoint} r={7} fill="#475569" mirror={m} />
                <JointCircle j={joints} joint={gripJoint} r={2.5} fill={colors.white} mirror={m} />
              </React.Fragment>
            ));
          case 'handle':
            return mirrors.map((m) => (
              <JointCircle key={`h${i}${m}`} j={joints} joint={gripJoint} r={5} fill={colors.white} stroke={colors.accent} mirror={m} />
            ));
          case 'pad':
            return mirrors.map((m) => (
              <JointCircle key={`p${i}${m}`} j={joints} joint="ankle" r={6} fill={colors.accentSoft} stroke={colors.accent} mirror={m} />
            ));
          default:
            return null;
        }
      })}
    </Svg>
  );
}

/* ----------------------------- примітиви ----------------------------- */

function mx(v: Joints, x: number, mirror: boolean): number {
  'worklet';
  return mirror ? 2 * v.cx - x : x;
}

function Seg({ j, a, b, width, mirror = false }: { j: J; a: string; b: string; width: number; mirror?: boolean }) {
  const animatedProps = useAnimatedProps(() => {
    const v = j.value;
    return {
      x1: mx(v, v[a + 'X'], mirror),
      y1: v[a + 'Y'],
      x2: mx(v, v[b + 'X'], mirror),
      y2: v[b + 'Y'],
    };
  });
  return <ALine animatedProps={animatedProps} stroke={BODY} strokeWidth={width} strokeLinecap="round" />;
}

function JointCircle({
  j, joint, r, fill, stroke, fillOpacity = 1, pulse = false, mirror = false,
}: {
  j: J; joint: string; r: number; fill: string; stroke?: string; fillOpacity?: number; pulse?: boolean; mirror?: boolean;
}) {
  const animatedProps = useAnimatedProps(() => {
    const v = j.value;
    return {
      cx: mx(v, v[joint + 'X'], mirror),
      cy: v[joint + 'Y'],
      fillOpacity: pulse ? 0.45 + 0.45 * v.progress : fillOpacity,
    };
  });
  return <ACircle animatedProps={animatedProps} r={r} fill={fill} stroke={stroke} strokeWidth={stroke ? 2.5 : 0} />;
}

function MuscleLine({ j, overlay, front, mirror }: { j: J; overlay: MuscleOverlay; front: boolean; mirror: boolean }) {
  const animatedProps = useAnimatedProps(() => {
    const v = j.value;
    const [x1, y1, x2, y2] = overlayLine(v, overlay, front, mirror);
    return { x1, y1, x2, y2, strokeOpacity: 0.45 + 0.45 * v.progress };
  });
  return <ALine animatedProps={animatedProps} stroke={MUSCLE} strokeWidth={overlay.width} strokeLinecap="round" />;
}

function FootShape({ j, mirror }: { j: J; mirror: boolean }) {
  const animatedProps = useAnimatedProps(() => {
    const v = j.value;
    const p = (k: string) => `${mx(v, v[k + 'X'], mirror)} ${v[k + 'Y']}`;
    return { d: `M${p('heel')} L${p('ankle')} L${p('toe')} Z` };
  });
  return <APath animatedProps={animatedProps} fill={BODY} stroke={BODY} strokeWidth={6} strokeLinejoin="round" />;
}

function FrontTorso({ j }: { j: J }) {
  const animatedProps = useAnimatedProps(() => {
    const v = j.value;
    const hipOff = v.hipLX - v.hipX + 4;
    const shOff = v.shoulderLX - v.shoulderX;
    return {
      d: `M${v.hipX - hipOff} ${v.hipY} L${v.hipX + hipOff} ${v.hipY} L${v.shoulderX + shOff} ${v.shoulderY} L${v.shoulderX - shOff} ${v.shoulderY} Z`,
    };
  });
  return <APath animatedProps={animatedProps} fill={BODY} stroke={BODY} strokeWidth={10} strokeLinejoin="round" />;
}

function AnchorLine({ j, joint, anchor, mirror }: { j: J; joint: string; anchor: Point; mirror: boolean }) {
  const animatedProps = useAnimatedProps(() => {
    const v = j.value;
    return { x1: mx(v, v[joint + 'X'], mirror), y1: v[joint + 'Y'], x2: mx(v, anchor[0], mirror), y2: anchor[1] };
  });
  return <ALine animatedProps={animatedProps} stroke="#94A3B8" strokeWidth={1.5} />;
}

function FootPlate({ j, angle, length }: { j: J; angle: number; length: number }) {
  const animatedProps = useAnimatedProps(() => {
    const v = j.value;
    const rad = (angle * Math.PI) / 180;
    // напрямок у пікселях: (sin θ, cos θ) бо y SVG вниз
    const ux = Math.sin(rad);
    const uy = Math.cos(rad);
    const cx = (v.ankleX + v.toeX) / 2 + uy * 5;
    const cy = (v.ankleY + v.toeY) / 2 - ux * 5;
    return { x1: cx - (ux * length) / 2, y1: cy - (uy * length) / 2, x2: cx + (ux * length) / 2, y2: cy + (uy * length) / 2 };
  });
  return <ALine animatedProps={animatedProps} stroke="#94A3B8" strokeWidth={6} strokeLinecap="round" />;
}
