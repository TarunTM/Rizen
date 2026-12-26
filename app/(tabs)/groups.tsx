import { useRouter } from 'expo-router';
import KeyRound from 'lucide-react-native/icons/key-round';
import Plus from 'lucide-react-native/icons/plus';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAccount } from '@/cloud/account';
import { loadGroups, useGroups } from '@/cloud/group';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { GroupCard } from '@/components/GroupCard';
import { GroupsNotice } from '@/components/GroupsNotice';
import { MessageCard } from '@/components/MessageCard';
import { NudgeCard } from '@/components/NudgeCard';
import { Screen } from '@/components/Screen';
import { useFreshGroups } from '@/hooks/useFreshGroups';
import { explainError } from '@/lib/cloudErrors';
import { nudgeFrom } from '@/lib/group';
import { colors, screenPadding, spacing } from '@/theme';

/** How are my crews doing this week? */
export default function GroupsScreen() {
  const router = useRouter();
  const { status } = useAccount();
  const { groups, loadedAt, loading, error } = useGroups();
  const { refreshing, refresh } = useFreshGroups();

  const create = () => router.navigate('/group/new');
  const join = () => router.navigate('/group/join');

  const content = () => {
    if (status === 'unknown') return null;
    if (status === 'signed out') {
      return (
        <MessageCard
          title="Better with friends"
          text="Make small groups with the people you train with. See who trained this week, and give each other a nudge."
          note="Private: only people with your code can join."
        >
          <Button label="Log in or sign up" onPress={() => router.navigate('/sign-in')} />
        </MessageCard>
      );
    }
    if (loadedAt === null) {
      return error && !loading ? (
        <MessageCard title="We can’t load your groups" text={explainError(error)}>
          <Button label="Try again" onPress={loadGroups} />
        </MessageCard>
      ) : (
        <ActivityIndicator color={colors.primary} size="large" style={styles.waiting} />
      );
    }
    if (groups.length === 0) {
      return (
        <MessageCard
          title="Find your crew"
          text="Start a group and share its code, or join a friend’s group."
        >
          <Button label="Create a group" onPress={create} />
          <Button label="Join with a code" variant="secondary" onPress={join} />
        </MessageCard>
      );
    }

    const from = nudgeFrom(groups);
    return (
      <>
        {from ? <NudgeCard from={from} /> : null}
        {groups.map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            onPress={() =>
              router.navigate({ pathname: '/group/[id]', params: { id: group.id } })
            }
          />
        ))}
        <View style={styles.more}>
          <View style={styles.half}>
            <Button label="New group" icon={Plus} variant="secondary" compact onPress={create} />
          </View>
          <View style={styles.half}>
            <Button label="Join group" icon={KeyRound} variant="secondary" compact onPress={join} />
          </View>
        </View>
      </>
    );
  };

  return (
    <Screen onRefresh={refresh} refreshing={refreshing} contentStyle={styles.content}>
      <AppText variant="display" role="heading">
        Groups
      </AppText>
      <GroupsNotice />
      <View style={styles.cards}>{content()}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  cards: {
    gap: spacing.md,
    // Cards sit closer to the edge of the screen than text.
    marginHorizontal: screenPadding.tabCard - screenPadding.tab,
  },
  waiting: {
    paddingVertical: spacing.xl,
  },
  more: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
});
