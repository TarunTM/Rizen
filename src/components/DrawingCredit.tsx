import { Linking, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { size } from '@/theme';

/** The licence of the drawings asks for this. It is under the exercise list and on every exercise. */
export function DrawingCredit() {
  return (
    <Pressable
      role="link"
      onPress={() => Linking.openURL('https://creativecommons.org/licenses/by-sa/4.0/')}
      style={styles.credit}
    >
      <AppText variant="caption" color="textSecondary" style={styles.text}>
        Drawings by Everkinetic (everkinetic.com), recoloured{'\n'}Licence: CC BY-SA 4.0
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  credit: {
    minHeight: size.tapTarget,
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
  },
});
