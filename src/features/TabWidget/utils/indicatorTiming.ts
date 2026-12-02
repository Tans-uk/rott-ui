import {withTiming} from 'react-native-reanimated'

export const DEFAULT_ANIMATION_DURATION = 200

/** Resolves the indicator animation duration; invalid values and reduced motion mean no animation. */
export function resolveIndicatorDuration(
  duration: number | undefined,
  reduceMotion: boolean
): number {
  if (reduceMotion) {
    return 0
  }
  if (duration === undefined) {
    return DEFAULT_ANIMATION_DURATION
  }

  return Number.isFinite(duration) && duration > 0 ? duration : 0
}

/** Value to assign to a shared value: the target itself at zero duration, otherwise a timing animation. */
export function animateTo(target: number, duration: number): number {
  return duration === 0 ? target : withTiming(target, {duration})
}
