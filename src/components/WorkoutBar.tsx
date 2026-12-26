import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { useNow } from '@/hooks/useNow';
import { formatClock } from '@/lib/date';
import type { Session } from '@/lib/session';
import { useSession } from '@/stores/session';
import { colors, radius, size, spacing } from '@/theme';

/** Above the tabs while a workout is running, so you can look something up and go back to it. */
export function WorkoutBar() {
  const router = useRouter();
  const session = useSession((state) => state.session);
  if (!session) return null;

  return (
    <Pressable
      role="button"
      aria-label={`Back to your workout: ${session.name}`}
      onPress={() => router.navigate('/workout')}
      style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
    >
      <View style={styles.dot} />
      <View style={styles.text}>
        <AppText variant="rowTitle" numberOfLines={1}>
          {session.name}
        </AppText>
        <Clock session={session} />
      </View>
      <AppText variant="bodyStrong" color="primary">
        Resume
      </AppText>
    </Pressable>
  );
}

function Clock({ session: { startedAt, rest } }: { session: Session }) {
  const now = useNow();
  const resting = rest !== null && rest.endsAt > now;
  return (
    <AppText variant="caption" color={resting ? 'flame' : 'textSecondary'} style={styles.clock}>
      {resting ? `Rest ${formatClock(rest.endsAt - now + 999)}` : formatClock(now - startedAt)}
    </AppText>
  );
}

const DOT_SIZE = 10;

const styles = StyleSheet.create({
  bar: {
    minHeight: size.buttonHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  clock: {
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.7,
  },
});
