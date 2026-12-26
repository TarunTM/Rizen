import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { averageAt, type DayValue } from '@/lib/daily';
import { addDays, daysBetween, type Day } from '@/lib/date';
import { colors, type ColorToken } from '@/theme';

type WeightLineProps = {
  /** Oldest first. The ones from before `days` only count for the average. */
  weights: DayValue[];
  /** The last day of the line */
  to: Day;
  days: number;
  height: number;
  /** Also a grey dot for what you really logged each day */
  dots?: boolean;
  /** Gets a ring around its dot */
  selected?: Day;
  /** The card behind it: a thin edge in this colour keeps the last dot free from the line. */
  background?: ColorToken;
  color?: ColorToken;
};

/** Your 7-day average as a line. It fills the width it gets. */
export function WeightLine({
  weights,
  to,
  days,
  height,
  dots = false,
  selected,
  background = 'surface',
  color = 'primary',
}: WeightLineProps) {
  const [width, setWidth] = useState(0);

  const from = addDays(to, 1 - days);
  const shown = weights.filter(({ day }) => day >= from && day <= to);
  const line = shown.map(({ day }) => ({ day, value: averageAt(weights, day)! }));
  const { min, max } = rangeOf(dots ? [...shown, ...line] : line);

  const x = (day: Day) =>
    EDGE + (daysBetween(from, day) / Math.max(days - 1, 1)) * (width - 2 * EDGE);
  const y = (value: number) => EDGE + ((max - value) / (max - min)) * (height - 2 * EDGE);
  const last = line.at(-1);

  return (
    <View
      aria-hidden
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={[styles.frame, { height }]}
    >
      {width > 0 && last ? (
        <Svg width={width} height={height}>
          {dots
            ? shown.map(({ day, value }) => (
                <Circle
                  key={day}
                  cx={x(day)}
                  cy={y(value)}
                  r={day === selected ? 5 : 3}
                  fill={colors.chartMuted}
                  stroke={colors.text}
                  strokeWidth={day === selected ? 2 : 0}
                />
              ))
            : null}
          <Polyline
            points={line.map(({ day, value }) => `${x(day)},${y(value)}`).join(' ')}
            fill="none"
            stroke={colors[color]}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle
            cx={x(last.day)}
            cy={y(last.value)}
            r={4}
            fill={colors[color]}
            stroke={colors[background]}
            strokeWidth={2}
          />
        </Svg>
      ) : null}
    </View>
  );
}

/** Lowest and highest, at least 2 kg apart, so a small change doesn't look like a big one. */
function rangeOf(values: DayValue[]) {
  const numbers = values.map(({ value }) => value);
  const low = Math.min(...numbers);
  const high = Math.max(...numbers);
  const extra = Math.max(MIN_RANGE_KG - (high - low), 0) / 2;
  return { min: low - extra, max: high + extra };
}

const MIN_RANGE_KG = 2;
/** Room for the dots at the edges */
const EDGE = 7;

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
  },
});
