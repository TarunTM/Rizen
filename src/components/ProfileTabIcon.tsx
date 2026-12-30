import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { getUser } from '@/db/user';
import { colors, radius } from '@/theme';

const readName = () => getUser().name;

/** You, in the navigation. With a white ring around you while Profile is open. */
export function ProfileTabIcon({ focused }: { focused: boolean }) {
  const name = useDatabaseRead(readName);
  return (
    <View style={[styles.ring, focused && styles.focused]}>
      <Avatar name={name} size="tiny" />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  focused: {
    borderColor: colors.text,
  },
});
