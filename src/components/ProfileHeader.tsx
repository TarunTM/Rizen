import Settings from 'lucide-react-native/icons/settings';
import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { Pressable } from '@/components/Pressable';
import { PlansIcon } from '@/components/TabIcons';
import { formatMonth, type Day } from '@/lib/date';
import { colors, glass, gradients, radius, screenPadding, size, spacing } from '@/theme';

type ProfileHeaderProps = {
  name: string | null;
  /** Day of your first workout */
  firstDay: Day | null;
  /** The plan you follow */
  plan?: { id: string; name: string };
  onSettings: () => void;
  onEdit: () => void;
  onHistory: () => void;
  onPlan: (id: string) => void;
};

/** The top of Profile: cover, picture, name, and what you train. */
export function ProfileHeader({
  name,
  firstDay,
  plan,
  onSettings,
  onEdit,
  onHistory,
  onPlan,
}: ProfileHeaderProps) {
  return (
    <View>
      <View style={styles.bar}>
        <AppText variant="display" style={styles.pageName}>
          Profile
        </AppText>
        <IconButton icon={Settings} label="Settings" onPress={onSettings} />
      </View>

      <View aria-hidden style={styles.cover}>
        <Image source={require('../../assets/cover.jpg')} style={styles.picture} />
        <View style={styles.fade} />
      </View>
      <View style={styles.avatar}>
        <Avatar name={name} size="large" />
      </View>

      <AppText variant="name" role="heading" numberOfLines={1} style={styles.name}>
        {name ?? 'Your name'}
      </AppText>
      <AppText color="textSecondary" style={styles.about}>
        {firstDay
          ? `Training since ${formatMonth(firstDay)}`
          : 'Ready for workout number one.'}
      </AppText>

      {plan ? (
        <Pressable
          role="button"
          onPress={() => onPlan(plan.id)}
          style={({ pressed }) => [styles.planArea, pressed && styles.pressed]}
        >
          <View style={styles.plan}>
            <PlansIcon size={size.iconTiny} color={colors.text} />
            <AppText
              variant="captionStrong"
              color="textSecondary"
              numberOfLines={1}
              style={styles.planName}
            >
              Current plan: {plan.name}
            </AppText>
          </View>
        </Pressable>
      ) : null}

      <View style={[styles.buttons, !plan && styles.buttonsAlone]}>
        <ProfileButton label={name ? 'Edit profile' : 'Add your name'} onPress={onEdit} />
        <ProfileButton label="Workout history" onPress={onHistory} />
      </View>
    </View>
  );
}

function ProfileButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.buttonArea, pressed && styles.pressed]}
    >
      <View style={styles.button}>
        <AppText variant="bodyStrong" numberOfLines={1} maxFontSizeMultiplier={1.2}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const COVER_HEIGHT = 127;
/** The dark line that cuts the picture free from the cover */
const AVATAR_LINE = 3;
/** How far the picture reaches into the cover */
const AVATAR_OVERLAP = 47;
const PLAN_HEIGHT = 27;
const BUTTON_HEIGHT = 40;

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.ms,
  },
  pageName: {
    flex: 1,
  },
  cover: {
    height: COVER_HEIGHT,
    marginHorizontal: -screenPadding.tab,
  },
  picture: {
    width: '100%',
    height: '100%',
  },
  fade: {
    ...StyleSheet.absoluteFill,
    backgroundImage: gradients.cover,
  },
  avatar: {
    alignSelf: 'flex-start',
    marginTop: -AVATAR_OVERLAP,
    padding: AVATAR_LINE,
    borderRadius: radius.full,
    backgroundColor: colors.bg,
  },
  name: {
    paddingTop: spacing.xs,
  },
  about: {
    paddingTop: spacing.sm,
  },
  planArea: {
    height: size.tapTarget,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    justifyContent: 'center',
  },
  plan: {
    ...glass.round,
    minHeight: PLAN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 10,
  },
  planName: {
    flexShrink: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.ms,
  },
  /** Without a plan, they come right below the text. */
  buttonsAlone: {
    paddingTop: spacing.sm,
  },
  // Drawn 40 high as in Figma, 48 to tap
  buttonArea: {
    flex: 1,
    minHeight: size.tapTarget,
    justifyContent: 'center',
  },
  button: {
    ...glass.round,
    minHeight: BUTTON_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
});
