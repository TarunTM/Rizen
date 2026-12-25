import type { LucideIcon } from 'lucide-react-native';
import Bell from 'lucide-react-native/icons/bell';
import Search from 'lucide-react-native/icons/search';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, size } from '@/theme';

type HomeHeaderProps = {
  onSearch: () => void;
  onReminders: () => void;
  /** A lime dot on the bell: the phone may not send notifications yet. */
  bellDot: boolean;
};

/** Our logo, search and reminders. Only Home has it, the other tabs start with their title. */
export function HomeHeader({ onSearch, onReminders, bellDot }: HomeHeaderProps) {
  return (
    <View style={styles.header}>
      <Image
        source={require('../../assets/logo.png')}
        role="img"
        aria-label="Rizen"
        style={styles.logo}
      />
      <View style={styles.buttons}>
        <HeaderButton icon={Search} label="Search exercises" onPress={onSearch} />
        <View>
          <HeaderButton icon={Bell} label="Reminders" onPress={onReminders} />
          {bellDot ? <View style={styles.dot} /> : null}
        </View>
      </View>
    </View>
  );
}

type HeaderButtonProps = { icon: LucideIcon; label: string; onPress: () => void };

function HeaderButton({ icon: Icon, label, onPress }: HeaderButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon size={ICON_SIZE} color={colors.text} />
    </Pressable>
  );
}

const ICON_SIZE = 22;
/** With a dark line around it, so it stands free from the bell */
const DOT_SIZE = 10;
/** Between the edge of a button and its icon */
const BUTTON_PADDING = (size.tapTarget - ICON_SIZE) / 2;

const styles = StyleSheet.create({
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // As in Figma, the logo comes right below the clock of the phone.
    marginTop: -14,
  },
  logo: {
    width: 130,
    height: 40,
  },
  buttons: {
    flexDirection: 'row',
    // The icon, not the invisible frame around it, lines up with the text below.
    marginRight: -BUTTON_PADDING,
  },
  button: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: BUTTON_PADDING - 3,
    right: BUTTON_PADDING + 1,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
    borderWidth: size.outline,
    borderColor: colors.bg,
    backgroundColor: colors.primary,
    // Taps go to the bell below it.
    pointerEvents: 'none',
  },
  pressed: {
    opacity: 0.7,
  },
});
