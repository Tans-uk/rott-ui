import {createRef} from 'react'

import type {AlertDialogContextModel, AlertDialogModel} from './models'

export * from './components'
export * from './providers'
export * from './hooks'
export * from './models'
export * from './styles'
export * from './contexts'

export const alertDialogRef = createRef<AlertDialogContextModel>()

export const AlertDialog: AlertDialogContextModel = {
  // Cast: the implementation signature cannot express the overloads.
  show: ((alertDialog: AlertDialogModel) =>
    alertDialogRef.current
      ? alertDialogRef.current.show(alertDialog)
      : // Provider not mounted: resolve with the "closed" value.
        Promise.resolve(Array.isArray(alertDialog.buttons) ? undefined : false)) as any,
  hide: (id?: number) => alertDialogRef.current?.hide(id),
  test: () => alertDialogRef.current?.test(),
}
