import Bell from 'lucide-react-native/icons/bell';
import Search from 'lucide-react-native/icons/search';
import { Image, StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { colors, radius, size, spacing } from '@/theme';

type HomeHeaderProps = {
  onSearch: () => void;
  onReminders: () => void;
  /** A dot on the bell: the phone may not send notifications yet. */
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
        <IconButton icon={Search} label="Search exercises" onPress={onSearch} />
        <View>
          <IconButton icon={Bell} label="Reminders" onPress={onReminders} />
          {bellDot ? <View style={styles.dot} /> : null}
        </View>
      </View>
    </View>
  );
}

/** With a dark line around it, so it stands free from the bell */
const DOT_SIZE = 10;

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
    gap: spacing.sm,
  },
  dot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
    borderWidth: size.outline,
    borderColor: colors.bg,
    backgroundColor: colors.text,
    // Taps go to the bell below it.
    pointerEvents: 'none',
  },
});
