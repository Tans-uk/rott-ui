import React, {useEffect} from 'react'

import {Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {TabWidget} from '../components'
import {UnderlineBar} from '../components/UnderlineBar'
import {loadTabView, resetTabViewWarningForTests} from '../utils/loadTabView'

import {fireEvent} from '@testing-library/react-native'

jest.mock('react-native-tab-view', () => ({
  ...jest.requireActual('react-native-tab-view'),
  TabView: ({navigationState, renderScene}: any) =>
    renderScene({
      route: navigationState.routes[navigationState.index],
      jumpTo: () => {},
      position: {},
    }),
  TabBar: () => null,
}))

jest.mock('../utils/loadTabView', () => ({
  ...jest.requireActual('../utils/loadTabView'),
  loadTabView: jest.fn(),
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

describe('TabWidget modes', () => {
  beforeEach(() => {
    mounts = 0
    jest.restoreAllMocks()
    resetTabViewWarningForTests()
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

  it('matches the plain underline bar snapshot', async () => {
    const {toJSON} = await render(
      <UnderlineBar testID='bar' titles={['One', 'Two', 'Three']} index={0} onSelect={() => {}} />
    )
    expect(toJSON()).toMatchSnapshot()
  })
})
