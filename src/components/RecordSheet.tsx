import { useRouter } from 'expo-router';
import Pencil from 'lucide-react-native/icons/pencil';
import Play from 'lucide-react-native/icons/play';
import Zap from 'lucide-react-native/icons/zap';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { PlanPicture } from '@/components/PlanPicture';
import { ProgressBar } from '@/components/ProgressBar';
import { WorkoutCard } from '@/components/WorkoutCard';
import { countWorkoutsInWeek, getNextWorkout, hasWorkoutOn } from '@/db/workouts';
import { useBackButton } from '@/hooks/useBackButton';
import { toDay, weekdayOf } from '@/lib/date';
import { plural } from '@/lib/format';
import { toPercent, toProgress } from '@/lib/progress';
import { startEmpty, startPlanned } from '@/stores/session';
import { colors, radius, shadow, size, spacing } from '@/theme';

type RecordSheetProps = {
  /** Turns true when it should slide away */
  closing: boolean;
  onClose: () => void;
  /** It has slid away and can be removed. */
  onClosed: () => void;
};

function readRecord() {
  const today = toDay(new Date());
  const next = getNextWorkout();
  return {
    next,
    weekProgress: next ? toProgress(countWorkoutsInWeek(today), next.plan.daysPerWeek) : 0,
    // On a rest day, or after today's workout, this one is for later. You can still start it.
    isForToday: !next?.plan.restDays.includes(weekdayOf(today)) && !hasWorkoutOn(today),
  };
}

/** Today's workout, ready to start. Slides up over the page you are on. */
export function RecordSheet({ closing, onClose, onClosed }: RecordSheetProps) {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const [{ next, weekProgress, isForToday }] = useState(readRecord);

  const [shown] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const slide = Animated.timing(shown, {
      toValue: closing ? 0 : 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    slide.start(({ finished }) => {
      if (finished && closing) onClosed();
    });
    return () => slide.stop();
  }, [closing, onClosed, shown]);

  useBackButton(!closing, onClose);

  const start = (startWorkout: () => void) => {
    // A quick second tap must not open the workout twice.
    if (closing) return;
    startWorkout();
    onClose();
    router.push('/workout');
  };

  const choosePlan = () => {
    onClose();
    router.navigate('/plans');
  };

  const emptyWorkout = (
    <Pressable
      role="button"
      onPress={() => start(startEmpty)}
      style={({ pressed }) => [styles.empty, pressed && styles.pressed]}
    >
      <Zap size={ICON_SIZE} color={colors.primary} fill={colors.primary} />
      <AppText variant="bodyStrong" color="primary">
        Start an empty workout
      </AppText>
    </Pressable>
  );

  return (
    <View style={styles.frame} accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: shown }]}>
        <Pressable role="button" aria-label="Close" onPress={onClose} style={styles.outside} />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          {
            transform: [
              { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) },
            ],
          },
        ]}
      >
        <View style={styles.handle} />
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          {next ? (
            <>
              <View style={styles.plan}>
                <AppText variant="tag" color="textSecondary" style={styles.label}>
                  Current plan
                </AppText>
                <View style={styles.planRow}>
                  <PlanPicture planId={next.plan.id} style={styles.picture} />
                  <View style={styles.planName}>
                    <AppText variant="cardTitle" numberOfLines={2}>
                      {next.plan.name}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      {plural(next.plan.daysPerWeek, 'day')} / week
                    </AppText>
                  </View>
                  <Pressable
                    role="button"
                    onPress={choosePlan}
                    style={({ pressed }) => [styles.change, pressed && styles.pressed]}
                  >
                    <Pencil size={size.iconTiny} color={colors.textSecondary} />
                    <AppText variant="captionStrong" color="textSecondary">
                      Change plan
                    </AppText>
                  </Pressable>
                </View>
              </View>

              <WorkoutCard
                label={isForToday ? "Today's workout" : 'Next workout'}
                name={next.day.name}
                exercises={next.day.exercises}
              >
                <View style={styles.week}>
                  <ProgressBar progress={weekProgress} />
                  <AppText variant="caption" color="textSecondary">
                    Week’s progress · {toPercent(weekProgress)}%
                  </AppText>
                </View>
              </WorkoutCard>

              <View style={styles.buttons}>
                {emptyWorkout}
                <Button
                  label="Start Workout"
                  icon={Play}
                  solidIcon
                  compact
                  onPress={() => start(startPlanned)}
                />
              </View>
            </>
          ) : (
            <>
              <View style={styles.noPlan}>
                <AppText variant="title" role="heading">
                  Ready when you are
                </AppText>
                <AppText color="textSecondary">
                  Pick a plan and your next workout waits here. Or just start and add exercises as
                  you go.
                </AppText>
              </View>
              <View style={styles.buttons}>
                {emptyWorkout}
                <Button label="Pick a plan" compact onPress={choosePlan} />
              </View>
            </>
          )}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const ICON_SIZE = 16;
/** How far the invisible frame around "Change plan" sticks out above and below the row */
const CHANGE_OVERHANG = -4;

const styles = StyleSheet.create({
  frame: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    // The sheet comes out from behind the tab bar.
    overflow: 'hidden',
  },
  outside: {
    flex: 1,
    backgroundColor: colors.backdrop,
  },
  sheet: {
    maxHeight: '92%',
    paddingTop: 14,
    borderTopLeftRadius: radius.sheetLarge,
    borderTopRightRadius: radius.sheetLarge,
    backgroundColor: colors.recordSheet,
    boxShadow: shadow.sheet,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  scroll: {
    flexGrow: 0,
  },
  content: {
    gap: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  plan: {
    gap: spacing.ms,
    padding: spacing.md,
    paddingTop: 14,
    paddingBottom: spacing.sm,
  },
  label: {
    letterSpacing: 0.1,
    textTransform: 'uppercase',
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  picture: {
    width: 54,
    height: 51,
    borderRadius: radius.field,
  },
  planName: {
    flex: 1,
    gap: 2,
  },
  change: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginVertical: CHANGE_OVERHANG,
  },
  week: {
    gap: spacing.sm,
  },
  buttons: {
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  empty: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  noPlan: {
    gap: spacing.sm,
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
});
