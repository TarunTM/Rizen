import { StyleSheet, View, type ColorValue } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { colors } from '@/theme';

/** Icons copied from the "nav wrap" component in Figma. Lucide's house and dumbbell look different. */
type TabIconProps = {
  color: ColorValue;
  size: number;
  focused?: boolean;
};

export function HomeIcon({ color, size }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PlansIcon({ color, size }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 7v10M18 7v10M3.5 9.5v5M20.5 9.5v5M6 12h12"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Glows softly while the Record tab is open. */
export function RecordIcon({ color, size, focused }: TabIconProps) {
  return (
    <View>
      {focused ? <RecordGlow /> : null}
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx={12} cy={12} r={11} stroke={color} strokeWidth={2} />
        <Circle cx={12} cy={12} r={7} fill={color} />
      </Svg>
    </View>
  );
}

const GLOW_SIZE = 56;

/**
 * Figma's glow also shines through the gap between ring and dot. A normal shadow only shows
 * around the outside, so this is a gradient with strengths measured from the Figma component.
 */
function RecordGlow() {
  return (
    <Svg width={GLOW_SIZE} height={GLOW_SIZE} style={styles.glow}>
      <Defs>
        <RadialGradient id="glow">
          <Stop offset="0" stopColor={colors.primary} stopOpacity={0.19} />
          <Stop offset="0.25" stopColor={colors.primary} stopOpacity={0.14} />
          <Stop offset="0.5" stopColor={colors.primary} stopOpacity={0.064} />
          <Stop offset="0.7" stopColor={colors.primary} stopOpacity={0.024} />
          <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={GLOW_SIZE / 2} cy={GLOW_SIZE / 2} r={GLOW_SIZE / 2} fill="url(#glow)" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  // Centred on the 24-wide icon, then 6 lower, as in Figma.
  glow: {
    position: 'absolute',
    left: -16,
    top: -10,
  },
});
