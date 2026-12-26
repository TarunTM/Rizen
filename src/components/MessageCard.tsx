import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { spacing } from '@/theme';

type MessageCardProps = {
  title: string;
  text: string;
  note?: string;
  /** Buttons */
  children: ReactNode;
};

/** What a page says when there is nothing to show yet, and what you can do about it */
export function MessageCard({ title, text, note, children }: MessageCardProps) {
  return (
    <Card style={styles.card}>
      <AppText variant="title" role="heading">
        {title}
      </AppText>
      <AppText color="textSecondary">{text}</AppText>
      {note ? <AppText color="textSecondary">{note}</AppText> : null}
      <View style={styles.buttons}>{children}</View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.lg,
  },
  buttons: {
    gap: spacing.ms,
    paddingTop: spacing.sm,
  },
});
