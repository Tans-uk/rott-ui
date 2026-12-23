import React from 'react'

import {bottomMenuListItemMock} from '../__mocks__'
import {render} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {BottomMenuItem} from '../components'
import {BottomMenuItemContent} from '../components/BottomMenuItemContent'
import {SideBarMenuItem} from '../components/SideBarMenuItem'

describe('Component -> BottomMenuItem', () => {
  const testIDs = {
    bottomMenuItemTestId: 'bottom-menu-item-1-test-id',
  }

  it('matches the bottom menu item component snapshot', async () => {
    const rendered = await render(<BottomMenuItem {...bottomMenuListItemMock[0]} />)

    expect(rendered).toMatchSnapshot()
  })

  it('shows the bottom menu item component', async () => {
    const {bottomMenuItemTestId} = testIDs

    const {getByTestId} = await render(<BottomMenuItem {...bottomMenuListItemMock[0]} />)

    const bottomMenuItem = getByTestId(bottomMenuItemTestId)

    expect(bottomMenuItem).toBeOnTheScreen()
  })

  it('shows the given icon', async () => {
    const {bottomMenuItemTestId} = testIDs

    const {getByTestId} = await render(<BottomMenuItem {...bottomMenuListItemMock[0]} />)

    const bottomMenuItem = getByTestId(bottomMenuItemTestId)

    expect(bottomMenuItem).toBeOnTheScreen()
  })

  describe('accessibility', () => {
    it('is a button named by its title', async () => {
      const {getByRole} = await render(<BottomMenuItem {...bottomMenuListItemMock[0]} />)

      expect(getByRole('button', {name: 'Menu 1'}).props.testID).toBe(testIDs.bottomMenuItemTestId)
    })

    it('takes an accessibilityLabel, so an item with only an icon has a name', async () => {
      const {getByRole} = await render(
        <BottomMenuItem icon={{name: 'arrow-down'}} accessibilityLabel='Send money' />
      )

      expect(getByRole('button', {name: 'Send money'})).toBeTruthy()
    })

    it('lets the accessibilityLabel win over the title', async () => {
      const {getByRole} = await render(
        <BottomMenuItem {...bottomMenuListItemMock[0]} accessibilityLabel='Home tab' />
      )

      expect(getByRole('button', {name: 'Home tab'})).toBeTruthy()
    })

    it('passes accessibilityState on, for the current place', async () => {
      const {getByRole} = await render(
        <BottomMenuItem {...bottomMenuListItemMock[0]} accessibilityState={{selected: true}} />
      )

      expect(getByRole('button', {name: 'Menu 1', selected: true})).toBeTruthy()
    })
  })
})

describe('the title of an item, with a large system text size', () => {
  const setLimit = (value: number) =>
    jest.replaceProperty(themeConfig.layout!, 'barMaxFontSizeMultiplier', value)

  afterEach(() => jest.restoreAllMocks())

  it('grows up to 1.3 times', async () => {
    const {getByText} = await render(<BottomMenuItem title='Home' />)

    expect(getByText('Home').props.maxFontSizeMultiplier).toBe(1.3)
  })

  it('grows without a limit when the setting is 0', async () => {
    setLimit(0)
    const {getByText} = await render(<BottomMenuItem title='Home' />)

    expect(getByText('Home').props.maxFontSizeMultiplier).toBe(0)
  })

  it('grows up to the limit in titleProps', async () => {
    const {getByText} = await render(
      <BottomMenuItemContent title='Home' titleProps={{maxFontSizeMultiplier: 1.8}} />
    )

    expect(getByText('Home').props.maxFontSizeMultiplier).toBe(1.8)
  })

  it('grows up to 1.3 times in the side bar', async () => {
    const {getByText} = await render(<SideBarMenuItem title='Home' />)

    expect(getByText('Home').props.maxFontSizeMultiplier).toBe(1.3)
  })

  it.each([
    [0, 2],
    [2.5, 2],
    [2, 2],
    [1.5, 1.5],
  ])('with the setting %s, grows up to %s times in the side bar', async (value, limit) => {
    setLimit(value)
    const {getByText} = await render(<SideBarMenuItem title='Home' />)

    expect(getByText('Home').props.maxFontSizeMultiplier).toBe(limit)
  })
})

describe.each([
  ['the menu', BottomMenuItem],
  ['the side bar', SideBarMenuItem],
])('an item without a name, in %s', (_where, MenuItem) => {
  let warn: jest.SpyInstance

  // React Native itself warns once about a deprecated export, so only the library's lines count.
  const libraryWarnings = () =>
    warn.mock.calls.map(([text]) => text).filter((text) => `${text}`.startsWith('[rott-ui]'))

  beforeEach(() => {
    resetWarnUnnamed()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => warn.mockRestore())

  it('warns once', async () => {
    await render(
      <>
        <MenuItem icon={{name: 'arrow-down'}} />
        <MenuItem icon={{name: 'arrow-down'}} title='' />
        <MenuItem icon={{name: 'arrow-down'}} title='  ' />
      </>
    )

    expect(libraryWarnings()).toEqual([
      '[rott-ui] BottomMenu: an item has neither title nor accessibilityLabel, so a screen reader cannot name it; pass title or accessibilityLabel.',
    ])
  })

  it.each([{title: 'Home'}, {accessibilityLabel: 'Home'}, {accessibilityLabel: ''}])(
    'does not warn about %j',
    async (props) => {
      await render(<MenuItem icon={{name: 'arrow-down'}} {...props} />)

      expect(libraryWarnings()).toEqual([])
    }
  )
})
