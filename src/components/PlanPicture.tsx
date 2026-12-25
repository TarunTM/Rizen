import { Image, type ImageStyle, type StyleProp } from 'react-native';

const FULL_BODY = require('../../assets/plans/full-body.jpg');
const UPPER_BODY = require('../../assets/plans/upper-body.jpg');

/** By plan id. All other plans show the full body. */
const PICTURES: Record<string, typeof FULL_BODY> = {
  'starter-upper-lower': UPPER_BODY,
  'starter-push-pull-legs': UPPER_BODY,
};

type PlanPictureProps = { planId: string; style: StyleProp<ImageStyle> };

/** The picture of a plan from Figma. The name is always next to it, so screen readers skip it. */
export function PlanPicture({ planId, style }: PlanPictureProps) {
  return <Image source={PICTURES[planId] ?? FULL_BODY} aria-hidden style={style} />;
}
