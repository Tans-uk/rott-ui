import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {display} from '../../../utils'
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

  it.each([{row: true}, {row: false}])(
    'gives equal buttons equal shares and a height to count, row: $row',
    async ({row}) => {
      const {getByTestId} = await render(
        <ButtonGroup
          row={row}
          buttons={[
            {testID: 'save', text: 'Save'},
            {testID: 'cancel', text: 'Cancel'},
          ]}
        />
      )
      const shareOf = (id: string) => {
        const {flex, flexBasis, flexShrink} = StyleSheet.flatten(getByTestId(id).props.style)

        return {flex, flexBasis, flexShrink}
      }

      expect(shareOf('save')).toEqual({flex: 1, flexBasis: display.px(56), flexShrink: 1})
      expect(shareOf('cancel')).toEqual(shareOf('save'))
    }
  )

  it('shows no image when none is given', async () => {
    const {logoImageTestId} = testIDs
    const {queryByTestId} = await render(
      <ButtonGroup buttons={[{text: 'Button 1', variant: 'primary'}]} />
    )

    expect(queryByTestId(logoImageTestId)).toBeNull()
  })
})
