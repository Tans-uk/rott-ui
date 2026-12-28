import type {NotificationModel} from '../models'

/** What a screen reader says for a toast. */
export const toastText = ({title, description}: NotificationModel): string =>
  [title, description].filter(Boolean).join(', ')
