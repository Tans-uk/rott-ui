import type {ModalProps} from './modalProps'

export interface ModalContextModel {
  modals: ModalProps[]
  showModal: (modalToRender: ModalProps) => void
  updateModal: (modalToRender: ModalProps, id?: number) => void
  hideModal: (id?: number) => void
  hasModalById: (id: number) => boolean
  hideAllModal: (
    predicate: (value: ModalProps, index: number, array: ModalProps[]) => unknown
  ) => void
  /**
   * Issues an id above every modal in the stack and every id issued or shown since the last
   * render, for a caller that must know its modal's id before showing it.
   */
  reserveModalId: () => number
}
