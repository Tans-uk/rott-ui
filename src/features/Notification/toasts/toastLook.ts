import {themeConfig} from '../../../providers'
import {themeColorOrDefault} from '../../../utils'
import type {IconKeys} from '../../Icon'

const KINDS = ['success', 'danger', 'warning', 'info'] as const

interface ToastLook {
  color: string
  icon: IconKeys
}

/** A colour of the app's palette by name; undefined for what the palette itself does not have. */
const paletteColor = (name: unknown): string | undefined => {
  const colors: Record<string, string> = themeConfig.colors

  return typeof name === 'string' && Object.prototype.hasOwnProperty.call(colors, name)
    ? colors[name]
    : undefined
}

/**
 * The colour and the icon of a toast. `variant` is unknown because JavaScript can pass anything:
 * what is neither a kind of toast nor a colour of the palette looks like `info`.
 */
export const toastLook = (variant: unknown): ToastLook => {
  const kind = KINDS.find((name) => name === variant)

  return {
    color: kind
      ? themeColorOrDefault(`${kind}-notification`)
      : (paletteColor(variant) ?? themeColorOrDefault('info-notification')),
    icon: kind === 'success' ? 'check-fill' : 'information-circle',
  }
}
