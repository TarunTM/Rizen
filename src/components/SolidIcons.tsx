import type { ComponentType } from 'react';
import Svg, { Path } from 'react-native-svg';

type IconProps = { size: number; color: string; strokeWidth?: number };

/** Anything that draws an icon: one of ours, or one from lucide. */
export type IconType = ComponentType<IconProps>;

/** Draws one filled shape. `box` is the size of the drawing in Figma. */
function solid(box: number, d: string): IconType {
  return function SolidIcon({ size, color }) {
    return (
      <Svg width={size} height={size} viewBox={`0 0 ${box} ${box}`}>
        <Path d={d} fill={color} fillRule="evenodd" />
      </Svg>
    );
  };
}

// Copied from the final Figma screens. Lucide only has outlines: filled, their corners look blobby.

export const PlayIcon = solid(18, 'M4.5 2.25L15 9L4.5 15.75z');

export const BoltIcon = solid(16, 'M8.67 1.33L2 9.33h6L7.33 14.67L14 6.67H8z');

export const FlameIcon = solid(
  18,
  'M6.375 10.875A1.875 1.875 0 0 0 8.25 9c0-1.035-.375-1.5-.75-2.25C6.696 5.143 7.332 3.71 9 2.25c.375 1.875 1.5 3.675 3 4.875s2.25 2.625 2.25 4.125a5.25 5.25 0 1 1-10.5 0c0-.865.325-1.72.75-2.25a1.875 1.875 0 0 0 1.875 1.875z',
);

export const PersonIcon = solid(
  24,
  'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.66-5.33-4-8-4z',
);

export const PlanListIcon = solid(24, 'M3 19h18v-6H3zM3 11h18V9H3zM3 5v2h18V5z');

export const DumbbellIcon = solid(
  24,
  'M6 5v14h3v-6h6v6h3V5h-3v6H9V5zM3 15a1 1 0 0 0 1 1h1V8H4a1 1 0 0 0-1 1v2H2v2h1zM21 9a1 1 0 0 0-1-1h-1v8h1a1 1 0 0 0 1-1v-2h1v-2h-1z',
);

// Not in Figma: our own settings, drawn in the same style.

export const TargetIcon = solid(
  24,
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 5.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
);

export const WeightIcon = solid(
  24,
  'M12 2a4 4 0 0 0-3.87 5H7a2 2 0 0 0-1.94 1.52l-2.6 10.99A2 2 0 0 0 4.4 22h15.2a2 2 0 0 0 1.94-2.49l-2.6-10.99A2 2 0 0 0 17 7h-1.13A4 4 0 0 0 12 2zM12 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
);

export const BellIcon = solid(
  24,
  'M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zM18 16v-5c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1z',
);

/** Two footprints */
export const StepsIcon = solid(
  24,
  'M8 3c2.2 0 3.5 2.2 3.5 5 0 1.8-.5 3-.9 4.5H5.6C5 11 4.5 9.8 4.5 8 4.5 5.2 5.8 3 8 3zM5.7 14.5h4.6v1.2a2.3 2.3 0 0 1-4.6 0zM16 6c2.2 0 3.5 2.2 3.5 5 0 1.8-.5 3-1.1 4.5h-5C13 14 12.5 12.8 12.5 11c0-2.8 1.3-5 3.5-5zM13.7 17.5h4.6v1.2a2.3 2.3 0 0 1-4.6 0z',
);

export const ShieldIcon = solid(
  24,
  'M12 1.5L3.5 5v6.2c0 5.2 3.6 9.9 8.5 11.3 4.9-1.4 8.5-6.1 8.5-11.3V5z',
);

export const ChartIcon = solid(24, 'M4 10h4v10H4zM10 4h4v16h-4zM16 14h4v6h-4z');
