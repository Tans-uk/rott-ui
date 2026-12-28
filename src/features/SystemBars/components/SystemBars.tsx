import React, {useMemo, type FC} from 'react'

import {StatusBar} from 'react-native'

import {useNavigationBarStyle} from '../hooks/useNavigationBarStyle'
import {type SystemBarsProps} from '../models'

/**
 * Sets the colour of the icons and buttons in both system bars, and hides the top one. It draws
 * nothing. The last mounted one wins, value by value: a value it leaves out comes from the one
 * mounted before, and all of them come back when it goes. React Native's own `StatusBar` counts too.
 * @param {SystemBarStyle | object} style - The colour for both bars, or `{statusBar, navigationBar}`
 * @param {boolean | object} hidden - Hides the top bar; also as `{statusBar}`
 */
export const SystemBars: FC<SystemBarsProps> = ({style, hidden}) => {
  const styles = typeof style === 'string' ? {statusBar: style, navigationBar: style} : style
  const topStyle = styles?.statusBar
  const topHidden = typeof hidden === 'boolean' ? hidden : hidden?.statusBar

  useNavigationBarStyle(styles?.navigationBar)

  // The same element while the values are the same: React Native's StatusBar tells Android its
  // values again on every render, also over what the app set by hand since.
  return useMemo(
    () => <StatusBar animated barStyle={topStyle && `${topStyle}-content`} hidden={topHidden} />,
    [topStyle, topHidden]
  )
}
