import type {ReactNode} from 'react'

export interface TwoPaneProps {
  /** The main part, a list for example. Always there; on the leading side, or above. */
  first: ReactNode
  /**
   * The part that belongs to it, the detail of the chosen row for example. Leave it out when there
   * is nothing to show: `first` then takes the whole area on every device. It is mounted from the
   * start, also while it is hidden.
   */
  second?: ReactNode
  /**
   * Where there is room for one pane only: shows `second` instead of `first`. Ignored while both
   * are visible.
   */
  showSecond?: boolean
  /**
   * Set `showSecond` back to false here. With it, Back is offered while `second` shows alone: by the
   * `Header` of the `Container` around, whose own `back` calls this instead, in the side bar, or in a
   * row above the pane.
   *
   * Android's back button calls it whenever `second` shows alone, also when another screen has been
   * pushed on top. With a navigator, pass it only while the screen is focused:
   * `onBack={isFocused ? close : undefined}`.
   */
  onBack?: () => void
  /** Of the component, default `two-pane`. The panes are always `two-pane-first` and `two-pane-second`. */
  testID?: string
}
