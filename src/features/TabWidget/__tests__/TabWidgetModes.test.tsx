import React, {useEffect, useState} from 'react'

import {StyleSheet, Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {TabWidget} from '../components'
import {TabWidgetItem} from '../components/TabWidgetItem'
import {UnderlineBar} from '../components/UnderlineBar'
import {getSegmentColors} from '../utils'
import {loadTabView} from '../utils/loadTabView'

import {act, fireEvent} from '@testing-library/react-native'

import {withTiming} from 'react-native-reanimated'

const mockTabBar = jest.fn((_props: unknown): React.ReactNode => null)
// Latest props the mocked TabView received, so a test can simulate a swipe.
let mockTabViewProps: any
// Mirrors PagerViewAdapter.jumpTo + TabView.jumpToIndex: moves the pager, then reports the index
// only when it differs from navigationState.index.
const mockJumpTo = jest.fn((key: string) => {
  const {navigationState, onIndexChange} = mockTabViewProps
  const next = navigationState.routes.findIndex((route: {key: string}) => route.key === key)
  if (next !== navigationState.index) onIndexChange(next)
})

jest.mock('react-native-tab-view', () => ({
  ...jest.requireActual('react-native-tab-view'),
  TabView: (props: any) => {
    const {navigationState, renderScene, renderTabBar} = props
    const {View} = jest.requireActual('react-native')
    mockTabViewProps = props
    const sceneProps = {jumpTo: mockJumpTo, position: {}}

    return (
      <View>
        {renderTabBar({...sceneProps, navigationState, layout: {width: 100, height: 0}})}
        {renderScene({route: navigationState.routes[navigationState.index], ...sceneProps})}
      </View>
    )
  },
  TabBar: (props: unknown) => mockTabBar(props),
}))

// A fresh copy of the real loader per test (see beforeEach), so the warn-once flag starts clean
// without the production module exposing a test-only reset.
let mockRealLoader: typeof import('../utils/loadTabView')

jest.mock('../utils/loadTabView', () => ({
  ...jest.requireActual('../utils/loadTabView'),
  loadTabView: jest.fn(),
  warnTabViewMissing: () => mockRealLoader.warnTabViewMissing(),
}))

const mockedLoad = loadTabView as jest.Mock
const warning =
  'TabWidget: install react-native-tab-view (and react-native-pager-view) for swipeable pages. Falling back to plain tab switching.'

let mounts = 0
const CountingScene = () => {
  useEffect(() => {
    mounts += 1
  }, [])

  return <Text>Scene zero</Text>
}

const makeTabs = () => [<CountingScene key='a' />, <Text key='b'>Scene one</Text>]

/** Simulates a native swipe: PagerViewAdapter.onPageSelected through TabView.jumpToIndex. */
const swipeTo = (next: number) =>
  act(() => {
    if (next !== mockTabViewProps.navigationState.index) mockTabViewProps.onIndexChange(next)
  })

describe('TabWidget modes', () => {
  beforeEach(() => {
    mounts = 0
    mockTabBar.mockReset()
    mockTabBar.mockImplementation(() => null)
    mockJumpTo.mockClear()
    jest.restoreAllMocks()
    jest.isolateModules(() => {
      mockRealLoader = jest.requireActual('../utils/loadTabView')
    })
  })

  describe('pager mode', () => {
    beforeEach(() => mockedLoad.mockReturnValue(jest.requireMock('react-native-tab-view')))

    it('follows a controlled index', async () => {
      const el = (index: number) => (
        <TabWidget titles={['A', 'B']} tabs={makeTabs()} index={index} testID='p' />
      )
      const {getByText, rerenderAsync} = await render(el(0))
      expect(getByText('Scene zero')).toBeOnTheScreen()

      await rerenderAsync(el(1))
      expect(getByText('Scene one')).toBeOnTheScreen()
    })

    it('snaps a controlled pager back after a swipe the parent ignores', async () => {
      const onTabChange = jest.fn()
      const {getByText} = await render(
        <TabWidget titles={['A', 'B']} tabs={makeTabs()} index={0} onTabChange={onTabChange} />
      )

      swipeTo(1)

      expect(onTabChange).toHaveBeenCalledTimes(1)
      expect(onTabChange).toHaveBeenCalledWith(1)
      expect(mockJumpTo).toHaveBeenCalledTimes(1)
      expect(mockJumpTo).toHaveBeenCalledWith('0')
      expect(getByText('Scene zero')).toBeOnTheScreen()
    })

    it('does not snap back when the parent applies the swipe', async () => {
      const Parent = () => {
        const [index, setIndex] = useState(0)

        return (
          <TabWidget titles={['A', 'B']} tabs={makeTabs()} index={index} onTabChange={setIndex} />
        )
      }
      const {getByText} = await render(<Parent />)

      swipeTo(1)

      expect(getByText('Scene one')).toBeOnTheScreen()
      expect(mockJumpTo).not.toHaveBeenCalled()
    })

    it('does not jump after an uncontrolled swipe', async () => {
      const onTabChange = jest.fn()
      await render(<TabWidget titles={['A', 'B']} tabs={makeTabs()} onTabChange={onTabChange} />)

      swipeTo(1)

      expect(onTabChange).toHaveBeenCalledWith(1)
      expect(mockJumpTo).not.toHaveBeenCalled()
    })
  })

  describe('backward compatibility (package installed, no new props)', () => {
    beforeEach(() => mockedLoad.mockReturnValue(jest.requireMock('react-native-tab-view')))

    it('fires onTabChange on every tap, including a re-tap of the selected tab', async () => {
      // Render the real TabWidgetItem tab items so they can be pressed.
      mockTabBar.mockImplementation((props: any) => (
        <>
          {props.navigationState.routes.map((route: {key: string}) => (
            <React.Fragment key={route.key}>{props.renderTabBarItem({route})}</React.Fragment>
          ))}
        </>
      ))
      const onTabChange = jest.fn()
      const {getByText} = await render(
        <TabWidget titles={['A', 'B']} tabs={makeTabs()} onTabChange={onTabChange} />
      )

      fireEvent.press(getByText('B'))
      expect(onTabChange).toHaveBeenNthCalledWith(1, 1)
      expect(getByText('Scene one')).toBeOnTheScreen()

      fireEvent.press(getByText('B'))
      expect(onTabChange).toHaveBeenCalledTimes(2)
      expect(onTabChange).toHaveBeenNthCalledWith(2, 1)
    })

    it('follows a swipe when uncontrolled', async () => {
      const onTabChange = jest.fn()
      const {getByText} = await render(
        <TabWidget titles={['A', 'B']} tabs={makeTabs()} onTabChange={onTabChange} />
      )

      swipeTo(1)

      expect(onTabChange).toHaveBeenCalledTimes(1)
      expect(onTabChange).toHaveBeenCalledWith(1)
      expect(getByText('Scene one')).toBeOnTheScreen()
    })
  })

  describe('plain mode (package missing)', () => {
    beforeEach(() => mockedLoad.mockReturnValue(null))

    it('warns once across widgets and renders the underline bar', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})

      const {getByTestId} = await render(
        <>
          <TabWidget titles={['A', 'B']} tabs={makeTabs()} testID='one' />
          <TabWidget titles={['A', 'B']} tabs={makeTabs()} testID='two' />
        </>
      )

      // Unrelated one-off RN warnings (e.g. SafeAreaView) may also reach console.warn.
      const ours = warn.mock.calls.filter(([message]) => message === warning)
      expect(ours).toHaveLength(1)
      expect(getByTestId('one-underline')).toBeOnTheScreen()
    })

    it('keeps visited scenes mounted and hides inactive ones', async () => {
      const {getByTestId, queryByTestId, getByText} = await render(
        <TabWidget titles={['A', 'B']} tabs={makeTabs()} testID='t' />
      )
      expect(queryByTestId('t-scene-1')).toBeNull()

      fireEvent.press(getByTestId('t-tab-1'))
      expect(getByText('Scene one')).toBeOnTheScreen()

      fireEvent.press(getByTestId('t-tab-0'))
      expect(mounts).toBe(1)
      expect(getByTestId('t-scene-1', {includeHiddenElements: true})).toHaveStyle({display: 'none'})
      expect(getByTestId('t-scene-0')).toBeOnTheScreen()
    })

    it('does not notify on the selected tab or while disabled', async () => {
      const onTabChange = jest.fn()
      const {getByTestId, rerenderAsync} = await render(
        <TabWidget titles={['A', 'B']} tabs={makeTabs()} testID='t' onTabChange={onTabChange} />
      )
      fireEvent.press(getByTestId('t-tab-0'))
      expect(onTabChange).not.toHaveBeenCalled()

      await rerenderAsync(
        <TabWidget
          titles={['A', 'B']}
          tabs={makeTabs()}
          testID='t'
          onTabChange={onTabChange}
          disabled
        />
      )
      fireEvent.press(getByTestId('t-tab-1'))
      expect(onTabChange).not.toHaveBeenCalled()
    })

    it('places the underline at the initial tab without animating, then animates', async () => {
      ;(withTiming as jest.Mock).mockClear()
      const {getByTestId} = await render(
        <TabWidget titles={['A', 'B', 'C']} tabs={makeTabs()} defaultIndex={2} testID='t' />
      )

      fireEvent(getByTestId('t-underline'), 'layout', {
        nativeEvent: {layout: {x: 0, y: 0, width: 300, height: 56}},
      })
      expect(withTiming).not.toHaveBeenCalled()

      fireEvent.press(getByTestId('t-tab-0'))
      expect(withTiming).toHaveBeenCalledWith(0, {duration: 200})
    })

    it('TabWidgetItem throws a clear error without the package', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => {})
      const tabBarProps = {
        navigationState: {index: 0, routes: [{key: '0', title: 'A'}]},
        jumpTo: () => {},
        position: {},
        layout: {width: 100, height: 0},
      } as any

      await expect(
        render(<TabWidgetItem routesLength={1} tabBarOnChange={() => {}} {...tabBarProps} />)
      ).rejects.toThrow(
        'TabWidgetItem requires react-native-tab-view. Install it, or render TabWidget instead.'
      )
    })

    it('renders only the bar without tabs', async () => {
      const {getByTestId, queryByTestId} = await render(
        <TabWidget titles={['A', 'B']} pager={false} testID='t' />
      )
      expect(getByTestId('t-underline')).toBeOnTheScreen()
      expect(queryByTestId('t-scene-0')).toBeNull()
    })

    it('exposes tablist and tab roles with selected state', async () => {
      const {getByTestId} = await render(<TabWidget titles={['A', 'B']} pager={false} testID='t' />)
      expect(getByTestId('t-underline').props.accessibilityRole).toBe('tablist')
      expect(getByTestId('t-tab-0').props.accessibilityRole).toBe('tab')
      expect(getByTestId('t-tab-0').props.accessibilityState).toEqual({
        selected: true,
        disabled: false,
      })
      expect(getByTestId('t-tab-1').props.accessibilityState.selected).toBe(false)
    })
  })

  describe('segmented variant', () => {
    it('renders the segmented bar above pager scenes without a TabBar', async () => {
      mockedLoad.mockReturnValue(jest.requireMock('react-native-tab-view'))
      const onTabChange = jest.fn()
      const {getByTestId, getByText, queryByTestId} = await render(
        <TabWidget
          titles={['A', 'B']}
          tabs={makeTabs()}
          variant='segmented'
          testID='s'
          onTabChange={onTabChange}
        />
      )
      expect(getByTestId('s-segmented')).toBeOnTheScreen()
      expect(queryByTestId('s-underline')).toBeNull()
      expect(getByText('Scene zero')).toBeOnTheScreen()

      fireEvent.press(getByTestId('s-segment-1'))
      expect(onTabChange).toHaveBeenCalledWith(1)
      expect(getByText('Scene one')).toBeOnTheScreen()
      expect(mockTabBar).not.toHaveBeenCalled()
    })

    it('renders only the bar, without a warning, when there are no tabs', async () => {
      mockedLoad.mockReturnValue(jest.requireMock('react-native-tab-view'))
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
      const {getByTestId, queryByTestId} = await render(
        <TabWidget titles={['A', 'B']} variant='segmented' testID='s' />
      )
      expect(getByTestId('s-segmented')).toBeOnTheScreen()
      expect(queryByTestId('s-scene-0')).toBeNull()
      expect(mockTabBar).not.toHaveBeenCalled()
      expect(warn.mock.calls.filter(([message]) => message === warning)).toHaveLength(0)
    })

    it('treats an empty tabs array as no tabs: plain mode without a warning', async () => {
      mockedLoad.mockReturnValue(null)
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
      const {getByTestId, queryByTestId} = await render(
        <TabWidget titles={['A', 'B']} tabs={[]} variant='segmented' testID='s' />
      )
      expect(getByTestId('s-segmented')).toBeOnTheScreen()
      expect(queryByTestId('s-scene-0')).toBeNull()
      expect(warn.mock.calls.filter(([message]) => message === warning)).toHaveLength(0)
    })

    it('ignores appearance for the underline variant', async () => {
      mockedLoad.mockReturnValue(jest.requireMock('react-native-tab-view'))
      const {queryByTestId} = await render(
        <TabWidget titles={['A', 'B']} tabs={makeTabs()} appearance='solid' testID='u' />
      )
      expect(mockTabBar).toHaveBeenCalled()
      expect(queryByTestId('u-segmented')).toBeNull()
    })

    it('defaults to outline and neutral', async () => {
      mockedLoad.mockReturnValue(null)
      const {getByTestId} = await render(
        <TabWidget titles={['A', 'B']} variant='segmented' pager={false} testID='s' />
      )
      for (let i = 0; i < 2; i += 1) {
        fireEvent(getByTestId(`s-segment-${i}`), 'layout', {
          nativeEvent: {layout: {x: i * 100, y: 0, width: 100, height: 44}},
        })
      }
      const colors = getSegmentColors({appearance: 'outline', tone: 'neutral'})
      const style = StyleSheet.flatten(getByTestId('s-segment-indicator').props.style)
      expect(style.backgroundColor).toBe(colors.indicator)
    })
  })

  it('matches the plain underline bar snapshot', async () => {
    const {toJSON} = await render(
      <UnderlineBar testID='bar' titles={['One', 'Two', 'Three']} index={0} onSelect={() => {}} />
    )
    expect(toJSON()).toMatchSnapshot()
  })
})
