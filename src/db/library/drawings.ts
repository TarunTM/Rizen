import type { ImageSourcePropType } from 'react-native';

type Drawing = {
  /** One position, for lists */
  tile: ImageSourcePropType;
  /** Start and finish next to each other, for the exercise page */
  picture: ImageSourcePropType;
};

/**
 * The drawings in assets/exercises, by exercise id. The app only bundles pictures that are written
 * out in the code, so each one needs a line here.
 *
 * To add a drawing: put a file named after the exercise id in both folders, then add its line.
 */
export const DRAWINGS: Record<string, Drawing> = {
  'ab-wheel-rollout': {
    tile: require('../../../assets/exercises/tiles/ab-wheel-rollout.png'),
    picture: require('../../../assets/exercises/pictures/ab-wheel-rollout.png'),
  },
  'alternating-dumbbell-curl': {
    tile: require('../../../assets/exercises/tiles/alternating-dumbbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/alternating-dumbbell-curl.png'),
  },
  'arnold-press': {
    tile: require('../../../assets/exercises/tiles/arnold-press.png'),
    picture: require('../../../assets/exercises/pictures/arnold-press.png'),
  },
  'back-extension': {
    tile: require('../../../assets/exercises/tiles/back-extension.png'),
    picture: require('../../../assets/exercises/pictures/back-extension.png'),
  },
  'band-calf-raise': {
    tile: require('../../../assets/exercises/tiles/band-calf-raise.png'),
    picture: require('../../../assets/exercises/pictures/band-calf-raise.png'),
  },
  'band-curl': {
    tile: require('../../../assets/exercises/tiles/band-curl.png'),
    picture: require('../../../assets/exercises/pictures/band-curl.png'),
  },
  'band-fly': {
    tile: require('../../../assets/exercises/tiles/band-fly.png'),
    picture: require('../../../assets/exercises/pictures/band-fly.png'),
  },
  'band-incline-press': {
    tile: require('../../../assets/exercises/tiles/band-incline-press.png'),
    picture: require('../../../assets/exercises/pictures/band-incline-press.png'),
  },
  'band-reverse-fly': {
    tile: require('../../../assets/exercises/tiles/band-reverse-fly.png'),
    picture: require('../../../assets/exercises/pictures/band-reverse-fly.png'),
  },
  'band-squat': {
    tile: require('../../../assets/exercises/tiles/band-squat.png'),
    picture: require('../../../assets/exercises/pictures/band-squat.png'),
  },
  'band-upright-row': {
    tile: require('../../../assets/exercises/tiles/band-upright-row.png'),
    picture: require('../../../assets/exercises/pictures/band-upright-row.png'),
  },
  'barbell-back-squat': {
    tile: require('../../../assets/exercises/tiles/barbell-back-squat.png'),
    picture: require('../../../assets/exercises/pictures/barbell-back-squat.png'),
  },
  'barbell-bench-press': {
    tile: require('../../../assets/exercises/tiles/barbell-bench-press.png'),
    picture: require('../../../assets/exercises/pictures/barbell-bench-press.png'),
  },
  'barbell-calf-raise': {
    tile: require('../../../assets/exercises/tiles/barbell-calf-raise.png'),
    picture: require('../../../assets/exercises/pictures/barbell-calf-raise.png'),
  },
  'barbell-curl': {
    tile: require('../../../assets/exercises/tiles/barbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/barbell-curl.png'),
  },
  'barbell-deadlift': {
    tile: require('../../../assets/exercises/tiles/barbell-deadlift.png'),
    picture: require('../../../assets/exercises/pictures/barbell-deadlift.png'),
  },
  'barbell-front-raise': {
    tile: require('../../../assets/exercises/tiles/barbell-front-raise.png'),
    picture: require('../../../assets/exercises/pictures/barbell-front-raise.png'),
  },
  'barbell-hack-squat': {
    tile: require('../../../assets/exercises/tiles/barbell-hack-squat.png'),
    picture: require('../../../assets/exercises/pictures/barbell-hack-squat.png'),
  },
  'barbell-lunge': {
    tile: require('../../../assets/exercises/tiles/barbell-lunge.png'),
    picture: require('../../../assets/exercises/pictures/barbell-lunge.png'),
  },
  'barbell-preacher-curl': {
    tile: require('../../../assets/exercises/tiles/barbell-preacher-curl.png'),
    picture: require('../../../assets/exercises/pictures/barbell-preacher-curl.png'),
  },
  'barbell-pullover': {
    tile: require('../../../assets/exercises/tiles/barbell-pullover.png'),
    picture: require('../../../assets/exercises/pictures/barbell-pullover.png'),
  },
  'barbell-reverse-lunge': {
    tile: require('../../../assets/exercises/tiles/barbell-reverse-lunge.png'),
    picture: require('../../../assets/exercises/pictures/barbell-reverse-lunge.png'),
  },
  'barbell-rollout': {
    tile: require('../../../assets/exercises/tiles/barbell-rollout.png'),
    picture: require('../../../assets/exercises/pictures/barbell-rollout.png'),
  },
  'barbell-row': {
    tile: require('../../../assets/exercises/tiles/barbell-row.png'),
    picture: require('../../../assets/exercises/pictures/barbell-row.png'),
  },
  'barbell-seated-calf-raise': {
    tile: require('../../../assets/exercises/tiles/barbell-seated-calf-raise.png'),
    picture: require('../../../assets/exercises/pictures/barbell-seated-calf-raise.png'),
  },
  'barbell-shrug': {
    tile: require('../../../assets/exercises/tiles/barbell-shrug.png'),
    picture: require('../../../assets/exercises/pictures/barbell-shrug.png'),
  },
  'barbell-side-bend': {
    tile: require('../../../assets/exercises/tiles/barbell-side-bend.png'),
    picture: require('../../../assets/exercises/pictures/barbell-side-bend.png'),
  },
  'barbell-side-lunge': {
    tile: require('../../../assets/exercises/tiles/barbell-side-lunge.png'),
    picture: require('../../../assets/exercises/pictures/barbell-side-lunge.png'),
  },
  'barbell-step-up': {
    tile: require('../../../assets/exercises/tiles/barbell-step-up.png'),
    picture: require('../../../assets/exercises/pictures/barbell-step-up.png'),
  },
  'barbell-upright-row': {
    tile: require('../../../assets/exercises/tiles/barbell-upright-row.png'),
    picture: require('../../../assets/exercises/pictures/barbell-upright-row.png'),
  },
  'bench-dip': {
    tile: require('../../../assets/exercises/tiles/bench-dip.png'),
    picture: require('../../../assets/exercises/pictures/bench-dip.png'),
  },
  'bench-knee-tuck': {
    tile: require('../../../assets/exercises/tiles/bench-knee-tuck.png'),
    picture: require('../../../assets/exercises/pictures/bench-knee-tuck.png'),
  },
  'bent-over-reverse-fly': {
    tile: require('../../../assets/exercises/tiles/bent-over-reverse-fly.png'),
    picture: require('../../../assets/exercises/pictures/bent-over-reverse-fly.png'),
  },
  'bicycle-crunch': {
    tile: require('../../../assets/exercises/tiles/bicycle-crunch.png'),
    picture: require('../../../assets/exercises/pictures/bicycle-crunch.png'),
  },
  'box-squat': {
    tile: require('../../../assets/exercises/tiles/box-squat.png'),
    picture: require('../../../assets/exercises/pictures/box-squat.png'),
  },
  'bulgarian-split-squat': {
    tile: require('../../../assets/exercises/tiles/bulgarian-split-squat.png'),
    picture: require('../../../assets/exercises/pictures/bulgarian-split-squat.png'),
  },
  'cable-crunch': {
    tile: require('../../../assets/exercises/tiles/cable-crunch.png'),
    picture: require('../../../assets/exercises/pictures/cable-crunch.png'),
  },
  'cable-curl': {
    tile: require('../../../assets/exercises/tiles/cable-curl.png'),
    picture: require('../../../assets/exercises/pictures/cable-curl.png'),
  },
  'cable-fly': {
    tile: require('../../../assets/exercises/tiles/cable-fly.png'),
    picture: require('../../../assets/exercises/pictures/cable-fly.png'),
  },
  'cable-front-raise': {
    tile: require('../../../assets/exercises/tiles/cable-front-raise.png'),
    picture: require('../../../assets/exercises/pictures/cable-front-raise.png'),
  },
  'cable-glute-kickback': {
    tile: require('../../../assets/exercises/tiles/cable-glute-kickback.png'),
    picture: require('../../../assets/exercises/pictures/cable-glute-kickback.png'),
  },
  'cable-hip-adduction': {
    tile: require('../../../assets/exercises/tiles/cable-hip-adduction.png'),
    picture: require('../../../assets/exercises/pictures/cable-hip-adduction.png'),
  },
  'cable-internal-rotation': {
    tile: require('../../../assets/exercises/tiles/cable-internal-rotation.png'),
    picture: require('../../../assets/exercises/pictures/cable-internal-rotation.png'),
  },
  'cable-preacher-curl': {
    tile: require('../../../assets/exercises/tiles/cable-preacher-curl.png'),
    picture: require('../../../assets/exercises/pictures/cable-preacher-curl.png'),
  },
  'cable-reverse-fly': {
    tile: require('../../../assets/exercises/tiles/cable-reverse-fly.png'),
    picture: require('../../../assets/exercises/pictures/cable-reverse-fly.png'),
  },
  'cable-shrug': {
    tile: require('../../../assets/exercises/tiles/cable-shrug.png'),
    picture: require('../../../assets/exercises/pictures/cable-shrug.png'),
  },
  'cable-upright-row': {
    tile: require('../../../assets/exercises/tiles/cable-upright-row.png'),
    picture: require('../../../assets/exercises/pictures/cable-upright-row.png'),
  },
  'cable-woodchop': {
    tile: require('../../../assets/exercises/tiles/cable-woodchop.png'),
    picture: require('../../../assets/exercises/pictures/cable-woodchop.png'),
  },
  'chest-dip': {
    tile: require('../../../assets/exercises/tiles/chest-dip.png'),
    picture: require('../../../assets/exercises/pictures/chest-dip.png'),
  },
  'chest-supported-curl': {
    tile: require('../../../assets/exercises/tiles/chest-supported-curl.png'),
    picture: require('../../../assets/exercises/pictures/chest-supported-curl.png'),
  },
  'chest-supported-reverse-fly': {
    tile: require('../../../assets/exercises/tiles/chest-supported-reverse-fly.png'),
    picture: require('../../../assets/exercises/pictures/chest-supported-reverse-fly.png'),
  },
  'chin-up': {
    tile: require('../../../assets/exercises/tiles/chin-up.png'),
    picture: require('../../../assets/exercises/pictures/chin-up.png'),
  },
  'close-grip-barbell-curl': {
    tile: require('../../../assets/exercises/tiles/close-grip-barbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/close-grip-barbell-curl.png'),
  },
  'close-grip-bench-press': {
    tile: require('../../../assets/exercises/tiles/close-grip-bench-press.png'),
    picture: require('../../../assets/exercises/pictures/close-grip-bench-press.png'),
  },
  'close-grip-lat-pulldown': {
    tile: require('../../../assets/exercises/tiles/close-grip-lat-pulldown.png'),
    picture: require('../../../assets/exercises/pictures/close-grip-lat-pulldown.png'),
  },
  'close-grip-push-up': {
    tile: require('../../../assets/exercises/tiles/close-grip-push-up.png'),
    picture: require('../../../assets/exercises/pictures/close-grip-push-up.png'),
  },
  'concentration-curl': {
    tile: require('../../../assets/exercises/tiles/concentration-curl.png'),
    picture: require('../../../assets/exercises/pictures/concentration-curl.png'),
  },
  'cross-body-crunch': {
    tile: require('../../../assets/exercises/tiles/cross-body-crunch.png'),
    picture: require('../../../assets/exercises/pictures/cross-body-crunch.png'),
  },
  'cross-body-hammer-curl': {
    tile: require('../../../assets/exercises/tiles/cross-body-hammer-curl.png'),
    picture: require('../../../assets/exercises/pictures/cross-body-hammer-curl.png'),
  },
  'crunch': {
    tile: require('../../../assets/exercises/tiles/crunch.png'),
    picture: require('../../../assets/exercises/pictures/crunch.png'),
  },
  'decline-barbell-bench-press': {
    tile: require('../../../assets/exercises/tiles/decline-barbell-bench-press.png'),
    picture: require('../../../assets/exercises/pictures/decline-barbell-bench-press.png'),
  },
  'decline-crunch': {
    tile: require('../../../assets/exercises/tiles/decline-crunch.png'),
    picture: require('../../../assets/exercises/pictures/decline-crunch.png'),
  },
  'decline-dumbbell-fly': {
    tile: require('../../../assets/exercises/tiles/decline-dumbbell-fly.png'),
    picture: require('../../../assets/exercises/pictures/decline-dumbbell-fly.png'),
  },
  'decline-dumbbell-press': {
    tile: require('../../../assets/exercises/tiles/decline-dumbbell-press.png'),
    picture: require('../../../assets/exercises/pictures/decline-dumbbell-press.png'),
  },
  'decline-machine-press': {
    tile: require('../../../assets/exercises/tiles/decline-machine-press.png'),
    picture: require('../../../assets/exercises/pictures/decline-machine-press.png'),
  },
  'decline-oblique-crunch': {
    tile: require('../../../assets/exercises/tiles/decline-oblique-crunch.png'),
    picture: require('../../../assets/exercises/pictures/decline-oblique-crunch.png'),
  },
  'decline-push-up': {
    tile: require('../../../assets/exercises/tiles/decline-push-up.png'),
    picture: require('../../../assets/exercises/pictures/decline-push-up.png'),
  },
  'decline-reverse-crunch': {
    tile: require('../../../assets/exercises/tiles/decline-reverse-crunch.png'),
    picture: require('../../../assets/exercises/pictures/decline-reverse-crunch.png'),
  },
  'drag-curl': {
    tile: require('../../../assets/exercises/tiles/drag-curl.png'),
    picture: require('../../../assets/exercises/pictures/drag-curl.png'),
  },
  'dumbbell-bench-press': {
    tile: require('../../../assets/exercises/tiles/dumbbell-bench-press.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-bench-press.png'),
  },
  'dumbbell-curl': {
    tile: require('../../../assets/exercises/tiles/dumbbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-curl.png'),
  },
  'dumbbell-fly': {
    tile: require('../../../assets/exercises/tiles/dumbbell-fly.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-fly.png'),
  },
  'dumbbell-front-raise': {
    tile: require('../../../assets/exercises/tiles/dumbbell-front-raise.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-front-raise.png'),
  },
  'dumbbell-lateral-raise': {
    tile: require('../../../assets/exercises/tiles/dumbbell-lateral-raise.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-lateral-raise.png'),
  },
  'dumbbell-lunge': {
    tile: require('../../../assets/exercises/tiles/dumbbell-lunge.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-lunge.png'),
  },
  'dumbbell-preacher-curl': {
    tile: require('../../../assets/exercises/tiles/dumbbell-preacher-curl.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-preacher-curl.png'),
  },
  'dumbbell-pullover': {
    tile: require('../../../assets/exercises/tiles/dumbbell-pullover.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-pullover.png'),
  },
  'dumbbell-reverse-lunge': {
    tile: require('../../../assets/exercises/tiles/dumbbell-reverse-lunge.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-reverse-lunge.png'),
  },
  'dumbbell-romanian-deadlift': {
    tile: require('../../../assets/exercises/tiles/dumbbell-romanian-deadlift.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-romanian-deadlift.png'),
  },
  'dumbbell-russian-twist': {
    tile: require('../../../assets/exercises/tiles/dumbbell-russian-twist.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-russian-twist.png'),
  },
  'dumbbell-shoulder-press': {
    tile: require('../../../assets/exercises/tiles/dumbbell-shoulder-press.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-shoulder-press.png'),
  },
  'dumbbell-shrug': {
    tile: require('../../../assets/exercises/tiles/dumbbell-shrug.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-shrug.png'),
  },
  'dumbbell-side-bend': {
    tile: require('../../../assets/exercises/tiles/dumbbell-side-bend.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-side-bend.png'),
  },
  'dumbbell-squat': {
    tile: require('../../../assets/exercises/tiles/dumbbell-squat.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-squat.png'),
  },
  'dumbbell-step-up': {
    tile: require('../../../assets/exercises/tiles/dumbbell-step-up.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-step-up.png'),
  },
  'dumbbell-sumo-squat': {
    tile: require('../../../assets/exercises/tiles/dumbbell-sumo-squat.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-sumo-squat.png'),
  },
  'dumbbell-upright-row': {
    tile: require('../../../assets/exercises/tiles/dumbbell-upright-row.png'),
    picture: require('../../../assets/exercises/pictures/dumbbell-upright-row.png'),
  },
  'ez-bar-curl': {
    tile: require('../../../assets/exercises/tiles/ez-bar-curl.png'),
    picture: require('../../../assets/exercises/pictures/ez-bar-curl.png'),
  },
  'face-pull': {
    tile: require('../../../assets/exercises/tiles/face-pull.png'),
    picture: require('../../../assets/exercises/pictures/face-pull.png'),
  },
  'flat-bench-cable-fly': {
    tile: require('../../../assets/exercises/tiles/flat-bench-cable-fly.png'),
    picture: require('../../../assets/exercises/pictures/flat-bench-cable-fly.png'),
  },
  'flutter-kick': {
    tile: require('../../../assets/exercises/tiles/flutter-kick.png'),
    picture: require('../../../assets/exercises/pictures/flutter-kick.png'),
  },
  'front-squat': {
    tile: require('../../../assets/exercises/tiles/front-squat.png'),
    picture: require('../../../assets/exercises/pictures/front-squat.png'),
  },
  'glute-bridge': {
    tile: require('../../../assets/exercises/tiles/glute-bridge.png'),
    picture: require('../../../assets/exercises/pictures/glute-bridge.png'),
  },
  'goblet-squat': {
    tile: require('../../../assets/exercises/tiles/goblet-squat.png'),
    picture: require('../../../assets/exercises/pictures/goblet-squat.png'),
  },
  'good-morning': {
    tile: require('../../../assets/exercises/tiles/good-morning.png'),
    picture: require('../../../assets/exercises/pictures/good-morning.png'),
  },
  'hammer-curl': {
    tile: require('../../../assets/exercises/tiles/hammer-curl.png'),
    picture: require('../../../assets/exercises/pictures/hammer-curl.png'),
  },
  'hammer-grip-incline-press': {
    tile: require('../../../assets/exercises/tiles/hammer-grip-incline-press.png'),
    picture: require('../../../assets/exercises/pictures/hammer-grip-incline-press.png'),
  },
  'handstand-push-up': {
    tile: require('../../../assets/exercises/tiles/handstand-push-up.png'),
    picture: require('../../../assets/exercises/pictures/handstand-push-up.png'),
  },
  'hanging-leg-raise': {
    tile: require('../../../assets/exercises/tiles/hanging-leg-raise.png'),
    picture: require('../../../assets/exercises/pictures/hanging-leg-raise.png'),
  },
  'incline-barbell-bench-press': {
    tile: require('../../../assets/exercises/tiles/incline-barbell-bench-press.png'),
    picture: require('../../../assets/exercises/pictures/incline-barbell-bench-press.png'),
  },
  'incline-cable-fly': {
    tile: require('../../../assets/exercises/tiles/incline-cable-fly.png'),
    picture: require('../../../assets/exercises/pictures/incline-cable-fly.png'),
  },
  'incline-dumbbell-curl': {
    tile: require('../../../assets/exercises/tiles/incline-dumbbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/incline-dumbbell-curl.png'),
  },
  'incline-dumbbell-fly': {
    tile: require('../../../assets/exercises/tiles/incline-dumbbell-fly.png'),
    picture: require('../../../assets/exercises/pictures/incline-dumbbell-fly.png'),
  },
  'incline-dumbbell-press': {
    tile: require('../../../assets/exercises/tiles/incline-dumbbell-press.png'),
    picture: require('../../../assets/exercises/pictures/incline-dumbbell-press.png'),
  },
  'incline-dumbbell-triceps-extension': {
    tile: require('../../../assets/exercises/tiles/incline-dumbbell-triceps-extension.png'),
    picture: require('../../../assets/exercises/pictures/incline-dumbbell-triceps-extension.png'),
  },
  'incline-machine-press': {
    tile: require('../../../assets/exercises/tiles/incline-machine-press.png'),
    picture: require('../../../assets/exercises/pictures/incline-machine-press.png'),
  },
  'incline-smith-machine-press': {
    tile: require('../../../assets/exercises/tiles/incline-smith-machine-press.png'),
    picture: require('../../../assets/exercises/pictures/incline-smith-machine-press.png'),
  },
  'inverted-row': {
    tile: require('../../../assets/exercises/tiles/inverted-row.png'),
    picture: require('../../../assets/exercises/pictures/inverted-row.png'),
  },
  'jm-press': {
    tile: require('../../../assets/exercises/tiles/jm-press.png'),
    picture: require('../../../assets/exercises/pictures/jm-press.png'),
  },
  'kettlebell-floor-press': {
    tile: require('../../../assets/exercises/tiles/kettlebell-floor-press.png'),
    picture: require('../../../assets/exercises/pictures/kettlebell-floor-press.png'),
  },
  'kettlebell-front-squat': {
    tile: require('../../../assets/exercises/tiles/kettlebell-front-squat.png'),
    picture: require('../../../assets/exercises/pictures/kettlebell-front-squat.png'),
  },
  'kettlebell-high-pull': {
    tile: require('../../../assets/exercises/tiles/kettlebell-high-pull.png'),
    picture: require('../../../assets/exercises/pictures/kettlebell-high-pull.png'),
  },
  'kettlebell-pistol-squat': {
    tile: require('../../../assets/exercises/tiles/kettlebell-pistol-squat.png'),
    picture: require('../../../assets/exercises/pictures/kettlebell-pistol-squat.png'),
  },
  'kettlebell-row': {
    tile: require('../../../assets/exercises/tiles/kettlebell-row.png'),
    picture: require('../../../assets/exercises/pictures/kettlebell-row.png'),
  },
  'lat-pulldown': {
    tile: require('../../../assets/exercises/tiles/lat-pulldown.png'),
    picture: require('../../../assets/exercises/pictures/lat-pulldown.png'),
  },
  'leg-extension': {
    tile: require('../../../assets/exercises/tiles/leg-extension.png'),
    picture: require('../../../assets/exercises/pictures/leg-extension.png'),
  },
  'leg-press': {
    tile: require('../../../assets/exercises/tiles/leg-press.png'),
    picture: require('../../../assets/exercises/pictures/leg-press.png'),
  },
  'leg-press-calf-raise': {
    tile: require('../../../assets/exercises/tiles/leg-press-calf-raise.png'),
    picture: require('../../../assets/exercises/pictures/leg-press-calf-raise.png'),
  },
  'lying-dumbbell-triceps-extension': {
    tile: require('../../../assets/exercises/tiles/lying-dumbbell-triceps-extension.png'),
    picture: require('../../../assets/exercises/pictures/lying-dumbbell-triceps-extension.png'),
  },
  'lying-leg-curl': {
    tile: require('../../../assets/exercises/tiles/lying-leg-curl.png'),
    picture: require('../../../assets/exercises/pictures/lying-leg-curl.png'),
  },
  'lying-leg-raise': {
    tile: require('../../../assets/exercises/tiles/lying-leg-raise.png'),
    picture: require('../../../assets/exercises/pictures/lying-leg-raise.png'),
  },
  'machine-biceps-curl': {
    tile: require('../../../assets/exercises/tiles/machine-biceps-curl.png'),
    picture: require('../../../assets/exercises/pictures/machine-biceps-curl.png'),
  },
  'machine-chest-press': {
    tile: require('../../../assets/exercises/tiles/machine-chest-press.png'),
    picture: require('../../../assets/exercises/pictures/machine-chest-press.png'),
  },
  'machine-dip': {
    tile: require('../../../assets/exercises/tiles/machine-dip.png'),
    picture: require('../../../assets/exercises/pictures/machine-dip.png'),
  },
  'machine-hack-squat': {
    tile: require('../../../assets/exercises/tiles/machine-hack-squat.png'),
    picture: require('../../../assets/exercises/pictures/machine-hack-squat.png'),
  },
  'machine-hip-abduction': {
    tile: require('../../../assets/exercises/tiles/machine-hip-abduction.png'),
    picture: require('../../../assets/exercises/pictures/machine-hip-abduction.png'),
  },
  'machine-hip-adduction': {
    tile: require('../../../assets/exercises/tiles/machine-hip-adduction.png'),
    picture: require('../../../assets/exercises/pictures/machine-hip-adduction.png'),
  },
  'machine-preacher-curl': {
    tile: require('../../../assets/exercises/tiles/machine-preacher-curl.png'),
    picture: require('../../../assets/exercises/pictures/machine-preacher-curl.png'),
  },
  'machine-shoulder-press': {
    tile: require('../../../assets/exercises/tiles/machine-shoulder-press.png'),
    picture: require('../../../assets/exercises/pictures/machine-shoulder-press.png'),
  },
  'machine-triceps-extension': {
    tile: require('../../../assets/exercises/tiles/machine-triceps-extension.png'),
    picture: require('../../../assets/exercises/pictures/machine-triceps-extension.png'),
  },
  'narrow-stance-leg-press': {
    tile: require('../../../assets/exercises/tiles/narrow-stance-leg-press.png'),
    picture: require('../../../assets/exercises/pictures/narrow-stance-leg-press.png'),
  },
  'neutral-grip-pull-up': {
    tile: require('../../../assets/exercises/tiles/neutral-grip-pull-up.png'),
    picture: require('../../../assets/exercises/pictures/neutral-grip-pull-up.png'),
  },
  'one-arm-cable-curl': {
    tile: require('../../../assets/exercises/tiles/one-arm-cable-curl.png'),
    picture: require('../../../assets/exercises/pictures/one-arm-cable-curl.png'),
  },
  'one-arm-cable-pushdown': {
    tile: require('../../../assets/exercises/tiles/one-arm-cable-pushdown.png'),
    picture: require('../../../assets/exercises/pictures/one-arm-cable-pushdown.png'),
  },
  'one-arm-dumbbell-bench-press': {
    tile: require('../../../assets/exercises/tiles/one-arm-dumbbell-bench-press.png'),
    picture: require('../../../assets/exercises/pictures/one-arm-dumbbell-bench-press.png'),
  },
  'one-arm-dumbbell-row': {
    tile: require('../../../assets/exercises/tiles/one-arm-dumbbell-row.png'),
    picture: require('../../../assets/exercises/pictures/one-arm-dumbbell-row.png'),
  },
  'one-arm-dumbbell-shoulder-press': {
    tile: require('../../../assets/exercises/tiles/one-arm-dumbbell-shoulder-press.png'),
    picture: require('../../../assets/exercises/pictures/one-arm-dumbbell-shoulder-press.png'),
  },
  'one-arm-kettlebell-press': {
    tile: require('../../../assets/exercises/tiles/one-arm-kettlebell-press.png'),
    picture: require('../../../assets/exercises/pictures/one-arm-kettlebell-press.png'),
  },
  'one-arm-kettlebell-swing': {
    tile: require('../../../assets/exercises/tiles/one-arm-kettlebell-swing.png'),
    picture: require('../../../assets/exercises/pictures/one-arm-kettlebell-swing.png'),
  },
  'one-arm-overhead-triceps-extension': {
    tile: require('../../../assets/exercises/tiles/one-arm-overhead-triceps-extension.png'),
    picture: require('../../../assets/exercises/pictures/one-arm-overhead-triceps-extension.png'),
  },
  'overhead-barbell-triceps-extension': {
    tile: require('../../../assets/exercises/tiles/overhead-barbell-triceps-extension.png'),
    picture: require('../../../assets/exercises/pictures/overhead-barbell-triceps-extension.png'),
  },
  'overhead-cable-curl': {
    tile: require('../../../assets/exercises/tiles/overhead-cable-curl.png'),
    picture: require('../../../assets/exercises/pictures/overhead-cable-curl.png'),
  },
  'overhead-cable-triceps-extension': {
    tile: require('../../../assets/exercises/tiles/overhead-cable-triceps-extension.png'),
    picture: require('../../../assets/exercises/pictures/overhead-cable-triceps-extension.png'),
  },
  'overhead-dumbbell-triceps-extension': {
    tile: require('../../../assets/exercises/tiles/overhead-dumbbell-triceps-extension.png'),
    picture: require('../../../assets/exercises/pictures/overhead-dumbbell-triceps-extension.png'),
  },
  'overhead-press': {
    tile: require('../../../assets/exercises/tiles/overhead-press.png'),
    picture: require('../../../assets/exercises/pictures/overhead-press.png'),
  },
  'overhead-squat': {
    tile: require('../../../assets/exercises/tiles/overhead-squat.png'),
    picture: require('../../../assets/exercises/pictures/overhead-squat.png'),
  },
  'pec-deck': {
    tile: require('../../../assets/exercises/tiles/pec-deck.png'),
    picture: require('../../../assets/exercises/pictures/pec-deck.png'),
  },
  'plank': {
    tile: require('../../../assets/exercises/tiles/plank.png'),
    picture: require('../../../assets/exercises/pictures/plank.png'),
  },
  'pull-up': {
    tile: require('../../../assets/exercises/tiles/pull-up.png'),
    picture: require('../../../assets/exercises/pictures/pull-up.png'),
  },
  'push-up': {
    tile: require('../../../assets/exercises/tiles/push-up.png'),
    picture: require('../../../assets/exercises/pictures/push-up.png'),
  },
  'renegade-row': {
    tile: require('../../../assets/exercises/tiles/renegade-row.png'),
    picture: require('../../../assets/exercises/pictures/renegade-row.png'),
  },
  'reverse-barbell-curl': {
    tile: require('../../../assets/exercises/tiles/reverse-barbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/reverse-barbell-curl.png'),
  },
  'reverse-crunch': {
    tile: require('../../../assets/exercises/tiles/reverse-crunch.png'),
    picture: require('../../../assets/exercises/pictures/reverse-crunch.png'),
  },
  'reverse-dumbbell-curl': {
    tile: require('../../../assets/exercises/tiles/reverse-dumbbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/reverse-dumbbell-curl.png'),
  },
  'reverse-grip-barbell-row': {
    tile: require('../../../assets/exercises/tiles/reverse-grip-barbell-row.png'),
    picture: require('../../../assets/exercises/pictures/reverse-grip-barbell-row.png'),
  },
  'reverse-grip-lat-pulldown': {
    tile: require('../../../assets/exercises/tiles/reverse-grip-lat-pulldown.png'),
    picture: require('../../../assets/exercises/pictures/reverse-grip-lat-pulldown.png'),
  },
  'reverse-grip-pushdown': {
    tile: require('../../../assets/exercises/tiles/reverse-grip-pushdown.png'),
    picture: require('../../../assets/exercises/pictures/reverse-grip-pushdown.png'),
  },
  'romanian-deadlift': {
    tile: require('../../../assets/exercises/tiles/romanian-deadlift.png'),
    picture: require('../../../assets/exercises/pictures/romanian-deadlift.png'),
  },
  'rope-hammer-curl': {
    tile: require('../../../assets/exercises/tiles/rope-hammer-curl.png'),
    picture: require('../../../assets/exercises/pictures/rope-hammer-curl.png'),
  },
  'rope-pushdown': {
    tile: require('../../../assets/exercises/tiles/rope-pushdown.png'),
    picture: require('../../../assets/exercises/pictures/rope-pushdown.png'),
  },
  'russian-twist': {
    tile: require('../../../assets/exercises/tiles/russian-twist.png'),
    picture: require('../../../assets/exercises/pictures/russian-twist.png'),
  },
  'seated-barbell-shoulder-press': {
    tile: require('../../../assets/exercises/tiles/seated-barbell-shoulder-press.png'),
    picture: require('../../../assets/exercises/pictures/seated-barbell-shoulder-press.png'),
  },
  'seated-cable-reverse-fly': {
    tile: require('../../../assets/exercises/tiles/seated-cable-reverse-fly.png'),
    picture: require('../../../assets/exercises/pictures/seated-cable-reverse-fly.png'),
  },
  'seated-cable-row': {
    tile: require('../../../assets/exercises/tiles/seated-cable-row.png'),
    picture: require('../../../assets/exercises/pictures/seated-cable-row.png'),
  },
  'seated-calf-raise': {
    tile: require('../../../assets/exercises/tiles/seated-calf-raise.png'),
    picture: require('../../../assets/exercises/pictures/seated-calf-raise.png'),
  },
  'seated-dumbbell-curl': {
    tile: require('../../../assets/exercises/tiles/seated-dumbbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/seated-dumbbell-curl.png'),
  },
  'seated-leg-curl': {
    tile: require('../../../assets/exercises/tiles/seated-leg-curl.png'),
    picture: require('../../../assets/exercises/pictures/seated-leg-curl.png'),
  },
  'side-lying-external-rotation': {
    tile: require('../../../assets/exercises/tiles/side-lying-external-rotation.png'),
    picture: require('../../../assets/exercises/pictures/side-lying-external-rotation.png'),
  },
  'side-lying-leg-raise': {
    tile: require('../../../assets/exercises/tiles/side-lying-leg-raise.png'),
    picture: require('../../../assets/exercises/pictures/side-lying-leg-raise.png'),
  },
  'side-plank': {
    tile: require('../../../assets/exercises/tiles/side-plank.png'),
    picture: require('../../../assets/exercises/pictures/side-plank.png'),
  },
  'single-leg-romanian-deadlift': {
    tile: require('../../../assets/exercises/tiles/single-leg-romanian-deadlift.png'),
    picture: require('../../../assets/exercises/pictures/single-leg-romanian-deadlift.png'),
  },
  'sissy-squat': {
    tile: require('../../../assets/exercises/tiles/sissy-squat.png'),
    picture: require('../../../assets/exercises/pictures/sissy-squat.png'),
  },
  'sit-up': {
    tile: require('../../../assets/exercises/tiles/sit-up.png'),
    picture: require('../../../assets/exercises/pictures/sit-up.png'),
  },
  'skull-crusher': {
    tile: require('../../../assets/exercises/tiles/skull-crusher.png'),
    picture: require('../../../assets/exercises/pictures/skull-crusher.png'),
  },
  'smith-machine-bench-press': {
    tile: require('../../../assets/exercises/tiles/smith-machine-bench-press.png'),
    picture: require('../../../assets/exercises/pictures/smith-machine-bench-press.png'),
  },
  'smith-machine-calf-raise': {
    tile: require('../../../assets/exercises/tiles/smith-machine-calf-raise.png'),
    picture: require('../../../assets/exercises/pictures/smith-machine-calf-raise.png'),
  },
  'smith-machine-close-grip-press': {
    tile: require('../../../assets/exercises/tiles/smith-machine-close-grip-press.png'),
    picture: require('../../../assets/exercises/pictures/smith-machine-close-grip-press.png'),
  },
  'smith-machine-deadlift': {
    tile: require('../../../assets/exercises/tiles/smith-machine-deadlift.png'),
    picture: require('../../../assets/exercises/pictures/smith-machine-deadlift.png'),
  },
  'smith-machine-row': {
    tile: require('../../../assets/exercises/tiles/smith-machine-row.png'),
    picture: require('../../../assets/exercises/pictures/smith-machine-row.png'),
  },
  'smith-machine-shrug': {
    tile: require('../../../assets/exercises/tiles/smith-machine-shrug.png'),
    picture: require('../../../assets/exercises/pictures/smith-machine-shrug.png'),
  },
  'smith-machine-squat': {
    tile: require('../../../assets/exercises/tiles/smith-machine-squat.png'),
    picture: require('../../../assets/exercises/pictures/smith-machine-squat.png'),
  },
  'spider-curl': {
    tile: require('../../../assets/exercises/tiles/spider-curl.png'),
    picture: require('../../../assets/exercises/pictures/spider-curl.png'),
  },
  'stability-ball-back-extension': {
    tile: require('../../../assets/exercises/tiles/stability-ball-back-extension.png'),
    picture: require('../../../assets/exercises/pictures/stability-ball-back-extension.png'),
  },
  'stability-ball-crunch': {
    tile: require('../../../assets/exercises/tiles/stability-ball-crunch.png'),
    picture: require('../../../assets/exercises/pictures/stability-ball-crunch.png'),
  },
  'stability-ball-knee-tuck': {
    tile: require('../../../assets/exercises/tiles/stability-ball-knee-tuck.png'),
    picture: require('../../../assets/exercises/pictures/stability-ball-knee-tuck.png'),
  },
  'stability-ball-push-up': {
    tile: require('../../../assets/exercises/tiles/stability-ball-push-up.png'),
    picture: require('../../../assets/exercises/pictures/stability-ball-push-up.png'),
  },
  'standing-calf-raise': {
    tile: require('../../../assets/exercises/tiles/standing-calf-raise.png'),
    picture: require('../../../assets/exercises/pictures/standing-calf-raise.png'),
  },
  'standing-leg-curl': {
    tile: require('../../../assets/exercises/tiles/standing-leg-curl.png'),
    picture: require('../../../assets/exercises/pictures/standing-leg-curl.png'),
  },
  'straight-arm-pulldown': {
    tile: require('../../../assets/exercises/tiles/straight-arm-pulldown.png'),
    picture: require('../../../assets/exercises/pictures/straight-arm-pulldown.png'),
  },
  'superman': {
    tile: require('../../../assets/exercises/tiles/superman.png'),
    picture: require('../../../assets/exercises/pictures/superman.png'),
  },
  't-bar-row': {
    tile: require('../../../assets/exercises/tiles/t-bar-row.png'),
    picture: require('../../../assets/exercises/pictures/t-bar-row.png'),
  },
  'tate-press': {
    tile: require('../../../assets/exercises/tiles/tate-press.png'),
    picture: require('../../../assets/exercises/pictures/tate-press.png'),
  },
  'toe-touch': {
    tile: require('../../../assets/exercises/tiles/toe-touch.png'),
    picture: require('../../../assets/exercises/pictures/toe-touch.png'),
  },
  'toes-to-bar': {
    tile: require('../../../assets/exercises/tiles/toes-to-bar.png'),
    picture: require('../../../assets/exercises/pictures/toes-to-bar.png'),
  },
  'triceps-dip': {
    tile: require('../../../assets/exercises/tiles/triceps-dip.png'),
    picture: require('../../../assets/exercises/pictures/triceps-dip.png'),
  },
  'triceps-kickback': {
    tile: require('../../../assets/exercises/tiles/triceps-kickback.png'),
    picture: require('../../../assets/exercises/pictures/triceps-kickback.png'),
  },
  'triceps-pushdown': {
    tile: require('../../../assets/exercises/tiles/triceps-pushdown.png'),
    picture: require('../../../assets/exercises/pictures/triceps-pushdown.png'),
  },
  'v-bar-pushdown': {
    tile: require('../../../assets/exercises/tiles/v-bar-pushdown.png'),
    picture: require('../../../assets/exercises/pictures/v-bar-pushdown.png'),
  },
  'v-up': {
    tile: require('../../../assets/exercises/tiles/v-up.png'),
    picture: require('../../../assets/exercises/pictures/v-up.png'),
  },
  'walking-lunge': {
    tile: require('../../../assets/exercises/tiles/walking-lunge.png'),
    picture: require('../../../assets/exercises/pictures/walking-lunge.png'),
  },
  'wide-grip-barbell-curl': {
    tile: require('../../../assets/exercises/tiles/wide-grip-barbell-curl.png'),
    picture: require('../../../assets/exercises/pictures/wide-grip-barbell-curl.png'),
  },
  'wide-grip-bench-press': {
    tile: require('../../../assets/exercises/tiles/wide-grip-bench-press.png'),
    picture: require('../../../assets/exercises/pictures/wide-grip-bench-press.png'),
  },
  'wide-grip-pull-up': {
    tile: require('../../../assets/exercises/tiles/wide-grip-pull-up.png'),
    picture: require('../../../assets/exercises/pictures/wide-grip-pull-up.png'),
  },
  'wide-stance-squat': {
    tile: require('../../../assets/exercises/tiles/wide-stance-squat.png'),
    picture: require('../../../assets/exercises/pictures/wide-stance-squat.png'),
  },
  'wrist-roller': {
    tile: require('../../../assets/exercises/tiles/wrist-roller.png'),
    picture: require('../../../assets/exercises/pictures/wrist-roller.png'),
  },
  'zercher-squat': {
    tile: require('../../../assets/exercises/tiles/zercher-squat.png'),
    picture: require('../../../assets/exercises/pictures/zercher-squat.png'),
  },
  'zottman-curl': {
    tile: require('../../../assets/exercises/tiles/zottman-curl.png'),
    picture: require('../../../assets/exercises/pictures/zottman-curl.png'),
  },
};
