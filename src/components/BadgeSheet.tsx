import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgePicture } from '@/components/BadgePicture';
import { ProgressBar } from '@/components/ProgressBar';
import { Sheet } from '@/components/Sheet';
import type { BadgeStatus } from '@/db/rewards';
import { formatFullDate, toDay } from '@/lib/date';
import { toProgress } from '@/lib/progress';
import { spacing } from '@/theme';

type BadgeSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Null until you tap one for the first time */
  status: BadgeStatus | null;
};

/** What a badge stands for, and since when you have it or how far you are. */
export function BadgeSheet({ open, onClose, status }: BadgeSheetProps) {
  if (!status) return null;
  const { badge, unlockedAt, done } = status;
  const progress = toProgress(done, badge.goal);

  return (
    <Sheet open={open} onClose={onClose} title={badge.name} text={badge.text}>
      <View style={styles.content}>
        <BadgePicture
          id={badge.id}
          earned={unlockedAt !== null}
          progress={progress}
          size={PICTURE_SIZE}
        />
        {unlockedAt ? (
          <AppText variant="bodyStrong" color="progress">
            Yours since {formatFullDate(toDay(unlockedAt))}
          </AppText>
        ) : badge.goal > 1 ? (
          <View style={styles.progress}>
            <AppText variant="bodyStrong" style={styles.centered}>
              {done} of {badge.goal}
            </AppText>
            <ProgressBar progress={progress} />
          </View>
        ) : null}
      </View>
    </Sheet>
  );
}

const PICTURE_SIZE = 120;

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.ms,
  },
  progress: {
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  centered: {
    textAlign: 'center',
  },
});
