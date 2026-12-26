import Pencil from 'lucide-react-native/icons/pencil';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import type { PlanSummary } from '@/db/plans';
import { plural } from '@/lib/format';
import { colors, radius, size, spacing } from '@/theme';

type OwnPlanCardProps = {
  plan: PlanSummary;
  onOpen: () => void;
  onEdit: () => void;
};

/** A plan you made. Two of them fit next to each other. */
export function OwnPlanCard({ plan, onOpen, onEdit }: OwnPlanCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        role="button"
        onPress={onOpen}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <AppText variant="cardTitle" numberOfLines={2}>
          {plan.name}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {plural(plan.daysPerWeek, 'day')} / week
        </AppText>
      </Pressable>
      <Pressable
        role="button"
        aria-label={`Edit ${plan.name}`}
        onPress={onEdit}
        style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
      >
        <Pencil size={size.iconTiny} color={colors.textSecondary} />
        <AppText variant="captionStrong" color="textSecondary">
          Edit
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  main: {
    flex: 1,
    gap: spacing.xs,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  edit: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
});
