import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import Ellipsis from 'lucide-react-native/icons/ellipsis';
import UserPlus from 'lucide-react-native/icons/user-plus';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, ScrollView, Share, StyleSheet, View } from 'react-native';

import { useAccount } from '@/cloud/account';
import { leaveGroup, loadGroups, nudge, removeMember, resetCode, useGroups } from '@/cloud/group';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Checkins } from '@/components/Checkins';
import { GroupHeaderCard } from '@/components/GroupHeaderCard';
import { GroupMenu, type GroupQuestion } from '@/components/GroupMenu';
import { GroupsNotice } from '@/components/GroupsNotice';
import { IconButton } from '@/components/IconButton';
import { Leaderboard } from '@/components/Leaderboard';
import { MessageCard } from '@/components/MessageCard';
import { NudgeCard } from '@/components/NudgeCard';
import { Page } from '@/components/Page';
import { pullToRefresh } from '@/components/Screen';
import { useFreshGroups } from '@/hooks/useFreshGroups';
import { explainError } from '@/lib/cloudErrors';
import { toDay } from '@/lib/date';
import { inviteText, nudgeFrom, type Group } from '@/lib/group';
import { colors, screenPadding, spacing } from '@/theme';

/** One group: this week's leaderboard, and who trained today. */
export default function GroupScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status } = useAccount();
  const { groups, loadedAt, loading, error } = useGroups();
  const { refreshing, refresh } = useFreshGroups();
  const [question, setQuestion] = useState<GroupQuestion | null>(null);
  /** What went wrong with the last thing you did */
  const [problem, setProblem] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const group = groups.find((one) => one.id === id);

  /** True if it worked. */
  const run = async (step: () => Promise<void>): Promise<boolean> => {
    setQuestion(null);
    setProblem(null);
    try {
      await step();
      return true;
    } catch (reason) {
      setProblem(explainError(reason));
      return false;
    }
  };

  const leave = async () => {
    setLeaving(true);
    if (await run(() => leaveGroup(id))) router.dismissTo('/groups');
    else setLeaving(false);
  };

  const share = async (shown: Group) => {
    setQuestion(null);
    try {
      await Share.share({ message: inviteText(shown) });
    } catch (reason) {
      console.warn('Could not share the code:', reason);
    }
  };

  const invite = () => setQuestion({ kind: 'invite' });

  const content = () => {
    if (leaving || (!group && loadedAt === null && (loading || !error))) {
      return <ActivityIndicator color={colors.primary} size="large" style={styles.waiting} />;
    }
    if (!group) {
      return loadedAt === null ? (
        <MessageCard title="We can’t load this group" text={explainError(error)}>
          <Button label="Try again" onPress={loadGroups} />
        </MessageCard>
      ) : (
        <MessageCard
          title="This group isn’t on your list"
          text="It may have ended, or you are no longer in it. You can come back with a code."
        >
          <Button label="See your groups" onPress={() => router.dismissTo('/groups')} />
        </MessageCard>
      );
    }

    const from = nudgeFrom([group]);
    return (
      <>
        {from ? <NudgeCard from={from} /> : null}
        <GroupHeaderCard group={group} onInvite={invite} />

        {group.members.length === 1 ? (
          <Card>
            <AppText variant="cardTitle">It’s quiet in here</AppText>
            <AppText color="textSecondary">
              Send your friends the code. The first one makes the difference.
            </AppText>
            <View style={styles.quietButton}>
              <Button label="Invite friends" icon={UserPlus} compact flat onPress={invite} />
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
          <Checkins group={group} today={toDay(new Date())} />
        </Section>
      </>
    );
  };

  if (status === 'signed out') return <Redirect href="/groups" />;

  return (
    <Page
      title="Group"
      action={
        group && !leaving ? (
          <IconButton
            icon={Ellipsis}
            label="More about this group"
            onPress={() => setQuestion({ kind: 'menu' })}
          />
        ) : undefined
      }
    >
      <ScrollView
        refreshControl={pullToRefresh(refresh, refreshing)}
        contentContainerStyle={styles.content}
      >
        <View style={styles.notice}>
          <GroupsNotice problem={problem} />
        </View>
        {content()}
      </ScrollView>

      {group && !leaving ? (
        <GroupMenu
          group={group}
          question={question}
          onQuestion={setQuestion}
          onShare={() => share(group)}
          onNewCode={() => run(() => resetCode(group.id))}
          onLeave={leave}
          onRemove={(member) => run(() => removeMember(group.id, member.id))}
        />
      ) : null}
    </Page>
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
    paddingBottom: spacing.xl,
    // As on a tab: the names on the leaderboard need the room.
    paddingHorizontal: screenPadding.tabCard,
  },
  notice: {
    paddingHorizontal: screenPadding.page - screenPadding.tabCard,
  },
  waiting: {
    paddingVertical: spacing.xl,
  },
  quietButton: {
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
  title: {
    flex: 1,
  },
});
