import Constants from 'expo-constants';
import { useCallback, useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { useSession } from '@/stores/session';
import { colors, radius, spacing } from '@/theme';

/**
 * Our logo when the app opens, on top of Home, which loads behind it. The phone's own splash can
 * only show a picture in the middle, so the ring starts there and rises to its place.
 *
 * Tap to skip it. In the middle of a workout it doesn't show: then you want your sets at once.
 */
export function Splash() {
  const [open, setOpen] = useState(() => useSession.getState().session === null);
  const close = useCallback(() => setOpen(false), []);
  return open ? <Intro onDone={close} /> : null;
}

function Intro({ onDone }: { onDone: () => void }) {
  const { height } = useWindowDimensions();
  const [leaving, setLeaving] = useState(false);
  const [risen] = useState(() => new Animated.Value(0));
  const [shown] = useState(() => new Animated.Value(0));
  const [step] = useState(() => new Animated.Value(0));
  const [visible] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const native = { useNativeDriver: true } as const;
    const dots = Animated.loop(
      Animated.timing(step, { toValue: 3, duration: 900, easing: Easing.linear, ...native }),
    );
    const enter = Animated.parallel([
      Animated.timing(risen, {
        toValue: 1,
        duration: 500,
        easing: Easing.inOut(Easing.cubic),
        ...native,
      }),
      Animated.timing(shown, { toValue: 1, duration: 400, delay: 300, ...native }),
    ]);
    enter.start();

    // Some people get dizzy from movement and switch it off on their phone. Then all is in place.
    let ended = false;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (ended) return;
      if (still) {
        enter.stop();
        risen.setValue(1);
        shown.setValue(1);
      } else {
        dots.start();
      }
    });

    const timer = setTimeout(() => setLeaving(true), STAYS_MS);
    return () => {
      ended = true;
      clearTimeout(timer);
      enter.stop();
      dots.stop();
    };
  }, [risen, shown, step]);

  useEffect(() => {
    if (!leaving) return;
    const leave = Animated.timing(visible, {
      toValue: 0,
      duration: LEAVES_MS,
      useNativeDriver: true,
    });
    leave.start(({ finished }) => {
      if (finished) onDone();
    });
    return () => leave.stop();
  }, [leaving, onDone, visible]);

  const rise = risen.interpolate({
    inputRange: [0, 1],
    outputRange: [height * (0.5 - RING_CENTER), 0],
  });

  return (
    // Screen readers skip it and start with Home.
    <Animated.View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents={leaving ? 'none' : 'auto'}
      style={[styles.screen, { opacity: visible }]}
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={() => setLeaving(true)}>
        <Animated.View style={[styles.glow, { opacity: shown }]}>
          <Glow />
        </Animated.View>

        <View style={[styles.logo, { top: height * RING_CENTER - RING_SIZE / 2 }]}>
          <Animated.View style={{ transform: [{ translateY: rise }] }}>
            <Image
              source={require('../../assets/splash-icon.png')}
              fadeDuration={0}
              style={styles.ring}
            />
          </Animated.View>
          <Animated.View style={[styles.words, { opacity: shown }]}>
            <Image
              source={require('../../assets/splash-name.png')}
              fadeDuration={0}
              style={styles.name}
            />
            <View style={styles.line} />
          </Animated.View>
        </View>

        <Animated.View style={[styles.dots, { opacity: shown }]}>
          {DOTS.map((opacities, index) => (
            <Animated.View
              key={index}
              style={[
                styles.dot,
                { opacity: step.interpolate({ inputRange: [0, 1, 2, 3], outputRange: opacities }) },
              ]}
            />
          ))}
        </Animated.View>
        <Animated.View style={[styles.version, { opacity: shown }]}>
          <AppText variant="version" color="textTertiary" maxFontSizeMultiplier={1.2}>
            v{Constants.expoConfig?.version}
          </AppText>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

/** The blurred green light in the corner. The steps are measured from Figma. */
function Glow() {
  return (
    <Svg width={GLOW_SIZE} height={GLOW_SIZE}>
      <Defs>
        <RadialGradient id="glow">
          {GLOW_STEPS.map((opacity, index) => (
            <Stop
              key={index}
              offset={index / (GLOW_STEPS.length - 1)}
              stopColor={colors.primary}
              stopOpacity={opacity}
            />
          ))}
        </RadialGradient>
      </Defs>
      <Circle cx={GLOW_SIZE / 2} cy={GLOW_SIZE / 2} r={GLOW_SIZE / 2} fill="url(#glow)" />
    </Svg>
  );
}

const STAYS_MS = 1300;
const LEAVES_MS = 250;

/** From the top, as a part of the screen */
const RING_CENTER = 0.37;
/** The same as `imageWidth` in app.json, so the phone's own splash turns into this one. */
const RING_SIZE = 169;

const GLOW_SIZE = 400;
const GLOW_CENTER = { x: 85, y: 89 };
const GLOW_STEPS = [0.16, 0.135, 0.095, 0.042, 0.011, 0];

/** How bright each dot is as the light walks from left to right */
const DOTS = [
  [1, 0.25, 0.5, 1],
  [0.5, 1, 0.25, 0.5],
  [0.25, 0.5, 1, 0.25],
];
const DOT_SIZE = 8;

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.bg,
  },
  glow: {
    position: 'absolute',
    left: GLOW_CENTER.x - GLOW_SIZE / 2,
    top: GLOW_CENTER.y - GLOW_SIZE / 2,
  },
  logo: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
  },
  words: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingTop: spacing.lg,
  },
  name: {
    width: 246,
    height: 66,
    // The line below RIZEN is a little longer. This keeps RIZEN itself in the middle.
    marginLeft: spacing.ms,
  },
  line: {
    width: 150,
    height: 1,
    backgroundColor: colors.text,
    opacity: 0.25,
  },
  dots: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 116,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  version: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 47,
    alignItems: 'center',
  },
});
