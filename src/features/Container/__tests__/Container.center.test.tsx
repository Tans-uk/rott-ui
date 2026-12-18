import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {Container} from '../components'

const layout = async (props: React.ComponentProps<typeof Container>) => {
  const {getByTestId} = await render(<Container testID='container' {...props} />)
  const style = StyleSheet.flatten(getByTestId('container').props.contentContainerStyle)

  return {alignItems: style?.alignItems, justifyContent: style?.justifyContent}
}

describe('Container center', () => {
  it('centres its children both ways', async () => {
    expect(await layout({center: true})).toEqual({
      alignItems: 'center',
      justifyContent: 'center',
    })
  })

  it('leaves the layout alone without it', async () => {
    expect(await layout({})).toEqual({alignItems: undefined, justifyContent: undefined})
  })

  it('gives way to an alignment prop given with it', async () => {
    expect(await layout({center: true, alignItemsFlexStart: true})).toEqual({
      alignItems: 'flex-start',
      justifyContent: 'center',
    })
  })
})
