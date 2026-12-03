import {createRef} from 'react'

import {useModal} from './hooks'
import type {ModalProps} from './models'

export * from './components'
export * from './style'
export * from './models'
export * from './hooks'
export * from './providers'
export * from './contexts'
export * from './utils'
export * from './constants'

type ModalService = ReturnType<typeof useModal>

export const modalRef = createRef<ModalService>()

export const Modal: ModalService = {
  modals: modalRef.current?.modals ?? [],
  showModal: (modalOptions?: ModalProps) => modalRef.current?.showModal(modalOptions),
  updateModal: (modalToRender: ModalProps, id?: number) =>
    modalRef.current?.updateModal(modalToRender, id),
  hideModal: (id?: number) => modalRef.current?.hideModal(id),
  hasModalById: (id: number) => modalRef.current?.hasModalById(id) ?? false,
  hideAllModal: (predicate: (value: ModalProps, index: number, array: ModalProps[]) => unknown) =>
    modalRef.current?.hideAllModal(predicate),
}
