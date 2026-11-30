import React, {useMemo, type FC, type PropsWithChildren} from 'react'

import {alertDialogRef} from '..'
import {ModalIdEnum} from '../../../models'
import {Modal, useModal} from '../../Modal'
import {AlertDialogComponent} from '../components'
import {AlertDialogContext} from '../contexts'
import {useAlertDialog} from '../hooks'
import type {AlertDialogContextModel, AlertDialogModel, AlertDialogResult} from '../models'

const noop = () => {}

// Ids for dialogs shown without one. High range so they never collide with the Modal
// provider's own `length + 1` ids, and increasing so later dialogs stack above earlier ones.
let nextGeneratedId = 10000

export const AlertDialogProvider: FC<PropsWithChildren> = ({children}) => {
  const {showModal} = useModal({}, [])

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
      const id = alertDialogToRender?.id ?? nextGeneratedId++
      const dismissible = !!alertDialogToRender?.dismissible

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
        justifyContentCenter: true,
        alignItemsCenter: true,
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
