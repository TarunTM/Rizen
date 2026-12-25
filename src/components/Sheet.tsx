import type { LucideIcon } from 'lucide-react-native';
import Check from 'lucide-react-native/icons/check';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { colors, radius, screenPadding, size, spacing } from '@/theme';

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** One line that explains the choice */
  text?: string;
  children: ReactNode;
};

/** Slides up from the bottom, close to your thumb. Closes when you tap outside it or go back. */
export function Sheet({ open, onClose, title, text, children }: SheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={open}
      onRequestClose={onClose}
      animationType="slide"
      transparent
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.frame}>
        <Pressable role="button" aria-label="Close" onPress={onClose} style={styles.outside} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <View style={styles.heading}>
            <AppText variant="heading" role="heading">
              {title}
            </AppText>
            {text ? <AppText color="textSecondary">{text}</AppText> : null}
          </View>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

type SheetRowProps = {
  label: string;
  /** Smaller text on the right or a check mark, not both */
  hint?: string;
  icon?: LucideIcon;
  selected?: boolean;
  danger?: boolean;
  onPress: () => void;
};

/** One choice inside a sheet. */
export function SheetRow({ label, hint, icon: Icon, selected, danger, onPress }: SheetRowProps) {
  const color = danger ? 'danger' : selected ? 'primary' : 'text';

  return (
    <Pressable
      role="button"
      aria-selected={selected}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {Icon ? <Icon size={size.iconMedium} color={colors[color]} /> : null}
      <AppText variant="rowTitle" color={color} style={styles.rowLabel}>
        {label}
      </AppText>
      {selected ? <Check size={size.iconMedium} color={colors.primary} /> : null}
      {hint ? (
        <AppText variant="caption" color="textSecondary">
          {hint}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  outside: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.backdrop,
  },
  sheet: {
    maxHeight: '80%',
    paddingTop: spacing.lg,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  heading: {
    gap: spacing.xs,
    paddingHorizontal: screenPadding.page,
    paddingBottom: spacing.ms,
  },
  scroll: {
    flexGrow: 0,
  },
  content: {
    paddingHorizontal: screenPadding.page,
    paddingBottom: spacing.sm,
  },
  row: {
    minHeight: size.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  rowLabel: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
