import Lock from 'lucide-react-native/icons/lock';
import { Image, StyleSheet, View } from 'react-native';

import type { TierId } from '@/lib/ranks';
import { colors } from '@/theme';

const PICTURES: Record<TierId, number> = {
  iron: require('../../assets/ranks/iron.png'),
  bronze: require('../../assets/ranks/bronze.png'),
  silver: require('../../assets/ranks/silver.png'),
  gold: require('../../assets/ranks/gold.png'),
  diamond: require('../../assets/ranks/diamond.png'),
  elite: require('../../assets/ranks/elite.png'),
};

type RankPictureProps = {
  tier: TierId;
  size: number;
  /** Not yours yet: faint, with a lock in the ring */
  locked?: boolean;
};

/** The emblem of a rank from Figma, the same for its three steps. The name is always next to it, so screen readers skip it. */
export function RankPicture({ tier, size, locked = false }: RankPictureProps) {
  const lock = size * 0.24;

  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Image
        source={PICTURES[tier]}
        style={[{ width: size, height: size }, locked && styles.locked]}
      />
      {locked ? (
        <View style={[styles.lock, { top: size * RING_CENTER - lock / 2 }]}>
          <Lock size={lock} color={colors.textSecondary} strokeWidth={2.5} />
        </View>
      ) : null}
    </View>
  );
}

/** Where the middle of the ring is, from the top of the picture */
const RING_CENTER = 0.42;

const styles = StyleSheet.create({
  locked: {
    opacity: 0.35,
  },
  lock: {
    position: 'absolute',
    alignSelf: 'center',
  },
});
