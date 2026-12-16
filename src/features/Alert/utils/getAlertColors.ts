import type {Variant} from '../../../models'
import {defaultThemeConfig, themeConfig} from '../../../providers'
import {toneFallbacks} from '../../../providers/toneFallbacks'
import type {TThemeTone} from '../../../theme/theme'
import {colorFromVariant, textcolorFromVariant} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import type {AlertAppearance} from '../models'

export interface AlertColors {
  background: string
  foreground: string
}

const hasOwn = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key)

const isTone = (name: string) =>
  hasOwn(toneFallbacks, name) || hasOwn(themeConfig.tones ?? {}, name)

/** Resolves the background and foreground colours of an alert at render time. */
export function getAlertColors({
  appearance,
  tone,
  variant,
}: {
  appearance?: AlertAppearance
  tone?: TThemeTone
  variant?: Variant
}): AlertColors {
  if (appearance === undefined) {
    return {
      background: colorFromVariant(variant),
      // Falls back to the library default when the app's theme lacks the colour.
      foreground:
        textcolorFromVariant(variant) ??
        (themeConfig.colors as Record<string, string>).white ??
        defaultThemeConfig.colors.white,
    }
  }
  // A variant that names no tone is checked here so resolveTone does not warn about it.
  const resolvedTone: TThemeTone = tone ?? (variant && isTone(variant) ? variant : 'neutral')

  return resolveTone(resolvedTone, appearance)
}
