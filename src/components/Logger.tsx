import { useFocusEffect, useRouter } from 'expo-router';
import Check from 'lucide-react-native/icons/check';
import Plus from 'lucide-react-native/icons/plus';
import { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FinishSheet, type FinishQuestion } from '@/components/FinishSheet';
import { KeepInViewList } from '@/components/KeepInView';
import { Keypad } from '@/components/Keypad';
import { LoggerExercise } from '@/components/LoggerExercise';
import { LoggerHeader } from '@/components/LoggerHeader';
import { LoggerMenu } from '@/components/LoggerMenu';
import { Pressable } from '@/components/Pressable';
import { RestBar } from '@/components/RestBar';
import { findSet, isDone, totalsOf, type Session } from '@/lib/session';
import {
  closeKeypad,
  keepTraining,
  openCurrentExercise,
  seemsForgotten,
  useLogger,
} from '@/stores/logger';
import { discardSession, finishSession, useSession } from '@/stores/session';
import { colors, radius, size, spacing } from '@/theme';

/** The live workout: all exercises in one list, the current one open. */
export function Logger({ session }: { session: Session }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { openId, editing } = useLogger();
  const saveFailed = useSession((state) => state.saveFailed);

  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [question, setQuestion] = useState<FinishQuestion | null>(null);

  // Starts where you are, also after the app was closed. Leaving the page ends the typing.
  useEffect(() => {
    openCurrentExercise();
    return closeKeypad;
  }, []);

  // Asked when this page opens, and when you come back to the app with this page open. Not while
  // another page is on top: the answer can close this one.
  useFocusEffect(
    useCallback(() => {
      const askIfForgotten = () => {
        if (!seemsForgotten()) return;
        closeKeypad();
        setMenuOpen(false);
        setQuestion('forgotten');
      };
      askIfForgotten();
      const listener = AppState.addEventListener('change', (state) => {
        if (state === 'active') askIfForgotten();
      });
      return () => listener.remove();
    }, []),
  );

  const openMenu = useCallback((exerciseId: string) => {
    closeKeypad();
    setMenuFor(exerciseId);
    setMenuOpen(true);
  }, []);

  // The page you came from. There is none if the logger opened by itself.
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const { done, total } = totalsOf(session);
  const allDone = total > 0 && done === total;

  const finish = () => {
    const id = finishSession();
    if (id) router.replace({ pathname: '/workout/summary/[id]', params: { id } });
    // Not saved: the workout stays open, with the warning at the top.
    else setQuestion(null);
  };

  const askToFinish = () => {
    closeKeypad();
    if (allDone) finish();
    else setQuestion(done === 0 ? 'nothing done' : 'sets left');
  };

  // Whatever we asked, the answer is: still training.
  const closeQuestion = () => {
    keepTraining();
    setQuestion(null);
  };

  const discard = () => {
    // You came for another question. Ask before it deletes sets you ticked.
    if (question === 'forgotten' && done > 0) setQuestion('discard');
    else if (discardSession()) leave();
    else setQuestion(null);
  };

  const editedSet = editing && findSet(session, editing.setId);

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <LoggerHeader session={session} onLeave={leave} onFinish={askToFinish} />

      <KeepInViewList style={styles.list}>
        {saveFailed ? (
          <View role="alert" style={styles.warning}>
            <AppText variant="bodyStrong">Your last change isn’t saved yet</AppText>
            <AppText variant="caption" color="textSecondary">
              Check if your phone has free storage. We try again with your next tap.
            </AppText>
          </View>
        ) : null}

        {session.exercises.map((item) => (
          <LoggerExercise
            key={item.exercise.id}
            item={item}
            open={item.exercise.id === openId}
            onMenu={openMenu}
          />
        ))}

        {session.exercises.length === 0 ? (
          <View style={styles.empty}>
            <AppText variant="title">What’s first?</AppText>
            <AppText color="textSecondary">
              Add an exercise and log your sets. Everything is saved as you go.
            </AppText>
          </View>
        ) : null}

        <Button
          label="Add exercise"
          icon={Plus}
          variant={session.exercises.length === 0 ? 'primary' : 'secondary'}
          onPress={() => {
            closeKeypad();
            router.navigate('/workout/add');
          }}
        />
        <Pressable
          role="button"
          onPress={() => {
            closeKeypad();
            setQuestion('discard');
          }}
          style={({ pressed }) => [styles.discard, pressed && styles.pressed]}
        >
          <AppText variant="bodyStrong" color="danger">
            Discard workout
          </AppText>
        </Pressable>
      </KeepInViewList>

      <View style={[styles.bottom, { paddingBottom: insets.bottom }]}>
        {session.rest ? <RestBar rest={session.rest} session={session} openId={openId} /> : null}
        {editing && editedSet ? (
          <Keypad field={editing.field} done={isDone(editedSet)} />
        ) : allDone ? (
          <View style={styles.finish}>
            <Button label="Finish workout" icon={Check} onPress={finish} />
          </View>
        ) : null}
      </View>

      <LoggerMenu
        session={session}
        exerciseId={menuFor}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <FinishSheet
        session={session}
        question={question}
        onClose={closeQuestion}
        onFinish={finish}
        onDiscard={discard}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  list: {
    gap: spacing.ms,
    paddingVertical: spacing.ms,
    paddingHorizontal: spacing.sm,
  },
  warning: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.dangerFaint,
  },
  empty: {
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  discard: {
    minHeight: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    backgroundColor: colors.bg,
  },
  finish: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderFaint,
  },
  pressed: {
    opacity: 0.7,
  },
});
