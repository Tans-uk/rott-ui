import {colorFromVariant, textcolorFromVariant} from '../../../utils'

/** Solid built-in variants whose text colour is known; as a `backgroundColor` they set the label colour. */
const solidBackgrounds = [
  'primary',
  'secondary',
  'danger',
  'success',
  'warning',
  'info',
  'mint',
  'white',
]

interface ButtonContentColorProps {
  variant?: string
  color?: string
  backgroundColor?: string
}

/**
 * The colour of a button's label, loading text, icons and spinner. An explicit `color` wins.
 * Otherwise the content follows the surface that is painted: a solid built-in `backgroundColor`
 * on a non-outline variant, else the variant.
 */
export const buttonContentColor = ({variant, color, backgroundColor}: ButtonContentColorProps) => {
  if (color) return colorFromVariant(color as never)

  const paintsSolidBackground =
    backgroundColor !== undefined &&
    solidBackgrounds.includes(backgroundColor) &&
    !variant?.includes('outline')

  return textcolorFromVariant((paintsSolidBackground ? backgroundColor : variant) as never)
}
