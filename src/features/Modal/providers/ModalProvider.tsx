import React, {useCallback, useMemo, useRef, useState, type FC, type PropsWithChildren} from 'react'

import {modalRef} from '..'
import {ModalComponent} from '../components'
import {ModalContext} from '../contexts'
import {useModal} from '../hooks'
import type {ModalProps} from '../models'

export const ModalProvider: FC<PropsWithChildren> = ({children}) => {
  const [modals, setModals] = useState<ModalProps[]>([])

  // The stack as of the last render, and the highest id handed out against it since. Ids are
  // issued when show is called, not inside the state update, so a caller can know its id
  // synchronously and modals shown in the same tick still get distinct, rising ids: a modal is
  // nested only under modals with smaller ids.
  const renderedModals = useRef(modals)
  renderedModals.current = modals
  const lastIssued = useRef<{id: number; stack: ModalProps[]} | null>(null)

  const noteIssuedId = useCallback((id: number) => {
    const stack = renderedModals.current
    const floor = lastIssued.current?.stack === stack ? lastIssued.current.id : 0
    lastIssued.current = {id: Math.max(floor, id), stack}
  }, [])

  const reserveModalId = useCallback(() => {
    const stack = renderedModals.current
    const floor = lastIssued.current?.stack === stack ? lastIssued.current.id : 0
    const id = Math.max(floor, ...stack.map((modal) => modal.id ?? 0)) + 1
    lastIssued.current = {id, stack}

    return id
  }, [])

  const showModal = useCallback(
    (modalToRender: ModalProps) => {
      const id = modalToRender?.id ?? reserveModalId()
      if (modalToRender?.id !== undefined) noteIssuedId(id)

      setModals((prevState) => {
        const shouldUpdate = prevState.some((modal) => modal.id === id)
        if (shouldUpdate) {
          let modalToUpdate = prevState.find((modal) => modal.id === id)

          modalToUpdate!.header = modalToRender!.header
          modalToUpdate!.children = modalToRender!.children
          modalToUpdate = modalToRender

          return [...prevState]
        } else {
          return [...prevState, {...modalToRender, id}]
        }
      })
    },
    [reserveModalId, noteIssuedId]
  )

  const updateModal = useCallback(
    (modalToRender: ModalProps, id?: number) => {
      setModals((prevState) => {
        const modalToUpdate = prevState.find(
          (modal) => modal.id === id || modal.id === modalToRender?.id
        )

        if (modalToRender && modalToUpdate && modalToUpdate.children !== modalToRender.children) {
          modalToUpdate.header = modalToRender?.header ?? modalToUpdate?.header
          modalToUpdate.children = modalToRender?.children ?? modalToUpdate?.children
          modalToUpdate.height = modalToRender.height ?? modalToUpdate?.height
        }

        return [...prevState]
      })
    },
    [modals]
  )

  // Functional updates: a hide in the same tick as a show (or another hide) applies on top of it
  // instead of overwriting it with the stack of the last render.
  const hideModal = useCallback((id?: number) => {
    setModals((prevState) =>
      id ? prevState.filter((modal) => modal.id !== id) : prevState.slice(0, prevState.length - 1)
    )
  }, [])

  const hasModalById = useCallback(
    (id: number) => modals.some((modal) => modal.id === id),
    [modals]
  )

  const hideAllModal = useCallback(
    (predicate: (value: ModalProps, index: number, array: ModalProps[]) => unknown) => {
      setModals((prevState) => prevState.filter(predicate))
    },
    []
  )

  const contextValues = useMemo(() => {
    return {
      modals,
      showModal,
      updateModal,
      hideModal,
      hasModalById,
      hideAllModal,
      reserveModalId,
    }
  }, [modals, showModal, updateModal, hideModal, hasModalById, hideAllModal, reserveModalId])

  return (
    <ModalContext.Provider value={contextValues}>
      <InitializeModalRef />
      {children}

      {modals && <ModalComponent {...modals[0]} modals={modals} />}
    </ModalContext.Provider>
  )
}

const InitializeModalRef = () => {
  const modalHook = useModal()
  modalRef.current = modalHook

  return null
}
