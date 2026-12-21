import {getActiveLanguage} from '../../../libs/i18n/utils/activeLanguage'

const MORE: Record<string, string> = {'en-US': 'More', 'tr-TR': 'Diğer'}

/** The title of the item that holds what the side bar has no room for, in the app's language. */
export const moreLabel = (): string => MORE[getActiveLanguage()] ?? 'More'
