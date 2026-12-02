import type {AlertModel} from '../models'

/**
 * True unless a prop that opts into the new alert layout carries a real value.
 *
 * The new layout is used for a non-empty `title`, a defined `action`, a defined `onClose`, an
 * `autoDismissMs` that is a finite number > 0, a defined `appearance` and `announce === true`. A falsy
 * value (`title=''`, `announce={false}`, `autoDismissMs={0}`) keeps the original layout.
 */
export function isLegacyAlert(props: AlertModel): boolean {
  const hasAutoDismiss =
    typeof props.autoDismissMs === 'number' &&
    Number.isFinite(props.autoDismissMs) &&
    props.autoDismissMs > 0

  return !(
    (typeof props.title === 'string' && props.title !== '') ||
    props.action !== undefined ||
    props.onClose !== undefined ||
    hasAutoDismiss ||
    props.appearance !== undefined ||
    props.announce === true
  )
}
