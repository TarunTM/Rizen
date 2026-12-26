import Search from 'lucide-react-native/icons/search';
import Settings from 'lucide-react-native/icons/settings';
import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { HEADER_BUTTON_PADDING, HeaderButton } from '@/components/HeaderButton';
import { LevelPill } from '@/components/LevelPill';
import { Pressable } from '@/components/Pressable';
import { PlansIcon } from '@/components/TabIcons';
import { formatMonth, type Day } from '@/lib/date';
import { colors, fonts, radius, screenPadding, size, spacing } from '@/theme';

type ProfileHeaderProps = {
  name: string | null;
  level: number;
  /** Day of your first workout */
  firstDay: Day | null;
  /** The plan you follow */
  plan?: { id: string; name: string };
  onSearch: () => void;
  onSettings: () => void;
  onEdit: () => void;
  onHistory: () => void;
  onPlan: (id: string) => void;
};

/** The top of Profile: cover, picture, name and level, and what you train. */
export function ProfileHeader({
  name,
  level,
  firstDay,
  plan,
  onSearch,
  onSettings,
  onEdit,
  onHistory,
  onPlan,
}: ProfileHeaderProps) {
  return (
    <View>
      <View style={styles.bar}>
        <AppText variant="heading" style={styles.pageName}>
          Profile
        </AppText>
        <View style={styles.icons}>
          <HeaderButton icon={Search} label="Search exercises" onPress={onSearch} />
          <HeaderButton icon={Settings} label="Settings" onPress={onSettings} />
        </View>
      </View>

      <Image source={require('../../assets/cover.jpg')} aria-hidden style={styles.cover} />
      <View style={styles.avatar}>
        <Avatar name={name} size="large" />
      </View>

      <View style={styles.nameRow}>
        <AppText variant="name" role="heading" numberOfLines={1} style={styles.name}>
          {name ?? 'Your name'}
        </AppText>
        <LevelPill level={level} />
      </View>
      <AppText color="textSoft" style={styles.about}>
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
            <AppText variant="captionStrong" numberOfLines={1} style={styles.planName}>
              Current Split: {plan.name}
            </AppText>
          </View>
        </Pressable>
      ) : null}

      <View style={[styles.buttons, !plan && styles.buttonsAlone]}>
        <ProfileButton label={name ? 'Edit Profile' : 'Add your name'} onPress={onEdit} />
        <ProfileButton label="Workout History" onPress={onHistory} />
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
        <AppText variant="bodyStrong" numberOfLines={1}>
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
    height: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // As on Home, right below the clock of the phone
    marginTop: -14,
  },
  pageName: {
    fontFamily: fonts.black,
  },
  icons: {
    flexDirection: 'row',
    // The icon, not the invisible frame around it, lines up with the content below.
    marginRight: -HEADER_BUTTON_PADDING,
  },
  cover: {
    alignSelf: 'stretch',
    width: 'auto',
    height: COVER_HEIGHT,
    marginHorizontal: -screenPadding.tab,
  },
  avatar: {
    alignSelf: 'flex-start',
    marginTop: -AVATAR_OVERLAP,
    padding: AVATAR_LINE,
    borderRadius: radius.full,
    backgroundColor: colors.bg,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingTop: spacing.xs,
  },
  name: {
    flexShrink: 1,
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
    minHeight: PLAN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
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
    minHeight: BUTTON_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.7,
  },
});
