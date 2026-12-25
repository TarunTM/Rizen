import Search from 'lucide-react-native/icons/search';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { colors, size } from '@/theme';

/** Our logo. Only Home has it, the other tabs start with their title. */
export function HomeHeader({ onSearch }: { onSearch: () => void }) {
  return (
    <View style={styles.header}>
      <Image
        source={require('../../assets/logo.png')}
        role="img"
        aria-label="Rizen"
        style={styles.logo}
      />
      <View style={styles.buttons}>
        <Pressable
          role="button"
          aria-label="Search exercises"
          onPress={onSearch}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Search size={ICON_SIZE} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

const ICON_SIZE = 22;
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
  pressed: {
    opacity: 0.7,
  },
});
