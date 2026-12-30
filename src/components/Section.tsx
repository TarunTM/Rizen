import ChevronRight from 'lucide-react-native/icons/chevron-right';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, size, spacing } from '@/theme';

type SectionProps = {
  title: string;
  /** Opens the whole list. Without it, the title is only a title. */
  onOpen?: () => void;
  /** What screen readers say about a title that opens something */
  openLabel?: string;
  children: ReactNode;
};

/** A part of a page with its title above it. */
export function Section({ title, onOpen, openLabel, children }: SectionProps) {
  return (
    <View style={styles.section}>
      {onOpen ? (
        <Pressable
          role="button"
          aria-label={openLabel}
          onPress={onOpen}
          style={({ pressed }) => [styles.open, pressed && styles.pressed]}
        >
          <AppText variant="heading">{title}</AppText>
          <ChevronRight size={size.iconSmall} color={colors.textSecondary} />
        </Pressable>
      ) : (
        <AppText variant="heading" role="heading">
          {title}
        </AppText>
      )}
      {children}
    </View>
  );
}

/** How far the invisible frame of a title you can tap sticks out above and below its text */
const OVERHANG = (size.tapTarget - 22) / 2;

const styles = StyleSheet.create({
  section: {
    gap: spacing.ms,
  },
  open: {
    // Big enough to tap, without pushing the title away from what belongs to it
    minHeight: size.tapTarget,
    marginVertical: -OVERHANG,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.7,
  },
});
