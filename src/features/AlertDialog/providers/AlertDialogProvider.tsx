import React, {useContext, useEffect, useMemo, useRef, type FC, type PropsWithChildren} from 'react'

import {alertDialogRef} from '..'
import {formatMessage} from '../../../libs'
import {ModalIdEnum} from '../../../models'
import {Modal, ModalContext, useModal, type ModalProps, type SheetAnimation} from '../../Modal'
import {closingSheets} from '../../Modal/utils/sheetMotionState'
import {AlertDialogComponent, type AlertDialogSession} from '../components'
import {AlertDialogContext} from '../contexts'
import {useAlertDialog} from '../hooks'
import type {AlertDialogContextModel, AlertDialogModel, AlertDialogResult} from '../models'

/** A dialog whose Promise has not resolved yet. */
interface PendingDialog {
  resolve: (value: AlertDialogResult) => void
  /** What the Promise resolves to when the dialog closes without a button press. */
  closedValue: AlertDialogResult
  /** The dialog has been in the modal stack at least once. */
  seen: boolean
  /** The modal stack as of the last render before show() was called. */
  shownOver: ModalProps[]
  /** The Modal options the dialog was shown with; Modal keeps them when only children change. */
  dismissible: boolean
  centred: boolean
  sheetAnimation?: SheetAnimation
  /** Per-dialog state the component keeps across remounts. */
  session: AlertDialogSession
  /** Called once when the dialog starts closing without a button press. */
  onDismiss?: () => void
  /** `onDismiss` has been called. */
  dismissed: boolean
}

export const AlertDialogProvider: FC<PropsWithChildren> = ({children}) => {
  const {showModal, modals} = useModal({}, [])

  // Modal issues the id, so it never collides with a modal shown without one, even in the same
  // tick, and it lands above every modal in the stack (Modal nests a modal only under smaller ids).
  const {reserveModalId} = useContext(ModalContext)
  const renderedModals = useRef(modals)
  renderedModals.current = modals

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
      } else if (entry.shownOver !== modals) {
        // The stack has been rendered since show() without the dialog: something removed it in
        // the same tick it was shown (any hide, with or without its id). An update of a higher
        // priority could also render the stack before the add, so look again a frame later and
        // resolve only if the dialog has still not reached the stack.
        requestAnimationFrame(() => {
          if (pending.current.get(id) !== entry || entry.seen) return
          if (renderedModals.current.some((modal) => modal.id === id)) return
          pending.current.delete(id)
          entry.resolve(entry.closedValue)
        })
      }
    })
  }, [modals])

  // Unmounting the provider settles every open Promise with its closed value. StrictMode runs this
  // cleanup and the effect again right away; the check waits a microtask, so only an unmount that
  // stays unmounted settles anything.
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
      const entries = pending.current
      Promise.resolve().then(() => {
        if (mounted.current) return
        entries.forEach((entry) => entry.resolve(entry.closedValue))
        entries.clear()
      })
    }
  }, [])

  // Calls the dialog's onDismiss once, while its Promise is still pending (so never after a button
  // press, a same-id replacement or a provider unmount). The Promise settles when the modal leaves
  // the stack, as before.
  const dismissPending = (id: number) => {
    const entry = pending.current.get(id)
    if (!entry || entry.dismissed) return
    entry.dismissed = true
    entry.onDismiss?.()
  }

  const showAlertDialog = ((alertDialogToRender: AlertDialogModel) =>
    new Promise<AlertDialogResult>((resolve) => {
      // The dialog needs an id it knows, so it can close itself instead of whatever modal is last.
      const id = alertDialogToRender?.id ?? reserveModalId()
      const dismissible = !!alertDialogToRender?.dismissible
      // A sheet is anchored to the bottom by the dialog itself, so Modal must not centre it.
      const centred = alertDialogToRender?.presentation !== 'sheet'
      // Only a sheet can hand its animation to Modal; a centred dialog ignores the option.
      const sheetAnimation = centred ? undefined : alertDialogToRender?.sheetAnimation

      // The same id replaces the dialog on screen: the earlier Promise resolves its closed value.
      const replaced = pending.current.get(id)
      if (replaced) {
        pending.current.delete(id)
        replaced.resolve(replaced.closedValue)
      }

      // Modal swaps only the children of a modal it already has, so a replacement with other
      // Modal options removes the old modal and adds a new one. That re-adds it at the top of the
      // stack, which keeps it rendered only if it was the top modal (or not in the stack yet);
      // otherwise the old options stay (see the docs' limitations).
      const stack = renderedModals.current
      const isTopOrQueued = stack.at(-1)?.id === id || !stack.some((modal) => modal.id === id)
      if (
        replaced &&
        isTopOrQueued &&
        (replaced.dismissible !== dismissible ||
          replaced.centred !== centred ||
          replaced.sheetAnimation !== sheetAnimation)
      ) {
        Modal.hideModal(id)
      }

      const entry: PendingDialog = {
        resolve,
        closedValue: Array.isArray(alertDialogToRender?.buttons) ? undefined : false,
        // A replacement keeps the modal that is already in the stack.
        seen: !!replaced?.seen,
        shownOver: renderedModals.current,
        dismissible,
        centred,
        sheetAnimation,
        onDismiss: alertDialogToRender?.onDismiss,
        dismissed: false,
        // A replacement that keeps the sheet on screen must not slide it in again on a remount.
        session: {
          entered:
            replaced?.seen && !replaced.centred && !centred ? replaced.session.entered : undefined,
        },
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
        // when the modal leaves the stack; onClose only reports the dismissal.
        onClose: dismissible ? () => dismissPending(id) : undefined,
        justifyContentCenter: centred,
        alignItemsCenter: centred,
        ...(sheetAnimation ? {sheetAnimation} : undefined),
        children: (
          <AlertDialogComponent
            {...alertDialogToRender}
            id={id}
            onResult={onResult}
            session={entry.session}
          />
        ),
      })
    })) as AlertDialogContextModel['show']

  // A dialog hidden in the same tick it was shown never reaches the stack; the effect above
  // resolves its closed value.
  const hideAlertDialog = (id?: number) => {
    // Without an id Modal hides the last modal that is not already closing, dialog or not, so the
    // dialog dismissed must be that same modal: a pending dialog shown but not rendered yet is
    // last in Modal's stack, otherwise the last rendered modal that is still open. A plain modal
    // above every dialog is hidden without dismissing any of them, and a dialog that is already
    // running its exit is skipped, as Modal skips it.
    let target = id
    if (target === undefined) {
      const rendered = renderedModals.current ?? []
      const inStack = new Set(rendered.map((modal) => modal.id))
      const queued = [...pending.current.keys()].filter((key) => !inStack.has(key)).pop()
      target = queued ?? rendered.filter((modal) => !closingSheets.has(modal)).at(-1)?.id
    }
    if (target !== undefined && pending.current.has(target)) dismissPending(target)
    Modal.hideModal(id)
  }

  const testAlertDialog = () => {
    const testAlertDialogProps: AlertDialogModel = {
      title: formatMessage('TEST.ALERT.DIALOG.TITLE'),
      text: formatMessage('TEST.ALERT.DIALOG.TEXT'),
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
