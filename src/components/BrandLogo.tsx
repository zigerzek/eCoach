import React from 'react';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/theme';
import type { Language } from '../types';

interface Props {
  size?: number;
  language?: Language;
  bordered?: boolean;
}

/**
 * Векторний логотип: білий заокруглений квадрат і дві масивні округлі літери.
 * UA: чорна «Є» + синя «Т»; EN: чорна «e» + синя «C».
 */
export function BrandLogo({ size = 48, language = 'uk', bordered = true }: Props) {
  const stroke = 10;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel={language === 'uk' ? 'ЄТренер' : 'eCoach'}>
      <Rect
        x={1} y={1} width={98} height={98} rx={24}
        fill={colors.white}
        stroke={bordered ? colors.border : 'none'}
        strokeWidth={2}
      />
      {language === 'uk' ? (
        <>
          {/* Є: дуга, відкрита праворуч, + середня поперечина */}
          <Path
            d="M 46 35 A 17 17 0 1 0 46 65"
            stroke={colors.text} strokeWidth={stroke} strokeLinecap="round" fill="none"
          />
          <Line x1={24} y1={50} x2={40} y2={50} stroke={colors.text} strokeWidth={stroke} strokeLinecap="round" />
          {/* Т */}
          <Line x1={57} y1={33} x2={82} y2={33} stroke={colors.accent} strokeWidth={stroke} strokeLinecap="round" />
          <Line x1={69.5} y1={33} x2={69.5} y2={68} stroke={colors.accent} strokeWidth={stroke} strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* e: поперечина + дуга, відкрита внизу праворуч */}
          <Path
            d="M 23 51 L 45 51 A 11 11 0 1 0 41.8 58.8"
            stroke={colors.text} strokeWidth={stroke - 1} strokeLinecap="round" strokeLinejoin="round" fill="none"
          />
          {/* C */}
          <Path
            d="M 80 37 A 15 15 0 1 0 80 63"
            stroke={colors.accent} strokeWidth={stroke} strokeLinecap="round" fill="none"
          />
        </>
      )}
    </Svg>
  );
}
