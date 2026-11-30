import React, {useEffect, useMemo, useRef, type FC, type PropsWithChildren} from 'react'

import {alertDialogRef} from '..'
import {ModalIdEnum} from '../../../models'
import {Modal, useModal} from '../../Modal'
import {AlertDialogComponent} from '../components'
import {AlertDialogContext} from '../contexts'
import {useAlertDialog} from '../hooks'
import type {AlertDialogContextModel, AlertDialogModel, AlertDialogResult} from '../models'

const noop = () => {}

/** A dialog whose Promise has not resolved yet. */
interface PendingDialog {
  resolve: (value: AlertDialogResult) => void
  /** What the Promise resolves to when the dialog closes without a button press. */
  closedValue: AlertDialogResult
  /** The dialog has been in the modal stack at least once. */
  seen: boolean
}

export const AlertDialogProvider: FC<PropsWithChildren> = ({children}) => {
  const {showModal, modals} = useModal({}, [])

  // Last id issued for a dialog without one, with the modal stack it was issued against.
  // While the stack is still the same array (no render yet), a second show() in the same tick
  // must go above it; once the stack has changed, the stack itself is the truth.
  const lastIssued = useRef<{id: number; stack: typeof modals} | null>(null)

  // Modal nests a modal only under one with a smaller id, so a generated id must exceed every id
  // in the stack (and Modal's own `length + 1` auto ids then land above it for later modals).
  const generateId = () => {
    const issued = lastIssued.current?.stack === modals ? lastIssued.current.id : 0
    const id = Math.max(0, issued, ...(modals ?? []).map((modal) => modal.id ?? 0)) + 1
    lastIssued.current = {id, stack: modals}

    return id
  }

  // The result is tied to the dialog's presence in the modal stack, not to the dialog component's
  // lifetime: Modal re-parents the modals above one that is removed, which unmounts and remounts
  // them while they stay on screen.
  const pending = useRef(new Map<number, PendingDialog>())

  useEffect(() => {
    const present = new Set((modals ?? []).map((modal) => modal.id))
    pending.current.forEach((entry, id) => {
      if (present.has(id)) {
        entry.seen = true
      } else if (entry.seen) {
        // Gone from the stack: closed by hide, autoClose, outside tap, back or swipe.
        pending.current.delete(id)
        entry.resolve(entry.closedValue)
      }
    })
  }, [modals])

  const showAlertDialog = ((alertDialogToRender: AlertDialogModel) =>
    new Promise<AlertDialogResult>((resolve) => {
      // The dialog needs an id it knows, so it can close itself instead of whatever modal is last.
      const id = alertDialogToRender?.id ?? generateId()
      const dismissible = !!alertDialogToRender?.dismissible
      // A sheet is anchored to the bottom by the dialog itself, so Modal must not centre it.
      const centred = alertDialogToRender?.presentation !== 'sheet'

      // The same id replaces the dialog on screen: the earlier Promise resolves its closed value.
      const replaced = pending.current.get(id)
      if (replaced) {
        pending.current.delete(id)
        replaced.resolve(replaced.closedValue)
      }

      const entry: PendingDialog = {
        resolve,
        closedValue: Array.isArray(alertDialogToRender?.buttons) ? undefined : false,
        // A replacement keeps the modal that is already in the stack.
        seen: !!replaced?.seen,
      }
      pending.current.set(id, entry)

      // A button press resolves its value; only the first result counts.
      const onResult = (value: AlertDialogResult) => {
        if (pending.current.get(id) !== entry) return
        pending.current.delete(id)
        resolve(value)
      }

      showModal({
        id,
        height: 100,
        animationType: 'none',
        transparent: true,
        visible: true,
        disableOutsideClick: !dismissible,
        // Modal's outside-tap path only closes when onClose is set. The closed value resolves
        // when the modal leaves the stack, so nothing else is needed here.
        onClose: dismissible ? noop : undefined,
        justifyContentCenter: centred,
        alignItemsCenter: centred,
        children: <AlertDialogComponent {...alertDialogToRender} id={id} onResult={onResult} />,
      })
    })) as AlertDialogContextModel['show']

  const hideAlertDialog = (id?: number) => {
    // Hidden in the same tick it was shown: Modal drops it before it ever reaches the stack, so the
    // stack never shows it leaving. Resolve its closed value here instead.
    const unseen = id !== undefined ? pending.current.get(id) : undefined
    if (unseen && !unseen.seen) {
      pending.current.delete(id!)
      unseen.resolve(unseen.closedValue)
    }

    Modal.hideModal(id)
  }

  const testAlertDialog = () => {
    const testAlertDialogProps: AlertDialogModel = {
      title: 'Test Alanı',
      text: 'Bu bir test alanıdır. Henüz geliştirme aşaması tamamlanmamıştır.',
      id: ModalIdEnum.TestAlertDialog,
    }

    showModal({
      id: ModalIdEnum.TestAlertDialog,
      height: 100,
      animationType: 'none',
      transparent: true,
      visible: true,
      disableOutsideClick: true,
      justifyContentCenter: true,
      alignItemsCenter: true,
      children: <AlertDialogComponent {...testAlertDialogProps} />,
    })
  }

  const contextValue = useMemo(() => {
    return {
      show: showAlertDialog,
      hide: hideAlertDialog,
      test: testAlertDialog,
    }
  }, [showAlertDialog, hideAlertDialog, testAlertDialog])

  return (
    <AlertDialogContext.Provider value={contextValue}>
      <InitializeAlertDialogRef />

      {children}
    </AlertDialogContext.Provider>
  )
}

const InitializeAlertDialogRef = () => {
  const alertDialogHook = useAlertDialog()
  alertDialogRef.current = alertDialogHook

  return null
}
