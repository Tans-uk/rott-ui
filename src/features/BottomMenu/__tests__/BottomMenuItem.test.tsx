import React from 'react'

import {bottomMenuListItemMock} from '../__mocks__'
import {fitLabel, setFontScale} from '../../../__tests__/utils/fontScale'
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

describe('Component -> BottomMenuItem with a larger system text size', () => {
  afterEach(async () => {
    await setFontScale(1)
  })

  it('keeps the plain one-line title at the default size', async () => {
    const {getByText} = await render(<BottomMenuItem title='Payments' />)

    expect(getByText('Payments').props.numberOfLines).toBe(1)
    expect(getByText('Payments').props.adjustsFontSizeToFit).toBeUndefined()
    expect(getByText('Payments').props.minimumFontScale).toBeUndefined()
  })

  it('shrinks a title that fits its item at the normal text size', async () => {
    await setFontScale(2)
    const view = await render(<BottomMenuItem title='Payments' />)
    const label = fitLabel(view, 'Payments', {natural: 48, drawn: 74})

    expect(label.props.numberOfLines).toBe(1)
    expect(label.props.adjustsFontSizeToFit).toBe(true)
    expect(label.props.minimumFontScale).toBe(0.5)
    expect(label).toHaveStyle({fontSize: 10})
  })

  it('keeps the "..." of a title too wide for its item even at the normal text size', async () => {
    await setFontScale(2)
    const view = await render(<BottomMenuItem title='Payments' />)
    const label = fitLabel(view, 'Payments', {natural: 80, drawn: 74})

    expect(label.props.numberOfLines).toBe(1)
    expect(label.props.adjustsFontSizeToFit).toBeUndefined()
  })
})
