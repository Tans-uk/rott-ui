import React from 'react'

import {StyleSheet} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {resetPosture, setPosture} from '../../../layout/__fixtures__/postures'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {TabWidgetItem} from '../components/TabWidgetItem'

// The real TabBar renders its tabs in a list; here only the tabs themselves matter.
jest.mock('react-native-tab-view', () => ({
  ...jest.requireActual('react-native-tab-view'),
  TabBar: ({navigationState, renderTabBarItem}: any) =>
    navigationState.routes.map((route: {key: string}) => {
      const {Fragment} = jest.requireActual('react')

      return <Fragment key={route.key}>{renderTabBarItem({route})}</Fragment>
    }),
}))

const titles = ['One', 'Two', 'Three']

const renderTabs = (layoutWidth: number) => {
  const props = {
    navigationState: {index: 0, routes: titles.map((title, key) => ({key: String(key), title}))},
    jumpTo: () => {},
    position: {},
    layout: {width: layoutWidth, height: 600},
  } as any

  return render(<TabWidgetItem routesLength={3} tabBarOnChange={() => {}} {...props} />)
}

const tabWidths = async (layoutWidth: number) => {
  const view = await renderTabs(layoutWidth)

  return titles.map((title) => {
    let node = view.getByText(title)
    while (StyleSheet.flatten(node.props.style)?.width === undefined) node = node.parent!

    return StyleSheet.flatten(node.props.style).width
  })
}

afterEach(async () => {
  await act(async () => resetPosture())
})

describe('the width of a tab', () => {
  it('is a share of the tab bar on a Duo, not of the window', async () => {
    setPosture('closed')

    expect(await tabWidths(382)).toEqual([382 / 3, 382 / 3, 382 / 3])
  })

  it('is a share of the window on a Duo until the tab bar is measured', async () => {
    setPosture('closed')
    const share = display.percentage(100 / 3)

    expect(share).toBeGreaterThan(382 / 3)
    expect(await tabWidths(0)).toEqual([share, share, share])
  })

  it.each([0, 200, 382])('is a share of the window elsewhere, with a bar of %s', async (width) => {
    setPosture('plainPhone')
    const share = display.percentage(100 / 3)

    expect(share).not.toBe(width / 3)
    expect(await tabWidths(width)).toEqual([share, share, share])
  })
})

describe('the title of a tab, with a large system text size', () => {
  afterEach(() => jest.restoreAllMocks())

  it('grows up to 1.3 times', async () => {
    const {getByText} = await renderTabs(382)

    expect(getByText('One').props.maxFontSizeMultiplier).toBe(1.3)
  })

  it('grows without a limit when the setting is 0', async () => {
    jest.replaceProperty(themeConfig.layout!, 'barMaxFontSizeMultiplier', 0)
    const {getByText} = await renderTabs(382)

    expect(getByText('One').props.maxFontSizeMultiplier).toBe(0)
  })
})
