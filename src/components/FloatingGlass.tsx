import { BlurView } from 'expo-blur';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { floatingGlass, radius, shadow } from '@/theme';

/** What the glass blurs: the page behind it. Null: there is nothing to blur, so it gets darker. */
export type GlassTarget = RefObject<ComponentRef<typeof View> | null> | null;

type FloatingGlassProps = {
  target: GlassTarget;
  /** Between the glass and its line, such as the neon light */
  light?: ReactNode;
  children: ReactNode;
};

/** Fully round glass that floats above the page. */
export function FloatingGlass({ target, light, children }: FloatingGlassProps) {
  return (
    <View style={styles.glass}>
      <View style={styles.inside}>
        {target && CAN_BLUR ? (
          <BlurView
            blurTarget={target}
            blurMethod="dimezisBlurViewSdk31Plus"
            {...floatingGlass.blur}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.solid]} />
        )}
        <View style={[StyleSheet.absoluteFill, styles.shade]} />
        {light}
        <View style={[StyleSheet.absoluteFill, styles.line]} />
      </View>
      {children}
    </View>
  );
}

/** Before Android 12 a blur is too much work for the phone. */
const CAN_BLUR = Platform.OS !== 'android' || Platform.Version >= 31;

const styles = StyleSheet.create({
  glass: {
    borderRadius: radius.full,
    boxShadow: shadow.navigation,
  },
  inside: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    borderRadius: radius.full,
    pointerEvents: 'none',
  },
  solid: {
    backgroundColor: floatingGlass.solid,
  },
  shade: {
    backgroundImage: floatingGlass.shade,
  },
  line: {
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: floatingGlass.line,
  },
});
