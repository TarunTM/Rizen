import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import EllipsisVertical from 'lucide-react-native/icons/ellipsis-vertical';
import UserPlus from 'lucide-react-native/icons/user-plus';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAccount } from '@/cloud/account';
import {
  leaveGroup,
  loadGroups,
  nudge,
  pickCharacter,
  removeMember,
  resetCode,
  useGroups,
} from '@/cloud/group';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { CharacterSheet } from '@/components/CharacterSheet';
import { GroupIcon } from '@/components/GroupIcon';
import { GroupMenu, type GroupQuestion } from '@/components/GroupMenu';
import { GroupsNotice } from '@/components/GroupsNotice';
import { GroupToday } from '@/components/GroupToday';
import { IconButton } from '@/components/IconButton';
import { LeaderboardScene } from '@/components/LeaderboardScene';
import { MemberSheet } from '@/components/MemberSheet';
import { MessageCard } from '@/components/MessageCard';
import { NudgeBubble } from '@/components/NudgeBubble';
import { Page } from '@/components/Page';
import { pullToRefresh } from '@/components/Screen';
import { Segments } from '@/components/Segments';
import { Skeleton, SkeletonShape } from '@/components/Skeleton';
import { useFreshGroups } from '@/hooks/useFreshGroups';
import { charactersOf } from '@/lib/characters';
import { explainError } from '@/lib/cloudErrors';
import { toDay } from '@/lib/date';
import { plural } from '@/lib/format';
import { describeYou, type Group, type Period } from '@/lib/group';
import { inviteText } from '@/lib/links';
import { screenPadding, spacing } from '@/theme';

const PERIODS = [
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
] as const satisfies { id: Period; label: string }[];

/** One group: the leaderboard, and who trained today. */
export default function GroupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status } = useAccount();
  const { groups, loadedAt, loading, error } = useGroups();
  const { refreshing, refresh } = useFreshGroups();
  const [period, setPeriod] = useState<Period>('week');
  const [question, setQuestion] = useState<GroupQuestion | null>(null);
  /** What went wrong with the last thing you did */
  const [problem, setProblem] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const group = groups.find((one) => one.id === id);
  const today = toDay(new Date());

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
      console.warn('Could not share the link:', reason);
    }
  };

  const invite = () => setQuestion({ kind: 'invite' });

  const content = () => {
    if (leaving || (!group && loadedAt === null && (loading || !error))) {
      return (
        <Skeleton style={styles.loading}>
          <SkeletonShape width={184} height={28} />
          <SkeletonShape width={240} height={14} />
          <SkeletonShape width={270} height={48} round />
        </Skeleton>
      );
    }
    if (!group) {
      return (
        <View style={styles.card}>
          {loadedAt === null ? (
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
          )}
        </View>
      );
    }

    return (
      <>
        <View style={styles.top}>
          <NudgeBubble group={group} />
          <View style={styles.title}>
            <AppText variant="display" role="heading">
              Leaderboard
            </AppText>
            <AppText color="textSecondary">{describeYou(group, period, today)}</AppText>
          </View>
          <View style={styles.periods}>
            <Segments options={PERIODS} value={period} onChange={setPeriod} />
          </View>
        </View>
        <LeaderboardScene
          group={group}
          period={period}
          today={today}
          onMember={({ id: memberId }) => setQuestion({ kind: 'member', memberId })}
          onInvite={invite}
        />
        <View style={styles.card}>
          <GroupToday
            group={group}
            onMember={({ id: memberId }) => setQuestion({ kind: 'member', memberId })}
            onNudge={(member) => run(() => nudge(member.id))}
          />
        </View>
      </>
    );
  };

  if (status === 'signed out') return <Redirect href="/groups" />;

  const shown = leaving ? undefined : group;
  const opened =
    question?.kind === 'member'
      ? shown?.members.find((member) => member.id === question.memberId)
      : undefined;

  return (
    <Page
      title={shown?.name ?? 'Group'}
      picture={shown ? <GroupIcon id={shown.icon} size="small" /> : undefined}
      subtitle={shown ? plural(shown.members.length, 'member') : undefined}
      action={
        shown ? (
          <>
            <IconButton icon={UserPlus} label="Invite friends" onPress={invite} />
            <IconButton
              icon={EllipsisVertical}
              label="More about this group"
              onPress={() => setQuestion({ kind: 'menu' })}
            />
          </>
        ) : undefined
      }
    >
      <ScrollView
        refreshControl={pullToRefresh(refresh, refreshing)}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        <View style={styles.notice}>
          <GroupsNotice problem={problem} />
        </View>
        {content()}
      </ScrollView>

      {shown ? (
        <>
          <GroupMenu
            group={shown}
            question={question}
            onQuestion={setQuestion}
            onShare={() => share(shown)}
            onNewCode={() => run(() => resetCode(shown.id))}
            onLeave={leave}
            onRemove={(member) => run(() => removeMember(shown.id, member.id))}
          />
          {opened ? (
            <MemberSheet
              group={shown}
              member={opened}
              today={today}
              onClose={() => setQuestion(null)}
              onNudge={() => run(() => nudge(opened.id))}
              onRemove={() => setQuestion({ kind: 'remove', member: opened })}
              onChangeCharacter={() => setQuestion({ kind: 'character' })}
            />
          ) : null}
          <CharacterSheet
            open={question?.kind === 'character'}
            selected={charactersOf(shown.members).get(shown.youId)!}
            onSelect={pickCharacter}
            onClose={() => setQuestion(null)}
          />
        </>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
  notice: {
    paddingHorizontal: screenPadding.page,
  },
  top: {
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingHorizontal: screenPadding.page,
  },
  title: {
    gap: spacing.xs,
  },
  periods: {
    // As wide as three words need, so it doesn't look like the main thing here.
    maxWidth: 270,
  },
  card: {
    paddingHorizontal: screenPadding.tabCard,
  },
  loading: {
    gap: spacing.md,
    paddingTop: spacing.md,
    paddingHorizontal: screenPadding.page,
  },
});
