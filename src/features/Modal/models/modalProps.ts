import type {PropsWithChildren, ReactNode} from 'react'

import type {ModalProps as RNModalProps} from 'react-native'

import type {ModalHandleVariant, Variant} from '../../../models'
import type {HeaderProps} from '../../Header'

/** How a non-fullScreen sheet enters and leaves. `'slide-fade'`: the card slides, the scrim fades. */
export type SheetAnimation = 'slide-fade'

export interface ModalProps
  extends PropsWithChildren, Omit<RNModalProps, 'transparent' | 'animated' | 'id'> {
  id?: number
  fullScreen?: boolean

  header?: ReactNode | HeaderProps
  closeButton?: boolean
  onClose?: () => void
  disableOutsideClick?: boolean

  /**
   * Must be between 0 and 100.
   */
  height?: number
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
   * Ignored when the modal is taller than a set height.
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
