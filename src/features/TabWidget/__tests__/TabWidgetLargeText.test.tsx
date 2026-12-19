import React from 'react'

import {fitLabel, setFontScale} from '../../../__tests__/utils/fontScale'
import {render} from '../../../__tests__/utils/testUtils'
import {SegmentedBar} from '../components/SegmentedBar'
import {TabWidgetItem} from '../components/TabWidgetItem'
import {UnderlineBar} from '../components/UnderlineBar'

// The pager bar draws each tab through renderTabBarItem; the stub calls it for every route.
jest.mock('react-native-tab-view', () => ({
  ...jest.requireActual('react-native-tab-view'),
  TabBar: (props: any) => {
    const {View} = jest.requireActual('react-native')

    return (
      <View>
        {props.navigationState.routes.map((route: {key: string}) => (
          <View key={route.key}>{props.renderTabBarItem({route})}</View>
        ))}
      </View>
    )
  },
}))

const TITLES = ['Today', 'Incoming', 'Pending (3)']

const bars: [string, () => React.ReactElement][] = [
  [
    'the underline bar',
    () => <UnderlineBar testID='u' titles={TITLES} index={0} onSelect={() => {}} />,
  ],
  [
    'the segmented bar',
    () => <SegmentedBar testID='s' titles={TITLES} index={0} onSelect={() => {}} />,
  ],
  [
    'the pager bar',
    () => (
      <TabWidgetItem
        routesLength={TITLES.length}
        tabBarOnChange={() => {}}
        navigationState={{
          index: 0,
          routes: TITLES.map((title, i) => ({key: String(i), title})),
        }}
        {...({} as any)}
      />
    ),
  ],
]

describe('TabWidget -> larger system text size', () => {
  afterEach(async () => {
    await setFontScale(1)
  })

  it.each(bars)('keeps plain one-line tab titles at the default size on %s', async (_, bar) => {
    const {getByText} = await render(bar())

    for (const title of TITLES) {
      expect(getByText(title).props.numberOfLines).toBe(1)
      expect(getByText(title).props.adjustsFontSizeToFit).toBeUndefined()
      expect(getByText(title).props.minimumFontScale).toBeUndefined()
    }
  })

  it.each(bars)(
    'shrinks a tab title that fits its tab at the normal text size on %s',
    async (_, bar) => {
      await setFontScale(2)
      const view = await render(bar())

      for (const title of TITLES) {
        const label = fitLabel(view, title, {natural: 60, drawn: 100})
        expect(label.props.numberOfLines).toBe(1)
        expect(label.props.adjustsFontSizeToFit).toBe(true)
        expect(label.props.minimumFontScale).toBe(0.5)
        expect(label).toHaveStyle({fontSize: 12})
      }
    }
  )

  it.each(bars)(
    'keeps the "..." of a tab title too wide even at the normal text size on %s',
    async (_, bar) => {
      await setFontScale(2)
      const view = await render(bar())
      const label = fitLabel(view, 'Pending (3)', {natural: 110, drawn: 100})

      expect(label.props.numberOfLines).toBe(1)
      expect(label.props.adjustsFontSizeToFit).toBeUndefined()
    }
  )
})
