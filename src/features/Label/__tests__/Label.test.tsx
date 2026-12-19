import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {Label} from '../components'

describe('Label -> text prop', () => {
  it('renders the text prop when no children are passed', async () => {
    const {getByText} = await render(<Label text='Görünür' />)

    expect(getByText('Görünür')).toBeTruthy()
  })

  it('renders children when both text and children are passed', async () => {
    const {getByText, queryByText} = await render(<Label text='FromText'>FromChildren</Label>)

    expect(getByText('FromChildren')).toBeTruthy()
    expect(queryByText('FromText')).toBeNull()
  })

  it('renders children when no text prop is passed', async () => {
    const {getByText} = await render(<Label>OnlyChildren</Label>)

    expect(getByText('OnlyChildren')).toBeTruthy()
  })
})

describe('Label -> flex (deprecated)', () => {
  // `flex` never reached the style: it is pinned here so that a change is a decision, not an
  // accident, since applying it would change the layout of every Label.
  it('draws the same style whatever flex is given, and no flex at all', async () => {
    const {getByText} = await render(
      <>
        <Label flex={0}>Zero</Label>
        <Label flex={1}>One</Label>
        <Label>None</Label>
      </>
    )
    const [zero, one, none] = ['Zero', 'One', 'None'].map((text) => getByText(text).props.style)

    expect(zero).toEqual(one)
    expect(zero).toEqual(none)
    expect(zero).not.toHaveProperty('flex')
  })

  it('still takes flex through style', async () => {
    const styled = {flex: 1}
    const {getByText} = await render(<Label style={styled}>Styled</Label>)

    expect(getByText('Styled').props.style).toHaveProperty('flex', 1)
  })
})
