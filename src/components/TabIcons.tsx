import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/** Icons copied from the navigation in Figma. Lucide's house and dumbbell look different. */
type TabIconProps = {
  color: ColorValue;
  size: number;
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

export function RecordIcon({ color, size }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={11} stroke={color} strokeWidth={2} />
      <Circle cx={12} cy={12} r={7} fill={color} />
    </Svg>
  );
}
