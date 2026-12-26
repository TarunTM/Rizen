import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius } from '@/theme';

/** "LVL 18" on white, next to your name */
export function LevelPill({ level }: { level: number }) {
  return (
    <View accessible aria-label={`Level ${level}`} style={styles.pill}>
      <AppText variant="tag" color="onPrimary">
        LVL {level}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    backgroundColor: colors.text,
  },
});
