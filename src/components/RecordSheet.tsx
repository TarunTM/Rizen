import { useRouter } from 'expo-router';
import Pencil from 'lucide-react-native/icons/pencil';
import { use, useEffect, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LinkButton } from '@/components/LinkButton';
import { NavigationHeight } from '@/components/NavigationHeight';
import { PlanPicture } from '@/components/PlanPicture';
import { Pressable } from '@/components/Pressable';
import { ProgressBar } from '@/components/ProgressBar';
import { BoltIcon, PlayIcon } from '@/components/SolidIcons';
import { WorkoutCard } from '@/components/WorkoutCard';
import { readToday } from '@/db/today';
import { useBackButton } from '@/hooks/useBackButton';
import { plural } from '@/lib/format';
import { toPercent, toProgress } from '@/lib/progress';
import { xpToEarn } from '@/lib/xp';
import { startEmpty, startPlanned } from '@/stores/session';
import { colors, radius, shadow, size, spacing } from '@/theme';

type RecordSheetProps = {
  /** Turns true when it should slide away */
  closing: boolean;
  onClose: () => void;
  /** It has slid away and can be removed. */
  onClosed: () => void;
};

/** Today's workout, ready to start. Slides up over the page you are on. */
export function RecordSheet({ closing, onClose, onClosed }: RecordSheetProps) {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const below = use(NavigationHeight) ?? 0;
  const [{ todo, next, exercises, week, weekSoFar }] = useState(readToday);
  const isComeback = todo === 'comeback';
  // On a rest day, or after today's workout, this one is for later. You can still start it.
  const isForLater = todo === 'rest' || todo === 'done';
  const label = isForLater ? 'Next workout' : 'Today’s workout';
  const weekProgress = toProgress(week.done, week.goal);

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
    router.navigate('/workout');
  };

  const choosePlan = () => {
    onClose();
    router.navigate('/plans');
  };

  const emptyWorkout = (
    <LinkButton
      label={isComeback ? 'Empty workout' : 'Start an empty workout'}
      icon={BoltIcon}
      onPress={() => start(startEmpty)}
    />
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
                <AppText variant="caption" color="textTertiary">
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
                label={isComeback ? 'Welcome back' : label}
                title={next.day.name}
                exercises={exercises}
                xp={xpToEarn({ planned: true, comeback: isComeback }, weekSoFar)}
              >
                <View style={styles.week}>
                  <ProgressBar progress={weekProgress} />
                  <AppText variant="caption" color="textSecondary">
                    Week’s progress · {toPercent(weekProgress)}%
                  </AppText>
                </View>
              </WorkoutCard>
            </>
          ) : (
            <View style={styles.noPlan}>
              <AppText variant="title" role="heading">
                Ready when you are
              </AppText>
              <AppText color="textSecondary">
                Pick a plan and your next workout waits here. Or just start and add exercises as
                you go.
              </AppText>
            </View>
          )}
        </ScrollView>
        {/* Not part of what scrolls: on a small phone it would hide behind the navigation. */}
        <View style={[styles.buttons, { paddingBottom: below + spacing.ml }]}>
          {next ? (
            <>
              {isComeback ? (
                <View style={styles.links}>
                  <LinkButton label="Full workout" onPress={() => start(startPlanned)} />
                  {emptyWorkout}
                </View>
              ) : (
                emptyWorkout
              )}
              <Button
                label={isComeback ? 'Start Comeback' : 'Start Workout'}
                icon={PlayIcon}
                compact
                onPress={() => start(() => startPlanned({ short: isComeback }))}
              />
            </>
          ) : (
            <>
              {emptyWorkout}
              <Button label="Pick a plan" compact onPress={choosePlan} />
            </>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

/** How far the invisible frame around "Change plan" sticks out above and below the row */
const CHANGE_OVERHANG = -4;

const styles = StyleSheet.create({
  frame: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  outside: {
    flex: 1,
    backgroundColor: colors.backdrop,
  },
  sheet: {
    maxHeight: '92%',
    paddingTop: 14,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    backgroundColor: colors.surface,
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
    paddingHorizontal: spacing.md,
  },
  plan: {
    gap: spacing.ms,
    padding: spacing.md,
    paddingTop: 14,
    paddingBottom: spacing.sm,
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
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  noPlan: {
    gap: spacing.sm,
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
});
