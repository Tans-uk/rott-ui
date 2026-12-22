import React, {useContext, useMemo, type FC} from 'react'

import {I18nManager, StyleSheet, View, type ViewProps} from 'react-native'

import {RottUiContext} from '../../../contexts'
import {useScreenLayout} from '../../../layout/useScreenLayout'
import {display} from '../../../utils'
import {ENCLOSED, SideBarContext, type SideBarContextValue} from '../../Container/contexts'
import {useKeyboardDismissal, useKeyboardPane, usePaneBack, useWindowBox} from '../hooks'
import type {TwoPaneProps} from '../models'
import {paneArrangement, paneSplit, takesLowerPane} from '../utils'
import {PaneBackButton} from './PaneBackButton'

const styles = StyleSheet.create({
  // Stretched also where a Container centres its children.
  stacked: {flex: 1, alignSelf: 'stretch', flexDirection: 'column'},
  sideBySide: {flex: 1, alignSelf: 'stretch', flexDirection: 'row'},
  fill: {flex: 1},
  hidden: {display: 'none'},
  backRow: {flexDirection: 'row'},
})

/** A hidden pane stays mounted, out of sight and out of reach of screen readers. */
const visibility = (isVisible: boolean): ViewProps => ({
  accessibilityElementsHidden: !isVisible,
  importantForAccessibility: isVisible ? 'auto' : 'no-hide-descendants',
  // A view of its own in every posture, so that what is inside never moves to another parent.
  collapsable: false,
})

/**
 * Two related parts of a screen, such as a list and its detail. A wide window shows both, a narrow
 * one shows one of them and offers Back. On an open iPhone Duo they meet where the screen folds.
 * Upright they are stacked there, and while the keyboard takes the lower one, only the one being
 * typed in shows, above the keyboard. Both stay mounted in every posture. It fills the space it
 * gets and adds no scroll view: give each part its own. For whole screens: put it in the screen's
 * Container, which keeps the strip at the side of an iPhone Duo free. A Container inside a part
 * does not, and with the outer one it changes nothing. Inside a sheet, a dialog or a modal it
 * shows one part, a `fullScreen` modal included.
 */
export const TwoPane: FC<TwoPaneProps> = ({
  first,
  second,
  showSecond = false,
  onBack,
  testID = 'two-pane',
}) => {
  const layout = useScreenLayout()
  const {menuInBar, iconVariant, onScreen} = useContext(SideBarContext)
  // Re-renders on a language change, for the label of the Back button.
  useContext(RottUiContext)

  const {ref, onLayout, box} = useWindowBox(layout)

  // Whatever React draws nothing for: `second={id && <Detail />}` gives false.
  const hasSecond = second !== undefined && second !== null && typeof second !== 'boolean'
  const arrangement = hasSecond && onScreen ? paneArrangement(layout) : 'single'
  const keyboard = useKeyboardPane(arrangement === 'rows')
  const bothSplit =
    arrangement === 'single' ? null : paneSplit(arrangement, box, layout, I18nManager.isRTL)
  // The pane the keyboard leaves alone.
  const typedIn =
    bothSplit && keyboard.top !== null && takesLowerPane(keyboard.top, box, bothSplit)
      ? keyboard.pane
      : null
  const split = typedIn ? null : bothSplit
  // It ends where the keyboard begins, or what is at its bottom would be covered.
  const aboveKeyboard = typedIn &&
    keyboard.top !== null && {paddingBottom: Math.max(0, box.y + box.height - keyboard.top)}
  const columns = arrangement === 'columns'
  // Alone by the app's choice, which offers Back. A pane the keyboard leaves alone is not.
  const isSecondAlone = arrangement === 'single' && hasSecond && showSecond
  const showsFirst = !!split || (typedIn ? typedIn === 'first' : !isSecondAlone)
  const showsSecond = !!split || isSecondAlone || typedIn === 'second'

  useKeyboardDismissal(arrangement === 'single', isSecondAlone)
  const pressInRow = usePaneBack(isSecondAlone ? onBack : undefined)

  // Bars inside a pane belong to the pane: they stay in it, and a hidden one shows no buttons in
  // the Container's side bar.
  const paneContext = useMemo<SideBarContextValue>(
    () => ({...ENCLOSED, menuInBar, iconVariant}),
    [menuInBar, iconVariant]
  )

  return (
    <View
      ref={ref}
      testID={testID}
      collapsable={false}
      onLayout={onLayout}
      onFocus={keyboard.onFocus}
      onBlur={keyboard.onBlur}
      style={columns ? styles.sideBySide : styles.stacked}>
      {pressInRow && (
        <View style={[styles.backRow, {paddingHorizontal: display.px(12)}]}>
          {/* Outside a Container nothing tells the ground; dark, as the library's text is. */}
          <PaneBackButton
            testID='two-pane-back'
            iconVariant={iconVariant ?? 'grey-900'}
            onPress={pressInRow}
          />
        </View>
      )}

      <SideBarContext.Provider value={paneContext}>
        <View
          ref={keyboard.firstRef}
          testID='two-pane-first'
          {...visibility(showsFirst)}
          style={[
            !showsFirst && styles.hidden,
            showsFirst && !split && styles.fill,
            split && columns && {width: split.firstSize, paddingEnd: split.firstPadding},
            split && !columns && {height: split.firstSize, paddingBottom: split.firstPadding},
            showsFirst && aboveKeyboard,
          ]}>
          {first}
        </View>

        {hasSecond && (
          <View
            ref={keyboard.secondRef}
            testID='two-pane-second'
            {...visibility(showsSecond)}
            style={[
              showsSecond ? styles.fill : styles.hidden,
              split &&
                (columns ? {paddingStart: split.secondPadding} : {paddingTop: split.secondPadding}),
              showsSecond && aboveKeyboard,
            ]}>
            {second}
          </View>
        )}
      </SideBarContext.Provider>
    </View>
  )
}
