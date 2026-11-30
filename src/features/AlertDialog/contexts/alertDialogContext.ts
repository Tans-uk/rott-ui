import {createContext} from 'react'

import type {AlertDialogContextModel} from '../models'

export const AlertDialogContext = createContext<AlertDialogContextModel>({
  // Cast: the implementation signature cannot express the overloads.
  show: () => Promise.resolve(false) as any,
  hide: (_id?: number) => {},
  test: () => {},
})
