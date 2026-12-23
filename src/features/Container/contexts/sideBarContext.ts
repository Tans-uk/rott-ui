import {createContext, useContext, useId, useLayoutEffect, useRef, type ReactElement} from 'react'

import type {GestureResponderEvent} from 'react-native'

import type {SideEdge} from '../../../layout/sideStrip'
import type {Variant} from '../../../models'
import type {HeaderBack} from './headerBack'

/** From top to bottom. `back` is for a Back button that belongs to a part of the screen. */
export type SideBarSlot = 'back' | 'headerLeft' | 'headerRight' | 'menu'

export interface SideBarItem {
  /** Unique among the items registered together. */
  key: string
  /** Drawn in the bar as it is. It sizes itself; see `sideBarMetrics`. */
  element: ReactElement
  /**
   * How a `menu` item appears in the menu behind "More" when the bar has no room for it. The other
   * slots always stay in the bar.
   */
  overflow?: {
    title: string
    name: string
    selected?: boolean
    action: (event: GestureResponderEvent) => void
  }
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
  /**
   * The icon colour that is readable on the bar, or without one on what the Container or Content
   * around paints. Undefined where that is not known.
   */
  iconVariant?: Variant
  /**
   * What a Container here may do. `window`: keep the side strip free and host the bar. `enclosed`
   * (in another Container, in a Content or in a modal): neither, its area does not reach the strip
   * or scrolls.
   */
  scope: 'window' | 'enclosed'
  /**
   * This is laid out on the screen itself. Missing inside the library's overlays, whatever they
   * contain, and inside a pane of a TwoPane.
   */
  onScreen?: boolean
  /** The way to the Header of the Container directly around. */
  headerBack?: HeaderBack
}

export const SideBarContext = createContext<SideBarContextValue>({
  host: null,
  menuInBar: false,
  scope: 'window',
  onScreen: true,
})

/** For what is laid out inside an area that does not reach the side strip. */
export const ENCLOSED: SideBarContextValue = {host: null, menuInBar: false, scope: 'enclosed'}

/** The bar at the side of the enclosing Container; null when bars are horizontal here. */
export const useSideBarHost = (): SideBarHost | null => useContext(SideBarContext).host

/**
 * Keeps what a component has in the bar up to date: registered again after each of its renders,
 * taken out when it unmounts or when bars become horizontal. Null `items` register nothing, not
 * even the background; an empty list still counts as a component whose bar is there.
 */
export const useSideBarItems = (
  slot: SideBarSlot,
  items: SideBarItem[] | null,
  background?: string
) => {
  const hostAround = useSideBarHost()
  const host = items ? hostAround : null
  const owner = useId()
  const remove = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    remove.current = host && items ? host.register(slot, items, background, owner) : null
  })

  // Only here, not after every render: taking the items out in between would lose their place.
  useLayoutEffect(() => () => remove.current?.(), [host])
}
