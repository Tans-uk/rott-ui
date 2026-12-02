import type {AlertModel} from '../models'

/** True when none of the props that opt into the new alert layout are set. */
export function isLegacyAlert(props: AlertModel): boolean {
  return (
    props.title === undefined &&
    props.action === undefined &&
    props.onClose === undefined &&
    props.autoDismissMs === undefined &&
    props.appearance === undefined &&
    props.announce === undefined
  )
}
