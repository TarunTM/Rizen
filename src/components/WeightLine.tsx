import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { averageAt, weightScale, type DayValue } from '@/lib/daily';
import { addDays, daysBetween, formatDate, type Day } from '@/lib/date';
import { toUnits } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { colors, spacing } from '@/theme';

type WeightLineProps = {
  /** Oldest first. The ones from before `days` only count for the average. */
  weights: DayValue[];
  today: Day;
  /** The last day of the line. Leave it out for today. */
  to?: Day;
  days: number;
  height: number;
  /** Gets a ring around its dot */
  selected?: Day;
};

/** Your 7-day average as a line, and a dot for what you really logged each day. */
export function WeightLine({
  weights,
  today,
  to = today,
  days,
  height,
  selected,
}: WeightLineProps) {
  const units = useUnits();
  const [width, setWidth] = useState(0);

  const from = addDays(to, 1 - days);
  const shown = weights.filter(({ day }) => day >= from && day <= to);
  const line = shown.map(({ day }) => ({ day, value: averageAt(weights, day)! }));
  const last = line.at(-1);
  if (!last) return null;

  const { min, max, lines } = weightScale(
    [...shown, ...line].map(({ value }) => value),
    units,
  );

  const x = (day: Day) =>
    EDGE + (daysBetween(from, day) / Math.max(days - 1, 1)) * (width - 2 * EDGE);
  const yOf = (weight: number) =>
    EDGE + ((max - weight) / (max - min)) * (height - 2 * EDGE);
  const y = (kg: number) => yOf(toUnits(kg, units));

  return (
    <View aria-hidden style={styles.frame}>
      <View style={{ width: SCALE_WIDTH, height }}>
        {lines.map((weight) => (
          <AppText
            key={weight}
            variant="tag"
            color="textSecondary"
            maxFontSizeMultiplier={1.2}
            style={[styles.weight, { top: yOf(weight) - LABEL_HEIGHT / 2 }]}
          >
            {weight}
          </AppText>
        ))}
      </View>

      <View style={styles.graph}>
        <View
          onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
          style={{ height }}
        >
          {width > 0 ? (
            <Svg width={width} height={height}>
              {lines.map((weight) => (
                <Line
                  key={weight}
                  x1={0}
                  x2={width}
                  y1={yOf(weight)}
                  y2={yOf(weight)}
                  stroke={colors.border}
                  strokeWidth={1}
                />
              ))}
              {shown.map(({ day, value }) => (
                <Circle
                  key={day}
                  cx={x(day)}
                  cy={y(value)}
                  r={day === selected ? 5 : 3}
                  fill={colors.chartMuted}
                  stroke={colors.text}
                  strokeWidth={day === selected ? 2 : 0}
                />
              ))}
              <Polyline
                points={line.map(({ day, value }) => `${x(day)},${y(value)}`).join(' ')}
                fill="none"
                stroke={colors.progress}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Circle
                cx={x(last.day)}
                cy={y(last.value)}
                r={5}
                fill={colors.progress}
                // A thin edge like the card behind it keeps the dot free from the line.
                stroke={colors.surface}
                strokeWidth={2}
              />
            </Svg>
          ) : null}
        </View>
        <View style={styles.dates}>
          <AppText variant="tag" color="textSecondary">
            {formatDate(from)}
          </AppText>
          <AppText variant="tag" color="textSecondary">
            {to === today ? 'Today' : formatDate(to)}
          </AppText>
        </View>
      </View>
    </View>
  );
}

/** Room for the dots at the edges */
const EDGE = 7;
const SCALE_WIDTH = 26;
/** Line height of the `tag` text */
const LABEL_HEIGHT = 12;

const styles = StyleSheet.create({
  frame: {
    flexDirection: 'row',
  },
  weight: {
    position: 'absolute',
    left: 0,
  },
  graph: {
    flex: 1,
    gap: spacing.xs,
  },
  dates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
