import {createContext} from 'react'

import type {AlertDialogContextModel, AlertDialogModel} from '../models'

export const AlertDialogContext = createContext<AlertDialogContextModel>({
  // Cast: the implementation signature cannot express the overloads.
  show: ((alertDialog: AlertDialogModel) =>
    Promise.resolve(Array.isArray(alertDialog?.buttons) ? undefined : false)) as any,
  hide: (_id?: number) => {},
  test: () => {},
})
