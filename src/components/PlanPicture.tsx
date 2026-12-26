import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { muscleGroupOf, type Muscle } from '@/lib/muscles';

const FULL_BODY = require('../../assets/plans/full-body.jpg');
const UPPER_BODY = require('../../assets/plans/upper-body.jpg');
const THREE_BODIES = require('../../assets/plans/push-pull-legs.jpg');

/** By plan id. All other plans show the full body. */
const PICTURES: Record<string, typeof FULL_BODY> = {
  'starter-upper-lower': UPPER_BODY,
  'starter-push-pull-legs': THREE_BODIES,
};

type PlanPictureProps = { planId: string; style: StyleProp<ImageStyle> };

/** The picture of a plan from Figma. The name is always next to it, so screen readers skip it. */
export function PlanPicture({ planId, style }: PlanPictureProps) {
  return <Image source={PICTURES[planId] ?? FULL_BODY} aria-hidden style={style} />;
}

type MusclePictureProps = { muscles: Muscle[]; style: StyleProp<ImageStyle> };

/** The same pictures for a workout: the full body if you trained your legs. */
export function MusclePicture({ muscles, style }: MusclePictureProps) {
  const legs = muscles.some((muscle) => muscleGroupOf(muscle) === 'legs');
  return <Image source={legs ? FULL_BODY : UPPER_BODY} aria-hidden style={style} />;
}
