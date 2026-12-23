import {warnUnnamed} from './warnUnnamed'

/** Only the app knows what its icon does, so it is told when a pressable one has no name. */
export const warnUnnamedIcon = (
  component: string,
  side: 'leftIcon' | 'rightIcon',
  icon?: {onPress?: unknown; accessibilityLabel?: string}
): void => {
  if (!icon?.onPress || icon.accessibilityLabel != null) return

  warnUnnamed(
    component,
    `${side} has onPress but no accessibilityLabel, so a screen reader cannot name it; pass ${side}.accessibilityLabel.`
  )
}
