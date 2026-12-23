import type {Variant} from '../../../models'
import {themeConfig} from '../../../providers'
import {textcolorFromVariant} from '../../../utils/colorFromVariant'

/** Whether a background covers what is behind it; an outline colour is transparent too. */
export const isGround = (background: string | null | undefined): background is string =>
  !!background && background !== 'transparent' && !background.endsWith('-outline')

/**
 * The colour for icons and text on a background: readable on a theme colour. White over anything
 * unknown, which is a literal colour or whatever is behind a transparent one.
 */
export const readableOn = (background: string | null | undefined): Variant =>
  isGround(background) && Object.prototype.hasOwnProperty.call(themeConfig.colors, background)
    ? (textcolorFromVariant(background as Variant) as Variant)
    : 'white'
