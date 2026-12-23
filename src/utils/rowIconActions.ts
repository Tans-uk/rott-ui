import type {
  AccessibilityActionEvent,
  AccessibilityActionInfo,
  AccessibilityProps,
  GestureResponderEvent,
} from 'react-native'

interface RowIcon {
  onPress?: (event: GestureResponderEvent) => void
  accessibilityLabel?: string
}

interface RowIconActionsProps extends Pick<
  AccessibilityProps,
  'accessibilityActions' | 'onAccessibilityAction'
> {
  leftIcon?: RowIcon
  rightIcon?: RowIcon
  disabled?: boolean
}

/**
 * A row with a press of its own is one element for screen readers, so the pressable icons in it
 * cannot be reached. This offers each one that has a name as an accessibility action of the row,
 * beside the row's own actions. The row's press is not in the list: it stays the default.
 */
export const rowIconActions = ({
  leftIcon,
  rightIcon,
  disabled,
  accessibilityActions,
  onAccessibilityAction,
}: RowIconActionsProps): Pick<
  AccessibilityProps,
  'accessibilityActions' | 'onAccessibilityAction'
> => {
  const icons: Record<string, RowIcon | undefined> = disabled ? {} : {leftIcon, rightIcon}
  const actions = Object.entries(icons).flatMap(([name, icon]): AccessibilityActionInfo[] =>
    icon?.onPress && icon.accessibilityLabel ? [{name, label: icon.accessibilityLabel}] : []
  )
  if (actions.length === 0) return {accessibilityActions, onAccessibilityAction}

  return {
    accessibilityActions: [...(accessibilityActions ?? []), ...actions],
    onAccessibilityAction: (event: AccessibilityActionEvent) => {
      const {actionName} = event.nativeEvent
      if (!actions.some(({name}) => name === actionName)) return onAccessibilityAction?.(event)

      // Not a touch, so it has no position, but a handler can still stop it like one.
      icons[actionName]?.onPress?.(event as unknown as GestureResponderEvent)
    },
  }
}
