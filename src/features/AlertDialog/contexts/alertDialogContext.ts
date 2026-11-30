import {createContext} from 'react'

import type {AlertDialogContextModel} from '../models'

export const AlertDialogContext = createContext<AlertDialogContextModel>({
  show: () => Promise.resolve(false) as any,
  hide: (_id?: number) => {},
  test: () => {},
})
