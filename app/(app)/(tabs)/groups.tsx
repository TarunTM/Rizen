import { useRouter } from 'expo-router';
import KeyRound from 'lucide-react-native/icons/key-round';
import Plus from 'lucide-react-native/icons/plus';
import Search from 'lucide-react-native/icons/search';
import { use, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAccount } from '@/cloud/account';
import { loadGroups, useGroups } from '@/cloud/group';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Character } from '@/components/Character';
import { GroupCard } from '@/components/GroupCard';
import { GroupsNotice } from '@/components/GroupsNotice';
import { MessageCard } from '@/components/MessageCard';
import { MoreMenu } from '@/components/MoreMenu';
import { NavigationHeight } from '@/components/NavigationHeight';
import { PillButton } from '@/components/PillButton';
import { Screen } from '@/components/Screen';
import { Skeleton, SkeletonShape } from '@/components/Skeleton';
import { TextField } from '@/components/TextField';
import { useFreshGroups } from '@/hooks/useFreshGroups';
import { explainError } from '@/lib/cloudErrors';
import { toDay } from '@/lib/date';
import { searchGroups } from '@/lib/group';
import { glass, screenPadding, size, spacing } from '@/theme';

/** Your groups, a card for each. The leaderboard is inside. */
export default function GroupsScreen() {
  const router = useRouter();
  const below = use(NavigationHeight) ?? 0;
  const { status } = useAccount();
  const { groups, loadedAt, loading, error } = useGroups();
  const { refreshing, refresh } = useFreshGroups();
  const [search, setSearch] = useState('');
  const today = toDay(new Date());

  const create = () => router.navigate('/group/new');
  const join = () => router.navigate('/group/join');
  const hasGroups = groups.length > 0;

  const content = () => {
    // Only for a moment, or if your login ended during a workout.
    if (status !== 'signed in') return null;
    if (loadedAt === null) {
      return error && !loading ? (
        <MessageCard title="We can’t load your groups" text={explainError(error)}>
          <Button label="Try again" onPress={loadGroups} />
        </MessageCard>
      ) : (
        <Skeleton style={styles.groups}>
          {[104, 128].map((width) => (
            <View key={width} style={styles.loadingCard}>
              <SkeletonShape width={50} height={50} round />
              <View style={styles.loadingNames}>
                <SkeletonShape width={width} height={16} />
                <SkeletonShape width={132} height={14} />
              </View>
            </View>
          ))}
        </Skeleton>
      );
    }
    if (!hasGroups) {
      return (
        <View>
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
    const found = searchGroups(groups, search);
    return (
      <View style={styles.groups}>
        <TextField
          label="Search your groups"
          placeholder="Search your groups"
          icon={Search}
          compact
          value={search}
          onChangeText={setSearch}
          onClear={() => setSearch('')}
          returnKeyType="search"
          autoCorrect={false}
        />
        {found.length === 0 ? (
          <AppText color="textSecondary" style={styles.nothing}>
            No group with that name.
          </AppText>
        ) : null}
        {found.map((group) => (
          <GroupCard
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
      <Screen onRefresh={refresh} refreshing={refreshing} contentStyle={hasGroups && { paddingBottom: below + ROOM_FOR_BUTTON }}>
        <View style={styles.header}>
          <AppText variant="display" role="heading" style={styles.title}>
            Groups
          </AppText>
          {hasGroups ? (
            <MoreMenu
              label="More options"
              items={[
                { label: 'Create group', icon: Plus, onPress: create },
                { label: 'Join group', icon: KeyRound, onPress: join },
              ]}
            />
          ) : null}
        </View>
        <GroupsNotice />
        {content()}
      </Screen>

      {hasGroups ? (
        <View style={[styles.add, { bottom: below }]}>
          <PillButton
            label="Create group"
            variant="outline"
            icon={Plus}
            size="large"
            onPress={create}
          />
        </View>
      ) : null}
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
  header: {
    minHeight: size.roundButton,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
  groups: {
    gap: spacing.ms,
  },
  nothing: {
    paddingVertical: spacing.lg,
    textAlign: 'center',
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
  loadingCard: {
    ...glass.card,
    height: 136,
    flexDirection: 'row',
    gap: 14,
    padding: spacing.md,
  },
  loadingNames: {
    flex: 1,
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  add: {
    position: 'absolute',
    right: screenPadding.tab,
    // A little space between it and the navigation
    paddingBottom: spacing.ms,
  },
});
