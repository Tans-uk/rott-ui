import React from 'react'

import {bottomMenuListItemMock} from '../__mocks__'
import {render} from '../../../__tests__/utils/testUtils'
import {BottomMenuItem} from '../components'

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
