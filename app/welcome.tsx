import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useInvite } from '@/cloud/invite';
import { AppText } from '@/components/AppText';
import { BigChoice } from '@/components/BigChoice';
import { Button } from '@/components/Button';
import { FirstWeekCard } from '@/components/FirstWeekCard';
import { HeaderButton } from '@/components/HeaderButton';
import { LinkButton } from '@/components/LinkButton';
import { Pressable } from '@/components/Pressable';
import { Sheet, SheetRow } from '@/components/Sheet';
import { SlideIn } from '@/components/SlideIn';
import { PlayIcon } from '@/components/SolidIcons';
import { SunriseScene } from '@/components/SunriseScene';
import { DaysPerWeek, RestDays } from '@/components/WeekTiles';
import { WorkoutCard } from '@/components/WorkoutCard';
import { getPlan, getPlans, savePlan, setCurrentPlan } from '@/db/plans';
import { EXPERIENCES, GOALS, type Experience, type Goal } from '@/db/schema';
import { getUser, updateUser } from '@/db/user';
import { useBackButton } from '@/hooks/useBackButton';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { formatComingDay, formatTime, toDay } from '@/lib/date';
import { plural } from '@/lib/format';
import { countWorkoutDays, toggleWeekday } from '@/lib/planDraft';
import { SUGGESTED_TIMES, toMoment, type ClockTime } from '@/lib/reminders';
import { suggestRestDays } from '@/lib/week';
import {
  firstDays,
  suggestDays,
  suggestPlan,
  tailorPlan,
  WELCOME_STEPS,
  type WelcomeStep,
} from '@/lib/welcome';
import { xpToEarn } from '@/lib/xp';
import { updateReminders } from '@/notifications/reminders';
import { askForNotifications } from '@/notifications/setup';
import { startPlanned } from '@/stores/session';
import { leaveWelcome } from '@/stores/welcome';
import { colors, radius, screenPadding, size, spacing } from '@/theme';

const GOAL_TEXTS: Record<Goal, { label: string; text: string }> = {
  strength: { label: 'Strength', text: 'Lift heavier, with few reps and long rests' },
  hypertrophy: { label: 'Hypertrophy', text: 'Build muscle, with 8 to 15 reps' },
  endurance: { label: 'Endurance', text: 'Keep going longer, with short rests' },
  general: { label: 'General', text: 'Get fit, with a bit of everything' },
};

const EXPERIENCE_TEXTS: Record<Experience, { label: string; text: string }> = {
  beginner: { label: 'Just starting', text: 'The gym is new to me' },
  inconsistent: { label: 'On and off', text: 'I know my way around, but not every week' },
  regular: { label: 'Most weeks', text: 'Training is part of my week' },
};

const TIME_TEXTS = ['In the morning', 'Around noon', 'In the evening'];

/** The last page, and the questions before it */
const LAST = WELCOME_STEPS.length - 1;

/**
 * Five questions for somebody new, one on each page, and then your first workout. An answer goes
 * on by itself. With each one the sun climbs a bit.
 */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const invited = useInvite(({ code }) => code !== null);

  const [you] = useState(getUser);
  const [starters] = useState(() => getPlans().filter(({ source }) => source === 'starter'));
  const [today] = useState(() => toDay(new Date()));

  const [goal, setGoal] = useState(you.goal);
  const [experience, setExperience] = useState(you.experience);
  /** Null: the days and the plan we suggest */
  const [chosenRestDays, setRestDays] = useState<number[] | null>(null);
  const [chosenPlan, setPlan] = useState<string | null>(null);
  /** Undefined: not answered yet. Null: none. */
  const [reminder, setReminder] = useState<ClockTime | null | undefined>(undefined);

  // If the app was closed halfway, you go on where you were.
  const [step, setStep] = useState<WelcomeStep>(() =>
    you.goal === null ? 'goal' : you.experience === null ? 'experience' : 'days',
  );
  const [from, setFrom] = useState<'here' | 'left' | 'right'>('here');
  const [plansOpen, setPlansOpen] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const index = WELCOME_STEPS.indexOf(step);

  const restDays = useMemo(
    () => chosenRestDays ?? suggestRestDays(suggestDays(experience)),
    [chosenRestDays, experience],
  );
  const days = countWorkoutDays({ restDays });
  const planId = chosenPlan ?? suggestPlan(starters, days, experience)?.id;
  const { starter, draft, isOwn } = useMemo(() => {
    const plan = getPlan(planId!)!;
    return { starter: plan, ...tailorPlan(plan, { goal, restDays }) };
  }, [planId, goal, restDays]);

  // ───────────── Going on and back ─────────────

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const go = useCallback(
    (to: number) => {
      clearTimeout(timer.current);
      setFrom(still === false ? (to > index ? 'right' : 'left') : 'here');
      setStep(WELCOME_STEPS[to]!);
    },
    [index, still],
  );
  const back = useCallback(() => go(index - 1), [go, index]);
  useBackButton(index > 0, back);

  /** You see your answer light up for a moment, before the next question comes. */
  const goOn = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go(index + 1), SEE_ANSWER_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const title = TITLES[step];
  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current) isFirst.current = false;
    else AccessibilityInfo.announceForAccessibility(title);
  }, [title]);

  // ───────────── Answers ─────────────

  const chooseGoal = (next: Goal) => {
    setGoal(next);
    updateUser({ goal: next });
    goOn();
  };

  const chooseExperience = (next: Experience) => {
    // Another answer, so also another suggestion.
    if (next !== experience) setRestDays(null);
    setExperience(next);
    updateUser({ experience: next });
    goOn();
  };

  const changeDays = (next: number[]) => {
    setRestDays(next);
    setPlan(null);
  };

  const chooseReminder = (time: ClockTime | null) => {
    setReminder(time);
    updateUser({ reminderTime: time });
    // Android's own question comes on top. Whatever you answer there, we go on.
    if (time) askForNotifications().then(updateReminders);
    goOn();
  };

  /** Your plan is only saved here, so going back and forth leaves nothing behind. */
  const finish = (next?: () => void) => {
    try {
      setCurrentPlan(isOwn ? savePlan(draft, null) : starter.id);
      next?.();
      leaveWelcome();
      updateReminders();
    } catch (error) {
      console.error('Could not save the plan:', error);
      setSaveFailed(true);
    }
  };

  // ───────────── The pages ─────────────

  const [firstDay] = firstDays(draft, today);
  const firstWorkout = draft.days[0]!;
  const firstName = you.name?.trim().split(/\s+/)[0];

  const pages: Record<WelcomeStep, { text: string; body?: ReactNode; bottom?: ReactNode }> = {
    goal: {
      text: 'Five quick questions, then your first workout is ready.',
      body: GOALS.map((one) => (
        <BigChoice
          key={one}
          {...GOAL_TEXTS[one]}
          selected={goal === one}
          onPress={() => chooseGoal(one)}
        />
      )),
    },
    experience: {
      text: 'It only decides how many days we suggest.',
      body: EXPERIENCES.map((one) => (
        <BigChoice
          key={one}
          {...EXPERIENCE_TEXTS[one]}
          selected={experience === one}
          onPress={() => chooseExperience(one)}
        />
      )),
    },
    days: {
      text: 'Pick what also works in a busy week. You can always add a day.',
      body: (
        <>
          <DaysPerWeek
            restDays={restDays}
            onChoose={(count) => changeDays(suggestRestDays(count))}
          />
          <View style={styles.field}>
            <AppText variant="bodyStrong">Rest days</AppText>
            <RestDays
              restDays={restDays}
              onToggle={(weekday) => changeDays(toggleWeekday(restDays, weekday))}
            />
          </View>
        </>
      ),
      bottom: <Button label="Next" iconAfter={ArrowRight} onPress={() => go(index + 1)} />,
    },
    plan: {
      text: 'You can swap exercises and days whenever you like.',
      body: <FirstWeekCard starter={starter} plan={draft} today={today} />,
      bottom: (
        <>
          <Button label="Use this plan" iconAfter={ArrowRight} onPress={() => go(index + 1)} />
          <View style={styles.links}>
            <LinkButton label="Other plans" onPress={() => setPlansOpen(true)} />
            <LinkButton
              label="Build my own"
              onPress={() => leaveWelcome({ building: restDays })}
            />
          </View>
        </>
      ),
    },
    reminder: {
      text: 'We remind you on your workout days. One message, never more.',
      body: (
        <>
          {SUGGESTED_TIMES.map((time, i) => (
            <BigChoice
              key={time}
              label={TIME_TEXTS[i]!}
              text={formatTime(toMoment(time))}
              selected={reminder === time}
              onPress={() => chooseReminder(time)}
            />
          ))}
          <BigChoice
            label="No reminder"
            text="You find it in Settings if you change your mind"
            selected={reminder === null}
            onPress={() => chooseReminder(null)}
          />
        </>
      ),
    },
    ready: {
      text: invited
        ? 'Your first workout waits for you on Home. Now to your friend’s group.'
        : firstDay === today
          ? 'Your first workout is for today. Start now, or later.'
          : `Your first workout is ${formatComingDay(firstDay!, today)}. At the gym already? Then start now.`,
      body: (
        <WorkoutCard
          label="First workout"
          title={firstWorkout.name}
          exercises={firstWorkout.exercises}
          xp={xpToEarn({ planned: true, comeback: false })}
        />
      ),
      bottom: invited ? (
        <Button label="Go to the group" iconAfter={ArrowRight} onPress={() => finish()} />
      ) : (
        <>
          <Button label="Start Workout" icon={PlayIcon} onPress={() => finish(startPlanned)} />
          <LinkButton label="Look around first" onPress={() => finish()} />
        </>
      ),
    },
  };
  const { text, body, bottom } = pages[step];

  const scene = Math.min(height * 0.36, Math.max(height - ROOM_FOR_ANSWERS, LOWEST_SCENE));

  return (
    <View style={styles.page}>
      <SunriseScene
        height={scene}
        top={insets.top + spacing.xs + size.tapTarget / 2 + spacing.sm}
        progress={index / LAST}
        still={still}
      />

      <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]}>
        {index > 0 ? (
          <HeaderButton icon={ChevronLeft} label="Back" onPress={back} />
        ) : (
          <View style={styles.side} />
        )}
        <View
          accessible
          role="progressbar"
          aria-label={step === 'ready' ? 'All done' : `Question ${index + 1} of ${LAST}`}
          aria-valuemin={0}
          aria-valuemax={LAST}
          aria-valuenow={index}
          style={styles.bars}
        >
          {Array.from({ length: LAST }, (_, bar) => (
            <View key={bar} style={[styles.bar, bar <= index && styles.done]} />
          ))}
        </View>
        {step === 'ready' ? (
          <View style={styles.side} />
        ) : (
          <Pressable
            role="button"
            aria-label="Skip the questions"
            onPress={() => leaveWelcome()}
            style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
          >
            <AppText variant="bodyStrong">Skip</AppText>
          </Pressable>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: scene - (insets.top + spacing.xs + size.tapTarget),
          paddingBottom: bottom ? spacing.md : insets.bottom + spacing.lg,
        }}
      >
        <SlideIn key={step} from={from} style={styles.content}>
          <View style={styles.question}>
            <AppText variant="display" role="heading">
              {step === 'ready' && firstName ? `${title}, ${firstName}` : title}
            </AppText>
            <AppText color="textSecondary">{text}</AppText>
          </View>
          {body}
        </SlideIn>
      </ScrollView>

      {bottom ? (
        <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, spacing.ml) }]}>
          {saveFailed ? (
            <AppText role="alert" color="flame">
              We couldn’t save your plan. Check if your phone has free storage, then try again.
            </AppText>
          ) : null}
          {bottom}
        </View>
      ) : null}

      <Sheet
        open={plansOpen}
        onClose={() => setPlansOpen(false)}
        title="Starter plans"
        text="We fit each one to your days and your goal."
      >
        {starters.map(({ id, name, daysPerWeek }) => (
          <SheetRow
            key={id}
            label={name}
            hint={`${plural(Math.min(daysPerWeek, days), 'day')} a week`}
            selected={id === planId}
            onPress={() => {
              setPlan(id);
              setPlansOpen(false);
            }}
          />
        ))}
      </Sheet>
    </View>
  );
}

const TITLES: Record<WelcomeStep, string> = {
  goal: 'What do you train for?',
  experience: 'How often do you train?',
  days: 'How many days a week?',
  plan: 'Your first week',
  reminder: 'When do you train?',
  ready: 'You’re ready',
};

const SEE_ANSWER_MS = 180;
/** The title and four answers. On a small phone the scene gets lower first. */
const ROOM_FOR_ANSWERS = 480;
const LOWEST_SCENE = 150;

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  side: {
    width: size.tapTarget,
    height: size.tapTarget,
  },
  bars: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  bar: {
    flex: 1,
    height: 5,
    borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  done: {
    backgroundColor: colors.progress,
  },
  skip: {
    minWidth: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  scroll: {
    flex: 1,
  },
  content: {
    gap: spacing.ms,
    paddingHorizontal: screenPadding.page,
  },
  question: {
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  field: {
    gap: spacing.sm,
    paddingTop: spacing.ms,
  },
  bottom: {
    gap: spacing.xs,
    paddingTop: spacing.ms,
    paddingHorizontal: screenPadding.page,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
});
