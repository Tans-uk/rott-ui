import type {CommonUiProps} from '../../../models'
import {commonUiStyleProperties} from '../../../utils'

/** Inside the background: for the content only. */
const INSIDE = [
  'paddingTop',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingVertical',
  'paddingHorizontal',
  'borderWidth',
] as const satisfies readonly (keyof CommonUiProps)[]

/** Where the Container is, how large and how opaque: for the scroll view only. */
const PLACE = [
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginVertical',
  'marginHorizontal',
  'width',
  'maxWidth',
  'maxHeight',
  'position',
  'absolute',
  'relative',
  'left',
  'right',
  'top',
  'bottom',
  'opacity',
] as const satisfies readonly (keyof CommonUiProps)[]

/**
 * For the scroll view, and for the content too: a `height`, a `size` or `flex` 0 can make that
 * smaller than the scroll view, and a minimum given twice does not add up.
 */
const MINIMUMS = ['minWidth', 'minHeight'] as const satisfies readonly (keyof CommonUiProps)[]

const without = <P extends object>(props: P, names: readonly string[]) =>
  Object.fromEntries(Object.entries(props).filter(([name]) => !names.includes(name))) as Partial<P>

/**
 * Shares the props of a Container out to its two views. A native view takes layout props outside of
 * `style` too, so one given to both counts twice. The rest goes to both, as some of it has to: the
 * scroll view clips the children to a `borderRadius` and draws `elevation` and the side borders.
 */
export const splitProps = <P extends CommonUiProps>(props: P) => {
  const {heightNormalizeBased} = props
  const place = commonUiStyleProperties({
    ...Object.fromEntries([...PLACE, ...MINIMUMS].map((name) => [name, props[name]])),
    heightNormalizeBased,
  })

  return {
    content: {
      ...without(props, PLACE),
      // The style builder takes a missing width from `size` and a missing maxHeight from `height`.
      // These are not missing, the scroll view has them, and the content fills it.
      ...(place.width !== undefined ? {size: undefined} : null),
      ...(place.maxHeight !== undefined ? {maxHeight: '100%'} : null),
    },
    scrollView: {
      ...without(props, [...INSIDE, ...PLACE, ...MINIMUMS]),
      ...(Object.keys(place).length > 0 ? {style: place} : null),
    },
  }
}
