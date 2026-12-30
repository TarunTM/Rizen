import { useRouter } from 'expo-router';
import Pencil from 'lucide-react-native/icons/pencil';
import Weight from 'lucide-react-native/icons/weight';
import { use, useEffect, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LinkButton } from '@/components/LinkButton';
import { NavigationHeight } from '@/components/NavigationHeight';
import { Pressable } from '@/components/Pressable';
import { ProgressBar } from '@/components/ProgressBar';
import { BoltIcon, PlayIcon } from '@/components/SolidIcons';
import { WorkoutCard } from '@/components/WorkoutCard';
import { getLastWeight } from '@/db/daily';
import { readToday } from '@/db/today';
import { useBackButton } from '@/hooks/useBackButton';
import { toProgress } from '@/lib/progress';
import { xpToEarn } from '@/lib/xp';
import { formatWeight } from '@/lib/units';
import { startEmpty, startPlanned } from '@/stores/session';
import { useUnits } from '@/stores/units';
import { colors, glass, radius, shadow, size, spacing } from '@/theme';

type RecordSheetProps = {
  /** Turns true when it should slide away */
  closing: boolean;
  onClose: () => void;
  /** It has slid away and can be removed. */
  onClosed: () => void;
};

/** Today's workout, ready to start, and your weight. Slides up over the page you are on. */
export function RecordSheet({ closing, onClose, onClosed }: RecordSheetProps) {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const below = use(NavigationHeight) ?? 0;
  const units = useUnits();
  const [{ today, todo, next, exercises, week, weekSoFar }] = useState(readToday);
  const [lastWeight] = useState(getLastWeight);
  const isComeback = todo === 'comeback';
  // On a rest day, or after today's workout, this one is for later. You can still start it.
  const isForLater = todo === 'rest' || todo === 'done';
  const label = isForLater ? 'Next workout' : 'Today’s workout';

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

  const logWeight = () => {
    onClose();
    router.navigate('/weight');
  };
  const weight = lastWeight && `${formatWeight(lastWeight.value, units)} ${units}`;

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
          <Pressable
            role="button"
            onPress={logWeight}
            style={({ pressed }) => [styles.quickLog, pressed && styles.pressed]}
          >
            <View style={styles.quickIcon}>
              <Weight size={size.iconMedium} color={colors.text} />
            </View>
            <View style={styles.quickText}>
              <AppText variant="bodyStrong">Log weight</AppText>
              <AppText variant="caption" color="textTertiary">
                {!weight ? 'Once a day, if you like' : `${lastWeight.day === today ? 'Today' : 'Last'}: ${weight}`}
              </AppText>
            </View>
          </Pressable>

          {next ? (
            <WorkoutCard
              label={isComeback ? 'Welcome back' : label}
              action={
                <Pressable
                  role="button"
                  onPress={choosePlan}
                  style={({ pressed }) => [styles.changeArea, pressed && styles.pressed]}
                >
                  <View style={styles.change}>
                    <Pencil size={size.iconTiny} color={colors.textSecondary} />
                    <AppText variant="captionStrong" color="textSecondary">
                      Change plan
                    </AppText>
                  </View>
                </Pressable>
              }
              title={next.day.name}
              exercises={exercises}
              xp={xpToEarn({ planned: true, comeback: isComeback }, weekSoFar)}
            >
              <View style={styles.week}>
                <View style={styles.weekText}>
                  <AppText
                    variant="captionStrong"
                    color="textSecondary"
                    numberOfLines={1}
                    style={styles.planName}
                  >
                    {next.plan.name}
                  </AppText>
                  <AppText variant="caption" color="textTertiary">
                    {week.done} of {week.goal} this week
                  </AppText>
                </View>
                <ProgressBar progress={toProgress(week.done, week.goal)} />
              </View>
            </WorkoutCard>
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
    ...glass.sheet,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderBottomWidth: 0,
    boxShadow: shadow.sheet,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.progressFaint,
  },
  scroll: {
    flexGrow: 0,
  },
  content: {
    gap: spacing.ms,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  quickLog: {
    ...glass.card,
    borderRadius: radius.small,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    padding: 14,
  },
  quickIcon: {
    width: size.roundButton,
    height: size.roundButton,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.fill,
  },
  quickText: {
    flex: 1,
    gap: 2,
  },
  // Drawn 32 high as in Figma, 48 to tap. The invisible frame may overlap the space around it.
  changeArea: {
    minHeight: size.tapTarget,
    justifyContent: 'center',
    marginVertical: (size.pillSmallHeight - size.tapTarget) / 2,
  },
  change: {
    minHeight: size.pillSmallHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.ms,
    borderRadius: radius.full,
    backgroundColor: colors.fill,
  },
  week: {
    gap: spacing.sm,
  },
  weekText: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.ms,
  },
  planName: {
    flex: 1,
  },
  buttons: {
    gap: spacing.xs,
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
