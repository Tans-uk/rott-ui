import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {ButtonGroup} from '../components'

describe('ButtonGroup -> Custom Component', () => {
  const testIDs = {
    logoImageTestId: 'image-test-id',
  }

  it('matches the button group snapshot', async () => {
    const rendered = await render(
      <ButtonGroup
        sticky
        buttons={[
          {text: 'Button 1', variant: 'primary'},
          {text: 'Button 2', variant: 'secondary-outline'},
        ]}
        image={{
          name: 'rott-happy',
          width: 60,
          height: 40,
        }}
      />
    )

    expect(rendered).toMatchSnapshot()
  })

  it('shows the image it is given', async () => {
    const {logoImageTestId} = testIDs
    const {getByTestId} = await render(
      <ButtonGroup
        buttons={[{text: 'Button 1', variant: 'primary'}]}
        image={{name: 'rott-happy', width: 60, height: 40}}
      />
    )

    const logoImage = getByTestId(logoImageTestId)

    expect(logoImage).toBeOnTheScreen()
    expect(logoImage).toHaveProp('width', 60)
    expect(logoImage).toHaveProp('height', 40)
    expect(JSON.stringify(logoImage.props.source)).toContain('rott-happy')
  })

  it('shows no image when none is given', async () => {
    const {logoImageTestId} = testIDs
    const {queryByTestId} = await render(
      <ButtonGroup buttons={[{text: 'Button 1', variant: 'primary'}]} />
    )

    expect(queryByTestId(logoImageTestId)).toBeNull()
  })
})
