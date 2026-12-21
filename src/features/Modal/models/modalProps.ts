import type {PropsWithChildren, ReactNode} from 'react'

import type {ModalProps as RNModalProps} from 'react-native'

import type {ModalHandleVariant, Variant} from '../../../models'
import type {HeaderProps} from '../../Header'

/** How a non-fullScreen sheet enters and leaves. `'slide-fade'`: the card slides, the scrim fades. */
export type SheetAnimation = 'slide-fade'

export interface ModalProps
  extends PropsWithChildren, Omit<RNModalProps, 'transparent' | 'animated' | 'id'> {
  id?: number
  /**
   * `Modal.showModal` draws a modal that has no `visible` (absent or undefined) as visible. Pass
   * `visible: false` to put it in the stack without drawing it.
   */
  visible?: boolean
  fullScreen?: boolean

  header?: ReactNode | HeaderProps
  closeButton?: boolean
  onClose?: () => void
  /**
   * Called once, after the modal has left the stack, whatever closed it (`hideModal`, outside tap,
   * back, swipe, `hideAllModal`). With `sheetAnimation` it runs when the exit animation has ended.
   * A sheet replaced by a re-show of its id while it was closing is not dismissed.
   */
  onDismissed?: () => void
  disableOutsideClick?: boolean

  /**
   * A number must be between 0 and 100. `'auto'` sizes a non-fullScreen sheet to its content, at
   * most 90% of the device height; the content scrolls when it reaches that.
   */
  height?: number | 'auto'
  /**
   * @internal The numeric `height` was worked out from the content, as a percentage of an ordinary
   * phone's height. On a foldable iPhone, where a height is a percentage of the area the sheet is
   * in, such a sheet keeps its height in points instead.
   */
  heightFromContent?: boolean
  backgroundColor?: string
  panResponderBackgroundColor?: Variant
  headerBackgroundColor?: Variant
  slideToClose?: boolean

  /** Top corner radius of a non-fullScreen sheet. Defaults to rott.config `modal.sheetRadius`, else 24. */
  sheetRadius?: number
  /**
   * Shows the handle. Defaults to `slideToClose`. With a `header` the handle sits inside it; without one
   * it is drawn at the top of the sheet only when `showHandle` is explicitly `true` (a header-less
   * `slideToClose` alone draws no handle).
   */
  showHandle?: boolean
  /** The handle's look. Defaults to rott.config `modal.handleVariant`, else 'strip'. */
  handleVariant?: ModalHandleVariant

  alignItemsCenter?: boolean
  justifyContentCenter?: boolean

  /**
   * With transparent enabled the item can be swiped left and right freely.
   *
   * Added for InformationModal, which needed exactly this.
   * Without it, tapping the backdrop does not close the modal even when backgroundColor='transparent'.
   * */
  transparent?: boolean
  modals?: ModalProps[]

  modalContainerMarginBottom?: number
  children?: any

  /** Keeps the modal attached to the soft keyboard as it opens.
   * Ignored when a numeric height is 50 or more. With `height: 'auto'` it always applies, and while
   * the keyboard is open the sheet's maximum height shrinks so it stays below the top safe area.
   */
  sticksToKeyboard?: boolean

  /**
   * Animates the sheet itself: the card slides up while the scrim fades in, and the reverse on every
   * close (outside tap, back, close icon, `Modal.hideModal`). With reduce motion on it only fades.
   * While the exit runs the modal stays in `modals`, but `hasModalById` is false. `onClose` runs
   * when the close starts.
   *
   * Ignored when fullScreen. When set, `animationType` is ignored (the native Modal opens without
   * animation).
   */
  sheetAnimation?: SheetAnimation
}
