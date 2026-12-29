import {createContext, type Context} from 'react'

import type {ToastStore} from './toastStore'

/** The toasts of the nearest NotificationProvider; null: there is none above. */
export const ToastStoreContext: Context<ToastStore | null> = createContext<ToastStore | null>(null)
