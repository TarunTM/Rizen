import type { LucideIcon } from 'lucide-react-native';
import BicepsFlexed from 'lucide-react-native/icons/biceps-flexed';
import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import ChartNoAxesCombined from 'lucide-react-native/icons/chart-no-axes-combined';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import Trophy from 'lucide-react-native/icons/trophy';
import Users from 'lucide-react-native/icons/users';
import Zap from 'lucide-react-native/icons/zap';
import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import type { BadgeId } from '@/lib/badges';
import { badgeGradients, colors } from '@/theme';

const ICONS: Record<BadgeId, LucideIcon> = {
  'first-rep': Dumbbell,
  'week-one': CalendarCheck,
  'iron-habit': Zap,
  'comeback-kid': RotateCcw,
  'pr-hunter': Trophy,
  'ten-down': ChartNoAxesCombined,
  'fifty-strong': BicepsFlexed,
  'crew-starter': Users,
};

type BadgePictureProps = {
  id: BadgeId;
  earned: boolean;
  /** From 0 to 1. The ring of a badge you don't have yet fills up. */
  progress?: number;
  size?: number;
};

/** A round badge as in Figma: white if it is yours. Before that it is grey, and its ring fills up. */
export function BadgePicture({ id, earned, progress = 0, size = 64 }: BadgePictureProps) {
  const Icon = ICONS[id];
  // A name of its own: in a browser, names count for the whole page, also for hidden badges.
  const gradient = useId();

  return (
    // Hidden from screen readers: the name is always written next to it.
    <View aria-hidden style={[styles.frame, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Defs>
          <Gradient id={gradient} tone="ring" to={100} />
        </Defs>
        <Circle cx={50} cy={50} r={RING_RADIUS} fill={colors.fill} fillOpacity={0.5} />
        {earned ? (
          <>
            <Circle
              cx={50}
              cy={50}
              r={39}
              fill="none"
              stroke={colors.progress}
              strokeOpacity={0.18}
              strokeWidth={1}
            />
            {/* The small gap at the top is part of the design. */}
            <Path
              d={arc(3, 357)}
              fill="none"
              stroke={`url(#${gradient})`}
              strokeWidth={RING_WIDTH}
            />
          </>
        ) : (
          <>
            <Circle
              cx={50}
              cy={50}
              r={RING_RADIUS}
              fill="none"
              stroke={colors.progressFill}
              strokeWidth={RING_WIDTH}
            />
            {progress > 0 ? (
              <Path
                d={arc(0, Math.min(progress, 0.999) * 360)}
                fill="none"
                stroke={colors.progress}
                strokeOpacity={0.8}
                strokeWidth={RING_WIDTH}
              />
            ) : null}
          </>
        )}
      </Svg>
      <View>
        <Icon
          size={size * 0.4}
          strokeWidth={1.5}
          color={earned ? `url(#${gradient}-icon)` : colors.textTertiary}
        >
          <Defs>
            <Gradient id={`${gradient}-icon`} tone="icon" to={24} />
          </Defs>
        </Icon>
      </View>
    </View>
  );
}

type GradientProps = { id: string; tone: keyof typeof badgeGradients; to: number };

/** From top to bottom, in the units of the drawing: one gradient for all lines of an icon. */
function Gradient({ id, tone, to }: GradientProps) {
  const [light, dark] = badgeGradients[tone];
  return (
    <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={to}>
      <Stop offset={0} stopColor={light} />
      <Stop offset={1} stopColor={dark} />
    </LinearGradient>
  );
}

// In a drawing of 100 by 100
const RING_RADIUS = 48;
const RING_WIDTH = 2.8;

/** A part of the ring, in degrees from 12 o'clock */
function arc(from: number, to: number): string {
  const point = (degrees: number) => {
    const angle = ((degrees - 90) * Math.PI) / 180;
    return `${50 + RING_RADIUS * Math.cos(angle)} ${50 + RING_RADIUS * Math.sin(angle)}`;
  };
  const isLong = to - from > 180 ? 1 : 0;
  return `M ${point(from)} A ${RING_RADIUS} ${RING_RADIUS} 0 ${isLong} 1 ${point(to)}`;
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
