import React from 'react'

import {I18nManager, StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {UnderlineBar} from '../components/UnderlineBar'

import {fireEvent} from '@testing-library/react-native'

const flat = (node: {props: {style?: unknown}}): Record<string, any> =>
  StyleSheet.flatten(node.props.style as never) as never

const bar = (titles: string[], index = 0) => (
  <UnderlineBar testID='u' titles={titles} index={index} onSelect={() => {}} />
)

const layout = (getByTestId: (id: string) => never, width: number) =>
  fireEvent(getByTestId('u-underline'), 'layout', {
    nativeEvent: {layout: {x: 0, y: 0, width, height: 56}},
  })

describe('UnderlineBar', () => {
  afterEach(() => jest.restoreAllMocks())

  it('re-sizes the indicator when the tab count changes at the same bar width', async () => {
    const {getByTestId, rerenderAsync} = await render(bar(['A', 'B']))
    layout(getByTestId as never, 300)
    expect(flat(getByTestId('u-underline-indicator')).width).toBe(150)

    await rerenderAsync(bar(['A', 'B', 'C']))
    expect(flat(getByTestId('u-underline-indicator')).width).toBe(100)
  })

  it('keeps a tab mounted when only its title changes', async () => {
    const {getByTestId, getByText, rerenderAsync} = await render(bar(['A', 'B (3)']))
    const before = getByTestId('u-tab-1')
    await rerenderAsync(bar(['A', 'B (4)']))
    expect(getByText('B (4)')).toBeOnTheScreen()
    // Same instance: a remount would drop screen-reader focus on the tab.
    expect(getByTestId('u-tab-1')).toBe(before)
  })

  it('anchors to the left edge in LTR and to the physical left (end) in RTL', async () => {
    const {getByTestId, unmountAsync} = await render(bar(['A', 'B']))
    layout(getByTestId as never, 300)
    expect(flat(getByTestId('u-underline-indicator')).left).toBe(0)
    await unmountAsync()

    jest.replaceProperty(I18nManager, 'isRTL', true)
    jest.replaceProperty(I18nManager, 'doLeftAndRightSwapInRTL', true)
    const rtl = await render(bar(['A', 'B']))
    layout(rtl.getByTestId as never, 300)
    const style = flat(rtl.getByTestId('u-underline-indicator'))
    expect(style.end).toBe(0)
    expect(style.left).toBeUndefined()
  })
})
