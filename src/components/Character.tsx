import { Image, type ImageSourcePropType } from 'react-native';

import type { CharacterId } from '@/lib/characters';

/**
 * Our own drawings. To change one: open its SVG from assets/characters/svg in Figma, and export it
 * as a PNG of 360 x 360 over the old one.
 */
const PICTURES: Record<CharacterId, { awake: ImageSourcePropType; asleep: ImageSourcePropType }> = {
  tiger: {
    awake: require('../../assets/characters/tiger.png'),
    asleep: require('../../assets/characters/tiger-asleep.png'),
  },
  bear: {
    awake: require('../../assets/characters/bear.png'),
    asleep: require('../../assets/characters/bear-asleep.png'),
  },
  fox: {
    awake: require('../../assets/characters/fox.png'),
    asleep: require('../../assets/characters/fox-asleep.png'),
  },
  panda: {
    awake: require('../../assets/characters/panda.png'),
    asleep: require('../../assets/characters/panda-asleep.png'),
  },
  lion: {
    awake: require('../../assets/characters/lion.png'),
    asleep: require('../../assets/characters/lion-asleep.png'),
  },
  koala: {
    awake: require('../../assets/characters/koala.png'),
    asleep: require('../../assets/characters/koala-asleep.png'),
  },
  rabbit: {
    awake: require('../../assets/characters/rabbit.png'),
    asleep: require('../../assets/characters/rabbit-asleep.png'),
  },
  frog: {
    awake: require('../../assets/characters/frog.png'),
    asleep: require('../../assets/characters/frog-asleep.png'),
  },
  penguin: {
    awake: require('../../assets/characters/penguin.png'),
    asleep: require('../../assets/characters/penguin-asleep.png'),
  },
  wolf: {
    awake: require('../../assets/characters/wolf.png'),
    asleep: require('../../assets/characters/wolf-asleep.png'),
  },
  cat: {
    awake: require('../../assets/characters/cat.png'),
    asleep: require('../../assets/characters/cat-asleep.png'),
  },
  axolotl: {
    awake: require('../../assets/characters/axolotl.png'),
    asleep: require('../../assets/characters/axolotl-asleep.png'),
  },
};

type CharacterProps = {
  id: CharacterId;
  size: number;
  /** Grey, with closed eyes: no workout yet */
  asleep?: boolean;
};

/** Somebody's gym animal, like a sticker. */
export function Character({ id, size, asleep = false }: CharacterProps) {
  return (
    // Hidden from screen readers: the name is always written next to it.
    <Image
      aria-hidden
      source={PICTURES[id][asleep ? 'asleep' : 'awake']}
      fadeDuration={0}
      style={{ width: size, height: size }}
    />
  );
}
