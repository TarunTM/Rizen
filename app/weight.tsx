import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { DayField } from '@/components/DayField';
import { Page } from '@/components/Page';
import { WeightIcon } from '@/components/SolidIcons';
import { WeightLine } from '@/components/WeightLine';
import { getLastWeight, getWeights, saveDay } from '@/db/daily';
import { averageAt, parseBodyWeight, weekChange } from '@/lib/daily';
import { addDays, formatDate, toDay } from '@/lib/date';
import { formatEstimate, formatWeight, type Units } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { colors, radius, screenPadding, spacing } from '@/theme';

const DAYS_SHOWN = 30;
/** The first days of the line need the week before them for their average. */
const DAYS_BEFORE = 7;

/** Your weight, once a day if you like. */
export default function WeightScreen() {
  const router = useRouter();
  const units = useUnits();
  const [today] = useState(() => toDay(new Date()));
  const [day, setDay] = useState(today);
  // Goes back as far as the day you look at, and always shows the 30 days up to it.
  const to = day > addDays(today, -DAYS_SHOWN) ? today : day;
  const [, reload] = useState(0);
  const weights = getWeights(addDays(to, 1 - DAYS_SHOWN - DAYS_BEFORE), to);

  const saved = weights.find((entry) => entry.day === day)?.value;
  const last = getLastWeight();
  const average = averageAt(weights, to);
  const change = weekChange(weights, to);

  const drawn = weights
    .filter((entry) => entry.day > addDays(to, -DAYS_SHOWN))
    .map(({ value }) => value);
  const range = `${formatWeight(Math.min(...drawn), units)}–${formatEstimate(Math.max(...drawn), units)}`;

  const save = (weight: number | null) => {
    saveDay(day, { weight });
    // Today is done: back to where you came from. Filling in older days, you stay here.
    if (day === today && weight !== null && router.canGoBack()) router.back();
    else reload((count) => count + 1);
  };

  return (
    <Page title="Weight">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <DayField
          // Also a new one after "Remove", which empties the day
          key={`${day} ${saved ?? ''}`}
          day={day}
          today={today}
          onDay={setDay}
          label={`Weight in ${units}`}
          icon={WeightIcon}
          saved={saved === undefined ? '' : formatWeight(saved, units)}
          placeholder={last ? `Last: ${formatWeight(last.value, units)} ${units}` : units}
          parse={(text) => parseBodyWeight(text, units)}
          hint={`Type your weight in ${units}, for example ${units === 'kg' ? '70.5' : '155'}.`}
          onSave={save}
        />

        {average === null ? (
          <Card outlined>
            <AppText variant="cardTitle">Your line starts here</AppText>
            <AppText color="textSecondary">
              Log your weight now and then, and see where it goes over time. Same moment of the day
              works best.
            </AppText>
          </Card>
        ) : (
          <Card outlined style={styles.card}>
            <View>
              <AppText variant="bodyStrong" color="textSecondary">
                7-day average
              </AppText>
              <AppText variant="display">{formatEstimate(average, units)}</AppText>
              {change === null ? null : (
                <AppText color="textSecondary">{describeChange(change, units)}</AppText>
              )}
            </View>
            {drawn.length > 1 ? (
              <>
                <WeightLine
                  weights={weights}
                  to={to}
                  days={DAYS_SHOWN}
                  height={CHART_HEIGHT}
                  dots
                  selected={day}
                />
                <View style={styles.dates}>
                  <AppText variant="tag" color="textSecondary">
                    {formatDate(addDays(to, 1 - DAYS_SHOWN))}
                  </AppText>
                  <AppText variant="tag" color="textSecondary">
                    {to === today ? 'Today' : formatDate(to)}
                  </AppText>
                </View>
                <View style={styles.legend}>
                  <View style={styles.key}>
                    <View style={styles.lineKey} />
                    <AppText variant="caption" color="textSecondary">
                      7-day average
                    </AppText>
                  </View>
                  <View style={styles.key}>
                    <View style={styles.dotKey} />
                    <AppText variant="caption" color="textSecondary">
                      What you logged: {range}
                    </AppText>
                  </View>
                </View>
              </>
            ) : null}
            <AppText variant="caption" color="textSecondary">
              Water and food move your weight up and down every day. The average shows where it
              really goes.
            </AppText>
          </Card>
        )}
      </ScrollView>
    </Page>
  );
}

/** Only the number. Nobody told us if less or more is what you want. */
function describeChange(kg: number, units: Units): string {
  const difference = formatEstimate(Math.abs(kg), units);
  if (difference === `0 ${units}`) return 'Same as last week';
  return `${difference} ${kg > 0 ? 'more' : 'less'} than last week`;
}

const CHART_HEIGHT = 140;

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
  card: {
    gap: spacing.ms,
  },
  dates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  key: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  lineKey: {
    width: 14,
    height: 2,
    borderRadius: radius.full,
    backgroundColor: colors.progress,
  },
  dotKey: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.chartMuted,
  },
});
