import type { LucideIcon } from 'lucide-react-native';
import Crown from 'lucide-react-native/icons/crown';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import Flame from 'lucide-react-native/icons/flame';
import Mountain from 'lucide-react-native/icons/mountain';
import Rocket from 'lucide-react-native/icons/rocket';
import Shield from 'lucide-react-native/icons/shield';
import Trophy from 'lucide-react-native/icons/trophy';
import Zap from 'lucide-react-native/icons/zap';
import { StyleSheet, View } from 'react-native';

import { colors, gradients, radius, type GradientToken } from '@/theme';

/** The ids are saved on the server, so never change them. */
export const GROUP_ICONS = {
  flame: { icon: Flame, name: 'Flame', gradient: 'tileOrange' },
  dumbbell: { icon: Dumbbell, name: 'Dumbbell', gradient: 'tileTeal' },
  bolt: { icon: Zap, name: 'Lightning', gradient: 'tileYellow' },
  mountain: { icon: Mountain, name: 'Mountain', gradient: 'tileBlue' },
  trophy: { icon: Trophy, name: 'Trophy', gradient: 'tileYellow' },
  rocket: { icon: Rocket, name: 'Rocket', gradient: 'tilePurple' },
  shield: { icon: Shield, name: 'Shield', gradient: 'tileBlue' },
  crown: { icon: Crown, name: 'Crown', gradient: 'tilePink' },
} as const satisfies Record<string, { icon: LucideIcon; name: string; gradient: GradientToken }>;

export type GroupIconId = keyof typeof GROUP_ICONS;

/** In a list, and above the leaderboard of the group */
const SIZES = {
  medium: { circle: 54, icon: 26 },
  small: { circle: 40, icon: 20 },
} as const;

type GroupIconProps = { id: string; size?: keyof typeof SIZES };

/** The picture of a group. A dumbbell if a newer version of the app has one we don't know. */
export function GroupIcon({ id, size = 'medium' }: GroupIconProps) {
  const { icon: Icon, gradient } = GROUP_ICONS[id as GroupIconId] ?? GROUP_ICONS.dumbbell;
  const { circle, icon } = SIZES[size];
  return (
    // Hidden from screen readers: the name is always written next to it.
    <View
      aria-hidden
      style={[
        styles.circle,
        { width: circle, height: circle, backgroundImage: gradients[gradient] },
      ]}
    >
      <Icon size={icon} color={colors.text} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
});
