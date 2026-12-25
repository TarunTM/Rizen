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
import { badgeTones, colors, type BadgeTone } from '@/theme';

const LOOKS: Record<BadgeId, { icon: LucideIcon; tone: BadgeTone }> = {
  'first-rep': { icon: Dumbbell, tone: 'silver' },
  'week-one': { icon: CalendarCheck, tone: 'green' },
  'iron-habit': { icon: Zap, tone: 'lime' },
  'comeback-kid': { icon: RotateCcw, tone: 'flame' },
  'pr-hunter': { icon: Trophy, tone: 'blue' },
  'ten-down': { icon: ChartNoAxesCombined, tone: 'blue' },
  'fifty-strong': { icon: BicepsFlexed, tone: 'amber' },
  'crew-starter': { icon: Users, tone: 'purple' },
};

type BadgePictureProps = {
  id: BadgeId;
  earned: boolean;
  /** From 0 to 1. The ring of a badge you don't have yet fills up. */
  progress?: number;
  size?: number;
};

/** A round badge as in Figma. Grey until you earn it. */
export function BadgePicture({ id, earned, progress = 0, size = 64 }: BadgePictureProps) {
  const { icon: Icon, tone } = LOOKS[id];
  // A name of its own: in a browser, names count for the whole page, also for hidden badges.
  const gradient = useId();

  return (
    // Hidden from screen readers: the name is always written next to it.
    <View aria-hidden style={[styles.frame, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Defs>
          <Gradient id={gradient} tone={tone} from={0} to={100} />
        </Defs>
        <Circle cx={50} cy={50} r={RING_RADIUS} fill={colors.badgeDisc} />
        {earned ? (
          <>
            <Circle
              cx={50}
              cy={50}
              r={39}
              fill="none"
              stroke={badgeTones[tone][1]}
              strokeOpacity={0.35}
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
              stroke={colors.border}
              strokeWidth={RING_WIDTH}
            />
            {progress > 0 ? (
              <Path
                d={arc(0, Math.min(progress, 0.999) * 360)}
                fill="none"
                stroke={badgeTones[tone][1]}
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
          {/* Longer than the icon itself, so its top isn't as bright as the top of the ring. */}
          <Defs>
            <Gradient id={`${gradient}-icon`} tone={tone} from={-8} to={36} />
          </Defs>
        </Icon>
      </View>
    </View>
  );
}

type GradientProps = { id: string; tone: BadgeTone; from: number; to: number };

/** From top to bottom, in the units of the drawing: one gradient for all lines of an icon. */
function Gradient({ id, tone, from, to }: GradientProps) {
  const [light, middle, dark] = badgeTones[tone];
  return (
    <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={from} x2={0} y2={to}>
      <Stop offset={0} stopColor={light} />
      <Stop offset={0.5} stopColor={middle} />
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
