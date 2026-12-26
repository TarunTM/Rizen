import { useFocusEffect, useRouter } from 'expo-router';
import Ellipsis from 'lucide-react-native/icons/ellipsis';
import UserPlus from 'lucide-react-native/icons/user-plus';
import { useCallback, useState, type ReactNode } from 'react';
import { ActivityIndicator, Share, StyleSheet, View } from 'react-native';

import { useAccount } from '@/cloud/account';
import { leaveGroup, loadGroup, nudge, removeMember, resetCode, useGroup } from '@/cloud/group';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Checkins } from '@/components/Checkins';
import { GroupHeaderCard } from '@/components/GroupHeaderCard';
import { GroupMenu, type GroupQuestion } from '@/components/GroupMenu';
import { IconButton } from '@/components/IconButton';
import { Leaderboard } from '@/components/Leaderboard';
import { Screen } from '@/components/Screen';
import { explainError, isOffline } from '@/lib/cloudErrors';
import { formatMoment, toDay } from '@/lib/date';
import { inviteText, type Group } from '@/lib/group';
import { colors, screenPadding, spacing } from '@/theme';

/** How is my crew doing this week? */
export default function GroupsScreen() {
  const router = useRouter();
  const { status, userId, validUntil } = useAccount();
  const { group, loadedAt, loading, error } = useGroup();
  const [question, setQuestion] = useState<GroupQuestion | null>(null);
  /** What went wrong with the last thing you did */
  const [problem, setProblem] = useState<string | null>(null);
  const [pulled, setPulled] = useState(false);

  // Each time you open the tab, and when the server is there again: your friends may have trained.
  useFocusEffect(
    useCallback(() => {
      if (userId) loadGroup();
      return () => setProblem(null);
    }, [userId, validUntil]),
  );

  const refresh = async () => {
    setPulled(true);
    setProblem(null);
    await loadGroup();
    setPulled(false);
  };

  const run = async (step: () => Promise<void>) => {
    setQuestion(null);
    setProblem(null);
    try {
      await step();
    } catch (reason) {
      setProblem(explainError(reason));
    }
  };

  const share = async (shown: Group) => {
    setQuestion(null);
    try {
      await Share.share({ message: inviteText(shown) });
    } catch (reason) {
      console.warn('Could not share the code:', reason);
    }
  };

  const content = () => {
    if (status === 'unknown') return null;
    if (status === 'signed out') {
      return (
        <Intro
          title="Better with friends"
          text="Make a small group with the people you train with. See who trained this week, and give each other a nudge."
          note="Private: only people with your code can join."
        >
          <Button label="Log in or sign up" onPress={() => router.navigate('/sign-in')} />
        </Intro>
      );
    }
    if (loadedAt === null) {
      return error && !loading ? (
        <Intro title="We can’t load your group" text={explainError(error)}>
          <Button label="Try again" onPress={loadGroup} />
        </Intro>
      ) : (
        <ActivityIndicator color={colors.primary} size="large" style={styles.waiting} />
      );
    }
    if (!group) {
      return (
        <Intro
          title="Find your crew"
          text="Start a group and share its code, or join a friend’s group."
        >
          <Button label="Create a group" onPress={() => router.navigate('/group/new')} />
          <Button
            label="Join with a code"
            variant="secondary"
            onPress={() => router.navigate('/group/join')}
          />
        </Intro>
      );
    }

    const today = toDay(new Date());
    const you = group.members.find(({ id }) => id === group.youId);
    return (
      <>
        {group.nudgedBy && !you?.trainedToday ? (
          <Card style={styles.nudged}>
            <AppText variant="cardTitle">{group.nudgedBy} is thinking of you</AppText>
            <AppText color="textSecondary">Let’s get back in. Even a short workout counts.</AppText>
          </Card>
        ) : null}

        <GroupHeaderCard group={group} />

        {group.members.length === 1 ? (
          <Card>
            <AppText variant="cardTitle">It’s quiet in here</AppText>
            <AppText color="textSecondary">
              Send your friends the code. The first one makes the difference.
            </AppText>
            <View style={styles.introButtons}>
              <Button
                label="Invite friends"
                icon={UserPlus}
                compact
                flat
                onPress={() => setQuestion({ kind: 'invite' })}
              />
            </View>
          </Card>
        ) : null}

        <Section title="This week" hint="Starts again on Monday">
          <Leaderboard
            group={group}
            onNudge={(member) => run(() => nudge(member.id))}
            onMember={
              group.ownerId === group.youId
                ? (member) => setQuestion({ kind: 'remove', member })
                : undefined
            }
          />
        </Section>
        <Section title="Today">
          <Checkins group={group} today={today} />
        </Section>
      </>
    );
  };

  return (
    <Screen
      onRefresh={userId ? refresh : undefined}
      refreshing={pulled}
      contentStyle={styles.content}
    >
      <View style={styles.header}>
        <AppText variant="display" role="heading" style={styles.title}>
          Groups
        </AppText>
        {status === 'signed in' && group ? (
          <View style={styles.buttons}>
            <IconButton
              icon={UserPlus}
              label="Invite friends"
              onPress={() => setQuestion({ kind: 'invite' })}
            />
            <IconButton
              icon={Ellipsis}
              label="More about this group"
              onPress={() => setQuestion({ kind: 'menu' })}
            />
          </View>
        ) : null}
      </View>

      {problem ? (
        <AppText role="alert" color="flame">
          {problem}
        </AppText>
      ) : error && loadedAt !== null && !loading ? (
        <AppText variant="caption" color="textSecondary">
          {isOffline(error) ? 'No connection' : 'We can’t reach your group right now'}. Last updated{' '}
          {formatMoment(new Date(loadedAt), new Date())}.
        </AppText>
      ) : null}

      <View style={styles.cards}>{content()}</View>

      {group ? (
        <GroupMenu
          group={group}
          question={question}
          onQuestion={setQuestion}
          onShare={() => share(group)}
          onNewCode={() => run(resetCode)}
          onLeave={() => run(leaveGroup)}
          onRemove={(member) => run(() => removeMember(member.id))}
        />
      ) : null}
    </Screen>
  );
}

type IntroProps = { title: string; text: string; note?: string; children: ReactNode };

/** What the page says as long as there is no group */
function Intro({ title, text, note, children }: IntroProps) {
  return (
    <Card style={styles.intro}>
      <AppText variant="title" role="heading">
        {title}
      </AppText>
      <AppText color="textSecondary">{text}</AppText>
      {note ? <AppText color="textSecondary">{note}</AppText> : null}
      <View style={styles.introButtons}>{children}</View>
    </Card>
  );
}

type SectionProps = { title: string; hint?: string; children: ReactNode };

function Section({ title, hint, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitle}>
        <AppText variant="label" color="textSecondary" role="heading" style={styles.title}>
          {title}
        </AppText>
        {hint ? (
          <AppText variant="caption" color="textSecondary">
            {hint}
          </AppText>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.ms,
  },
  cards: {
    gap: spacing.md,
    // Cards sit closer to the edge of the screen than text.
    marginHorizontal: screenPadding.tabCard - screenPadding.tab,
  },
  waiting: {
    paddingVertical: spacing.xl,
  },
  nudged: {
    borderWidth: 1,
    borderColor: colors.primaryFaint,
  },
  intro: {
    paddingVertical: spacing.lg,
  },
  introButtons: {
    gap: spacing.ms,
    paddingTop: spacing.sm,
  },
  section: {
    gap: spacing.ms,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenPadding.tab - screenPadding.tabCard,
  },
});
