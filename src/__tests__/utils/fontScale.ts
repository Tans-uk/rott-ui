import {Dimensions} from 'react-native'

import {act, fireEvent} from '@testing-library/react-native'

/**
 * Sets the system text size, as a multiple of the default, for what is on screen. Tests start at
 * the default (jest.setup.ts); reset it with `await setFontScale(1)` after a large-text test.
 */
export const setFontScale = async (fontScale: number) =>
  act(async () => {
    Dimensions.set({
      window: {...Dimensions.get('window'), fontScale},
      screen: {...Dimensions.get('screen'), fontScale},
    })
  })

interface TextQueries {
  getAllByText: (text: string, options: {includeHiddenElements: boolean}) => any[]
}

/**
 * Reports the sizes a device would give a `FittingLabel` (Jest draws no layout) and returns the
 * label on show. `natural` is the width of its box on one line at the normal text size, measured
 * by its hidden copy; `drawn` is the width it is drawn in.
 */
export const fitLabel = (
  view: TextQueries,
  text: string,
  {natural, drawn}: {natural: number; drawn: number}
) => {
  const all = view.getAllByText(text, {includeHiddenElements: true})
  const visible = all.filter((node) => node.props.allowFontScaling !== false)
  const measuring = all.filter((node) => node.props.allowFontScaling === false)
  if (visible.length !== 1 || measuring.length !== 1) {
    throw new Error(`expected one label "${text}" and one hidden copy measuring it`)
  }
  fireEvent(measuring[0], 'layout', {
    nativeEvent: {layout: {x: 0, y: 0, width: natural, height: 20}},
  })
  fireEvent(visible[0], 'layout', {nativeEvent: {layout: {x: 0, y: 0, width: drawn, height: 20}}})

  return view
    .getAllByText(text, {includeHiddenElements: true})
    .find((node) => node.props.allowFontScaling !== false)
}
