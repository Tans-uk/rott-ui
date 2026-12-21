import {createContext, useContext, useId, useLayoutEffect, useRef, type ReactElement} from 'react'

import type {SideEdge} from '../../../layout/sideStrip'
import type {Variant} from '../../../models'

export type SideBarSlot = 'headerLeft' | 'headerRight' | 'menu'

export interface SideBarItem {
  /** Unique among the items registered together. */
  key: string
  /** Drawn in the bar as it is. It sizes itself; see `sideBarMetrics`. */
  element: ReactElement
  /**
   * How a `menu` item appears in the menu behind "More" when the bar has no room for it. The other
   * slots always stay in the bar.
   */
  overflow?: {title: string; name: string; selected?: boolean; action: () => void}
}

export interface SideBarHost {
  /** The physical side the bar is on. */
  edge: SideEdge
  /**
   * Puts items into the bar and returns the function that takes them out. Call it in a layout
   * effect, so the bar is complete in the first frame. The same `owner` replaces what it
   * registered for that slot before and keeps its place.
   */
  register: (
    slot: SideBarSlot,
    items: SideBarItem[],
    background?: string,
    owner?: string
  ) => () => void
}

export interface SideBarContextValue {
  /** Null: bars are horizontal here. */
  host: SideBarHost | null
  /** A BottomMenu of this Container is in the bar, so nothing covers the bottom of the content. */
  menuInBar: boolean
  /** With a host: the icon colour that is readable on the bar. */
  iconVariant?: Variant
  /**
   * What a Container here may do. `window`: keep the side strip free and host the bar. `overlay`
   * (a modal that fills the window): keep the strip free only. `enclosed` (in another Container,
   * in a Content or in a sheet): neither, its area does not reach the strip or scrolls.
   */
  scope: 'window' | 'overlay' | 'enclosed'
}

export const SideBarContext = createContext<SideBarContextValue>({
  host: null,
  menuInBar: false,
  scope: 'window',
})

/** For what is laid out inside an area that does not reach the side strip. */
export const ENCLOSED: SideBarContextValue = {host: null, menuInBar: false, scope: 'enclosed'}

/** For a modal that fills the window. */
export const FULL_SCREEN_OVERLAY: SideBarContextValue = {
  host: null,
  menuInBar: false,
  scope: 'overlay',
}

/** The bar at the side of the enclosing Container; null when bars are horizontal here. */
export const useSideBarHost = (): SideBarHost | null => useContext(SideBarContext).host

/**
 * Keeps what a component has in the bar up to date: registered again after each of its renders,
 * taken out when it unmounts or when bars become horizontal.
 */
export const useSideBarItems = (slot: SideBarSlot, items: SideBarItem[], background?: string) => {
  const host = useSideBarHost()
  const owner = useId()
  const remove = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    remove.current = host?.register(slot, items, background, owner) ?? null
  })

  // Only here, not after every render: taking the items out in between would lose their place.
  useLayoutEffect(() => () => remove.current?.(), [host])
}
