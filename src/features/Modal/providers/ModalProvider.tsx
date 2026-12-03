import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type PropsWithChildren,
} from 'react'

import {modalRef} from '..'
import {ModalComponent} from '../components'
import {ModalContext} from '../contexts'
import {useModal} from '../hooks'
import type {ModalProps} from '../models'
import {createHideModalUpdater} from '../utils/hideModalUpdater'
import {
  animatesSheet,
  closingSheets,
  enteredSheets,
  presentedSheets,
  rememberSheetProgress,
  replacedSheets,
} from '../utils/sheetMotionState'

/** The fields `updateModal` applies when they are present on the passed object, even as undefined. */
const UPDATABLE_CLOSE_FIELDS = [
  'slideToClose',
  'disableOutsideClick',
  'onClose',
  'sheetAnimation',
] as const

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
          replacedSheets.add(closing)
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

  // Mutates the modal in place, so its identity (and the sheet motion state keyed on it) survives.
  const updateModal = useCallback((modalToRender: ModalProps, id?: number) => {
    setModals((prevState) => {
      const modalToUpdate = prevState.find(
        (modal) => modal.id === id || modal.id === modalToRender?.id
      )

      if (modalToRender && modalToUpdate) {
        modalToUpdate.header = modalToRender.header ?? modalToUpdate.header
        modalToUpdate.children = modalToRender.children ?? modalToUpdate.children
        modalToUpdate.height = modalToRender.height ?? modalToUpdate.height
        // Presence, not value, decides: passing undefined clears the field.
        UPDATABLE_CLOSE_FIELDS.forEach((key) => {
          if (key in modalToRender) Object.assign(modalToUpdate, {[key]: modalToRender[key]})
        })
      }

      return [...prevState]
    })
  }, [])

  // Functional updates: a hide in the same tick as a show (or another hide) applies on top of it
  // instead of overwriting it with the stack of the last render.
  const hideModal = useCallback((id?: number) => {
    // Removing a modal re-parents the ones above it, closing sheets included.
    rememberSheetProgress(renderedModals.current)
    setModals(createHideModalUpdater(id))
  }, [])

  const completeHide = useCallback((modal: ModalProps) => {
    rememberSheetProgress(renderedModals.current)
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
      rememberSheetProgress(renderedModals.current)
      setModals((prevState) => prevState.filter(predicate))
    },
    []
  )

  // onDismissed runs here, after the commit that removed the modal, never inside a state updater.
  const previousModals = useRef(modals)
  useEffect(() => {
    const removed = previousModals.current.filter(
      (modal) => !modals.includes(modal) && !replacedSheets.has(modal)
    )
    previousModals.current = modals
    removed.forEach((modal) => modal.onDismissed?.())
  }, [modals])

  // When the last modal leaves, the root renders without props and the native modal would fall back
  // to its fade, blocking touches while it runs. A sheet has already animated itself out.
  const rootAnimatedSheet = useRef(false)
  if (modals.length) rootAnimatedSheet.current = animatesSheet(modals[0])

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

      {modals && (
        <ModalComponent
          {...(!modals.length && rootAnimatedSheet.current ? {animationType: 'none'} : modals[0])}
          modals={modals}
        />
      )}
    </ModalContext.Provider>
  )
}

const InitializeModalRef = () => {
  const modalHook = useModal()
  modalRef.current = modalHook

  return null
}
