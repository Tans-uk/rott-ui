import {useCallback, useContext, useMemo, useState} from 'react'

import type {ViewStyle} from 'react-native'

import {RottUiContext} from '../../../contexts'
import {getLastStripWidth} from '../../../layout/screenStore'
import {barEdgeOf, stripOf, type SideStrip} from '../../../layout/sideStrip'
import {useScreenLayout} from '../../../layout/useScreenLayout'
import {themeConfig} from '../../../providers'
import {
  createHeaderBack,
  ENCLOSED,
  SideBarContext,
  type SideBarContextValue,
  type SideBarHost,
  type SideBarItem,
  type SideBarSlot,
} from '../contexts'
import {isGround, logicalEdge, readableOn, sideBarMetrics} from '../utils'

export interface SideBarEntry {
  owner: string
  slot: SideBarSlot
  items: SideBarItem[]
  background?: string
}

let anonymousOwners = 0

/**
 * The Container's side of the side bar: the strip it keeps free, and what is registered with it.
 * `background` is what the Container paints; undefined when that is not a plain colour.
 */
export const useContainerSideBar = (background: string | undefined) => {
  const layout = useScreenLayout()
  const {scope, onScreen} = useContext(SideBarContext)
  // Re-renders when RottProvider does, so a changed `layout` config applies at once.
  useContext(RottUiContext)

  const [entries, setEntries] = useState<SideBarEntry[]>([])
  const [headerBack] = useState(createHeaderBack)

  const register = useCallback<SideBarHost['register']>(
    (slot, items, background, owner = `anonymous-${(anonymousOwners += 1)}`) => {
      const entry: SideBarEntry = {owner, slot, items, background}
      const isSame = (other: SideBarEntry) => other.owner === owner && other.slot === slot

      setEntries((current) =>
        current.some(isSame)
          ? current.map((other) => (isSame(other) ? entry : other))
          : [...current, entry]
      )

      return () => setEntries((current) => current.filter((other) => !isSame(other)))
    },
    []
  )

  const strip = scope === 'enclosed' ? null : stripOf(layout)
  const edge =
    scope === 'window' && themeConfig.layout?.sideBar !== 'off' ? barEdgeOf(layout) : null
  const menuInBar = edge !== null && entries.some(({slot}) => slot === 'menu')

  const host = useMemo<SideBarHost | null>(() => edge && {edge, register}, [edge, register])
  // What the buttons sit on: the BottomMenu's background, else a Header's, else the Container's,
  // which would show through anyway.
  const ground =
    entries.find((entry) => entry.slot === 'menu' && isGround(entry.background))?.background ??
    entries.find((entry) => isGround(entry.background))?.background ??
    background
  const iconVariant = readableOn(ground)

  const context = useMemo<SideBarContextValue>(
    () => ({...ENCLOSED, host, menuInBar, iconVariant, onScreen, headerBack}),
    [host, menuInBar, iconVariant, onScreen, headerBack]
  )

  const bar: SideStrip | null =
    edge && entries.some(({items}) => items.length > 0)
      ? {edge, width: strip?.width ?? getLastStripWidth() ?? sideBarMetrics.defaultWidth()}
      : null

  const reserved = strip ?? bar

  return {context, entries, layout, ground, bar, reserved}
}

/**
 * Keeps the strip free as a border, not as padding: what an app places absolutely in a Container
 * stays out of it too. The Container's background shows through.
 */
export const reservedStyle = ({edge, width}: SideStrip): ViewStyle =>
  logicalEdge(edge) === 'start'
    ? {borderStartWidth: width, borderStartColor: 'transparent'}
    : {borderEndWidth: width, borderEndColor: 'transparent'}

/**
 * Fills the Container and the strip beside it. Not absoluteFill with another edge: in a
 * right-to-left layout React Native moves its `left` and `right` onto `start` and `end`.
 */
export const fillWithStrip = ({edge, width}: SideStrip): ViewStyle => ({
  position: 'absolute',
  top: 0,
  bottom: 0,
  start: 0,
  end: 0,
  [logicalEdge(edge)]: -width,
})
