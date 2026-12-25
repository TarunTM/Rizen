import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Tag } from '@/components/Tag';
import type { PlanSummary } from '@/db/plans';
import { capitalize, plural } from '@/lib/format';
import { colors, radius, spacing } from '@/theme';

const FULL_BODY = require('../../assets/plans/full-body.jpg');
const UPPER_BODY = require('../../assets/plans/upper-body.jpg');

/** By plan id. All other plans show the full body. */
const PICTURES: Record<string, typeof FULL_BODY> = {
  'starter-upper-lower': UPPER_BODY,
  'starter-push-pull-legs': UPPER_BODY,
};

type StarterPlanCardProps = {
  plan: PlanSummary;
  onOpen: () => void;
};

export function StarterPlanCard({ plan, onOpen }: StarterPlanCardProps) {
  return (
    <Pressable
      role="button"
      onPress={onOpen}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image source={PICTURES[plan.id] ?? FULL_BODY} style={styles.picture} />
      <View style={styles.text}>
        <AppText variant="cardTitle">{plan.name}</AppText>
        <AppText variant="caption" color="textSecondary">
          {plural(plan.daysPerWeek, 'day')} / week
        </AppText>
        <Tag label={capitalize(plan.goal)} />
      </View>
      <ChevronRight size={CHEVRON_SIZE} color={colors.textTertiary} />
    </Pressable>
  );
}

const PICTURE_SIZE = 64;
const CHEVRON_SIZE = 22;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    // The picture sits 13 from the edge, so the card is 90 high as in Figma.
    paddingVertical: 13,
    paddingLeft: 14,
    paddingRight: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  picture: {
    width: PICTURE_SIZE,
    height: PICTURE_SIZE,
    borderRadius: radius.option,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
