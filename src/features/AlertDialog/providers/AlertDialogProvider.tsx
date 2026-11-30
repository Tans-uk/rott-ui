import React, {useMemo, useRef, type FC, type PropsWithChildren} from 'react'

import {alertDialogRef} from '..'
import {ModalIdEnum} from '../../../models'
import {Modal, useModal} from '../../Modal'
import {AlertDialogComponent} from '../components'
import {AlertDialogContext} from '../contexts'
import {useAlertDialog} from '../hooks'
import type {AlertDialogContextModel, AlertDialogModel, AlertDialogResult} from '../models'

const noop = () => {}

export const AlertDialogProvider: FC<PropsWithChildren> = ({children}) => {
  const {showModal, modals} = useModal({}, [])

  // Last id issued for a dialog without one, with the modal stack it was issued against.
  // While the stack is still the same array (no render yet), a second show() in the same tick
  // must go above it; once the stack has changed, the stack itself is the truth.
  const lastIssued = useRef<{id: number; stack: typeof modals} | null>(null)

  // Modal nests a modal only under one with a smaller id, so a generated id must exceed every id
  // in the stack (and Modal's own `length + 1` auto ids then land above it for later modals).
  const generateId = () => {
    const pending = lastIssued.current?.stack === modals ? lastIssued.current.id : 0
    const id = Math.max(0, pending, ...(modals ?? []).map((modal) => modal.id ?? 0)) + 1
    lastIssued.current = {id, stack: modals}

    return id
  }

  const showAlertDialog = ((alertDialogToRender: AlertDialogModel) =>
    new Promise<AlertDialogResult>((resolve) => {
      // One-shot: only the first result counts (a button press wins over the later unmount).
      let settled = false
      const onResult = (value: AlertDialogResult) => {
        if (settled) return
        settled = true
        resolve(value)
      }

      // The dialog needs an id it knows, so it can close itself instead of whatever modal is last.
      const id = alertDialogToRender?.id ?? generateId()
      const dismissible = !!alertDialogToRender?.dismissible
      // A sheet is anchored to the bottom by the dialog itself, so Modal must not centre it.
      const centred = alertDialogToRender?.presentation !== 'sheet'

      showModal({
        id,
        height: 100,
        animationType: 'none',
        transparent: true,
        visible: true,
        disableOutsideClick: !dismissible,
        // Modal's outside-tap path only closes when onClose is set. Resolving happens in the
        // dialog's unmount cleanup, so nothing else is needed here.
        onClose: dismissible ? noop : undefined,
        justifyContentCenter: centred,
        alignItemsCenter: centred,
        children: <AlertDialogComponent {...alertDialogToRender} id={id} onResult={onResult} />,
      })
    })) as AlertDialogContextModel['show']

  const hideAlertDialog = (id?: number) => Modal.hideModal(id)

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
