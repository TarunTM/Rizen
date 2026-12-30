import { useRouter } from 'expo-router';
import KeyRound from 'lucide-react-native/icons/key-round';
import Plus from 'lucide-react-native/icons/plus';
import Users from 'lucide-react-native/icons/users';
import { use, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAccount } from '@/cloud/account';
import { loadGroups, useGroups } from '@/cloud/group';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Character } from '@/components/Character';
import { GROUP_ROW_HEIGHT, GroupRow } from '@/components/GroupRow';
import { GroupsNotice } from '@/components/GroupsNotice';
import { MessageCard } from '@/components/MessageCard';
import { NavigationHeight } from '@/components/NavigationHeight';
import { PillButton } from '@/components/PillButton';
import { Screen } from '@/components/Screen';
import { Sheet, SheetRow } from '@/components/Sheet';
import { Skeleton, SkeletonShape } from '@/components/Skeleton';
import { useFreshGroups } from '@/hooks/useFreshGroups';
import { explainError } from '@/lib/cloudErrors';
import { toDay } from '@/lib/date';
import { screenPadding, size, spacing } from '@/theme';

/** Your groups, like a list of chats. The leaderboard is inside each one. */
export default function GroupsScreen() {
  const router = useRouter();
  const below = use(NavigationHeight) ?? 0;
  const { status } = useAccount();
  const { groups, loadedAt, loading, error } = useGroups();
  const { refreshing, refresh } = useFreshGroups();
  const [adding, setAdding] = useState(false);
  const today = toDay(new Date());

  const create = () => {
    setAdding(false);
    router.navigate('/group/new');
  };
  const join = () => {
    setAdding(false);
    router.navigate('/group/join');
  };

  const content = () => {
    // Only for a moment, or if your login ended during a workout.
    if (status !== 'signed in') return null;
    if (loadedAt === null) {
      return error && !loading ? (
        <View style={styles.card}>
          <MessageCard title="We can’t load your groups" text={explainError(error)}>
            <Button label="Try again" onPress={loadGroups} />
          </MessageCard>
        </View>
      ) : (
        <Skeleton>
          {[128, 164, 104].map((width) => (
            <View key={width} style={styles.loadingRow}>
              <SkeletonShape width={54} height={54} round />
              <View style={styles.loadingNames}>
                <SkeletonShape width={width} height={15} />
                <SkeletonShape width={112} height={12} />
              </View>
            </View>
          ))}
        </Skeleton>
      );
    }
    if (groups.length === 0) {
      return (
        <View style={styles.card}>
          <View style={styles.crew}>
            {CREW.map((id) => (
              <View key={id} style={styles.crewMember}>
                <Character id={id} size={76} />
              </View>
            ))}
          </View>
          <MessageCard
            title="Find your crew"
            text="Start a group with the people you train with and send them the link, or join a friend’s group."
            note="Private: only people with your link or code can join."
          >
            <Button label="Create a group" onPress={create} />
            <Button label="Join with a code" variant="secondary" onPress={join} />
          </MessageCard>
        </View>
      );
    }
    return (
      <View>
        {groups.map((group) => (
          <GroupRow
            key={group.id}
            group={group}
            today={today}
            onPress={() => router.navigate({ pathname: '/group/[id]', params: { id: group.id } })}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={styles.page}>
      <Screen onRefresh={refresh} refreshing={refreshing} contentStyle={[styles.content, { paddingBottom: below + ROOM_FOR_BUTTON }]}>
        <View style={styles.top}>
          <AppText variant="display" role="heading">
            Groups
          </AppText>
          <GroupsNotice />
        </View>
        {content()}
      </Screen>

      {groups.length > 0 ? (
        <View style={[styles.add, { bottom: below }]}>
          <PillButton
            label="New group"
            variant="outline"
            icon={Plus}
            size="large"
            onPress={() => setAdding(true)}
          />
        </View>
      ) : null}
      <Sheet open={adding} onClose={() => setAdding(false)} title="New group">
        <SheetRow icon={Users} label="Create a group" onPress={create} />
        <SheetRow icon={KeyRound} label="Join with a code" onPress={join} />
      </Sheet>
    </View>
  );
}

/** They wait for you while you have no group yet. */
const CREW = ['fox', 'tiger', 'panda', 'frog'] as const;

/** To scroll the last one out from under the floating button */
const ROOM_FOR_BUTTON = size.tapTarget + spacing.xl;

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  content: {
    // The rows reach from edge to edge.
    paddingHorizontal: 0,
  },
  top: {
    gap: spacing.md,
    paddingHorizontal: screenPadding.tab,
  },
  card: {
    paddingHorizontal: screenPadding.tab,
  },
  crew: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: spacing.sm,
    // They look over the edge of the card.
    marginBottom: -spacing.md,
  },
  crewMember: {
    marginHorizontal: -spacing.xs,
  },
  loadingRow: {
    height: GROUP_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: screenPadding.tab,
  },
  loadingNames: {
    flex: 1,
    gap: spacing.sm,
  },
  add: {
    position: 'absolute',
    right: screenPadding.tab,
    // A little space between it and the navigation
    paddingBottom: spacing.ms,
  },
});
