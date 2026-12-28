import type {
  AccessibilityActionEvent,
  AccessibilityProps,
  GestureResponderEvent,
} from 'react-native'

interface RowIcon {
  onPress?: (event: GestureResponderEvent) => void
  accessibilityLabel?: string
  disabled?: boolean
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
 * cannot be reached. This offers each one that has a name and is not disabled as an accessibility
 * action of the row, beside the row's own actions. The row's press is not in the list: it stays the
 * default.
 *
 * An action's `name` is the icon's label, not an id: on iOS, React Native's new architecture
 * gives VoiceOver the name and ignores the `label`. The name is also all that comes back, so a
 * name is offered once: the app's own action first, then the left icon, then the right one.
 */
export const rowIconActions = ({
  leftIcon,
  rightIcon,
  disabled,
  accessibilityActions = [],
  onAccessibilityAction,
}: RowIconActionsProps): Pick<
  AccessibilityProps,
  'accessibilityActions' | 'onAccessibilityAction'
> => {
  const taken = new Set(accessibilityActions.map(({name}) => name))
  const presses = new Map<string, NonNullable<RowIcon['onPress']>>()

  for (const icon of disabled ? [] : [leftIcon, rightIcon]) {
    const name = icon?.accessibilityLabel
    if (icon?.onPress && !icon.disabled && name && !taken.has(name) && !presses.has(name)) {
      presses.set(name, icon.onPress)
    }
  }

  const actions = [
    ...accessibilityActions,
    ...[...presses.keys()].map((name) => ({name, label: name})),
  ]

  return {
    accessibilityActions: actions.length > 0 ? actions : undefined,
    onAccessibilityAction:
      presses.size === 0
        ? onAccessibilityAction
        : (event: AccessibilityActionEvent) => {
            const press = presses.get(event.nativeEvent.actionName)
            // Not a touch, so it has no position, but a handler can still stop it like one.
            if (press) press(event as unknown as GestureResponderEvent)
            else onAccessibilityAction?.(event)
          },
  }
}
