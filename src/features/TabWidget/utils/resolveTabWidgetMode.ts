import type {TabWidgetVariant} from '../models'

export interface TabWidgetModeInput {
  variant: TabWidgetVariant
  pager: boolean
  hasTabs: boolean
  tabViewAvailable: boolean
}

/**
 * Chooses between the swipeable pager and plain tab switching.
 * Underline keeps the pager whenever it can (even without `tabs`, as before); segmented needs `tabs`.
 * Any variant other than `segmented` (including an unknown one) behaves like underline.
 */
export function resolveTabWidgetMode({
  variant,
  pager,
  hasTabs,
  tabViewAvailable,
}: TabWidgetModeInput): {mode: 'pager' | 'plain'; warnMissing: boolean} {
  const wantsPager = pager && (variant !== 'segmented' || hasTabs)

  return {
    mode: tabViewAvailable && wantsPager ? 'pager' : 'plain',
    warnMissing: !tabViewAvailable && pager && hasTabs,
  }
}
