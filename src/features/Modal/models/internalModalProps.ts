import type {ModalProps} from './modalProps'

/** What the library's own sheets may pass as well. Not exported from the package. */
export interface InternalModalProps extends ModalProps {
  /**
   * The numeric `height` was worked out from the content, as a percentage of an ordinary phone's
   * height. On a foldable iPhone, where a height is a percentage of the area the sheet is in, such
   * a sheet keeps its height in points instead.
   */
  heightFromContent?: boolean
}
