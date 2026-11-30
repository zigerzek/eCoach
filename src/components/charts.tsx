import React from 'react';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme/theme';

const W = 320;

/** Стовпчикова діаграма: останній стовпчик (поточний період) підсвічено */
export function BarChart({ values, labels, height = 150, format = (v: number) => String(v), highlight = values.length - 1 }: {
  values: number[]; labels: string[]; height?: number; format?: (v: number) => string; highlight?: number;
}) {
  const top = 18;
  const bottom = 20;
  const plotH = height - top - bottom;
  const max = Math.max(...values, 1);
  const slot = W / values.length;
  const barW = Math.min(28, slot * 0.6);
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`}>
      <Line x1={0} y1={top + plotH} x2={W} y2={top + plotH} stroke={colors.border} strokeWidth={1} />
      {values.map((v, i) => {
        const h = v > 0 ? Math.max(3, (v / max) * plotH) : 0;
        const x = i * slot + (slot - barW) / 2;
        const last = i === highlight;
        return (
          <React.Fragment key={i}>
            <Rect x={x} y={top + plotH - h} width={barW} height={h} rx={5} fill={last ? colors.accent : '#93C5FD'} />
            {v > 0 && (last || v === max) ? (
              <SvgText x={x + barW / 2} y={top + plotH - h - 5} fontSize={10} fontWeight="700" fill={colors.text} textAnchor="middle">
                {format(v)}
              </SvgText>
            ) : null}
            <SvgText x={x + barW / 2} y={height - 5} fontSize={9} fill={colors.textSecondary} textAnchor="middle">
              {labels[i]}
            </SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

/** Лінійний графік із підписами першої, найкращої та останньої точки */
export function LineChart({ values, labels, height = 150, format = (v: number) => String(v), color = colors.accent }: {
  values: number[]; labels: string[]; height?: number; format?: (v: number) => string; color?: string;
}) {
  const padX = 18;
  const top = 20;
  const bottom = 20;
  const plotH = height - top - bottom;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [
    values.length === 1 ? W / 2 : padX + (i / (values.length - 1)) * (W - padX * 2),
    top + plotH - ((v - min) / span) * plotH * (max === min ? 0.5 : 1) - (max === min ? plotH / 2 : 0),
  ]);
  const best = values.indexOf(max);
  const marked = new Set([0, best, values.length - 1]);
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`}>
      <Line x1={0} y1={top + plotH} x2={W} y2={top + plotH} stroke={colors.border} strokeWidth={1} />
      {pts.length > 1 ? (
        <Polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      ) : null}
      {pts.map(([x, y], i) => (
        <React.Fragment key={i}>
          <Circle cx={x} cy={y} r={marked.has(i) ? 5 : 3} fill={i === best ? color : colors.card} stroke={color} strokeWidth={2} />
          {marked.has(i) ? (
            <SvgText x={x} y={y - 9} fontSize={10} fontWeight="700" fill={colors.text} textAnchor="middle">{format(values[i])}</SvgText>
          ) : null}
          {marked.has(i) ? (
            <SvgText x={x} y={height - 5} fontSize={9} fill={colors.textSecondary} textAnchor="middle">{labels[i]}</SvgText>
          ) : null}
        </React.Fragment>
      ))}
    </Svg>
  );
}
