import React, {useCallback, useMemo, useRef, useState, type FC, type PropsWithChildren} from 'react'

import {modalRef} from '..'
import {ModalComponent} from '../components'
import {ModalContext} from '../contexts'
import {useModal} from '../hooks'
import type {ModalProps} from '../models'
import {
  animatesSheet,
  closingSheets,
  enteredSheets,
  presentedSheets,
} from '../utils/sheetMotionState'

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
        // A sheet that is running its exit is logically gone: showing its id again replaces it,
        // as an immediate hide followed by a show would. It is already on screen, so the new
        // one must not enter again; its motion turns the exit back from where it got to.
        const closing = prevState.find((modal) => modal.id === id && closingSheets.has(modal))
        if (closing) {
          const replacement = {...modalToRender, id}
          enteredSheets.add(replacement)
          presentedSheets.add(replacement)

          return [...prevState.filter((modal) => modal !== closing), replacement]
        }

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
    // The sheet this call marked as closing, so a repeated run of the updater (StrictMode)
    // reaches the same result instead of treating it as closed by someone else.
    let marked: ModalProps | undefined

    setModals((prevState) => {
      const isClosing = (modal: ModalProps) => modal !== marked && closingSheets.has(modal)
      const live = prevState.filter((modal) => !isClosing(modal))
      const target = id ? live.find((modal) => modal.id === id) : live.at(-1)

      // A sheet on screen stays in the stack while it animates out; it removes itself at the end.
      // One that never mounted has nothing to animate.
      if (target && animatesSheet(target) && presentedSheets.has(target)) {
        closingSheets.add(target)
        marked = target

        return [...prevState]
      }

      if (live.length === prevState.length) {
        return id
          ? prevState.filter((modal) => modal.id !== id)
          : prevState.slice(0, prevState.length - 1)
      }

      // A closing sheet is not a target: hiding it again does nothing, and a hide without an id
      // closes the last modal that is still open.
      return target ? prevState.filter((modal) => modal !== target) : prevState
    })
  }, [])

  const completeHide = useCallback((modal: ModalProps) => {
    setModals((prevState) =>
      closingSheets.has(modal) && prevState.includes(modal)
        ? prevState.filter((item) => item !== modal)
        : prevState
    )
  }, [])

  const hasModalById = useCallback(
    (id: number) => modals.some((modal) => modal.id === id && !closingSheets.has(modal)),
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
      completeHide,
    }
  }, [
    modals,
    showModal,
    updateModal,
    hideModal,
    hasModalById,
    hideAllModal,
    reserveModalId,
    completeHide,
  ])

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
