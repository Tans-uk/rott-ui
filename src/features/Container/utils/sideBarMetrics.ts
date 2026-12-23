import {display} from '../../../utils'

/** The smallest touch target, in real points: it does not shrink with the reference device. */
const MIN_TARGET = 44

const target = (size: number) => Math.max(MIN_TARGET, display.px(size))

/**
 * The strip's width on every foldable iPhone measured so far, in reference units. Used only for the
 * left app in Split View, which gets a bar but no strip, and only until a strip was seen in this
 * run. The one measurement of the system's that the code does not read live.
 */
const DEFAULT_STRIP_WIDTH = 84

/** Sizes in the side bar, in real points. Functions, because the reference device can change. */
export const sideBarMetrics = {
  defaultWidth: () => display.px(DEFAULT_STRIP_WIDTH),
  /** Between the status area and the first button. */
  topSpace: () => display.px(6),
  /** A header button is this wide and high. */
  buttonSize: () => target(44),
  buttonGap: () => display.px(4),
  itemWidth: () => target(68),
  itemHeight: () => target(56),
  itemGap: () => display.px(2),
  itemRadius: () => display.px(16),
  /** The least space between the header buttons and the menu. */
  groupGap: () => display.px(4),
}
