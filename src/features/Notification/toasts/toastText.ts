import type {NotificationModel} from '../models'

/** From plain JavaScript a description can also be an element, which has no words to join. */
const isText = (part: unknown) =>
  typeof part === 'number' || (typeof part === 'string' && part !== '')

/** What a screen reader says for a toast. */
export const toastText = ({title, description}: NotificationModel): string =>
  [title, description].filter(isText).join(', ')
