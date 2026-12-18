import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {ImageBackground} from '../components'

const source = {uri: 'picture.png'}

/** The view that holds the picture and the children: what the opacity fades. */
const holder = async (props: Partial<React.ComponentProps<typeof ImageBackground>>) => {
  const {getByText} = await render(
    <ImageBackground source={source} {...props}>
      <Text>Over the picture</Text>
    </ImageBackground>
  )

  return StyleSheet.flatten(getByText('Over the picture').parent?.parent?.props.style)
}

describe('ImageBackground opacity', () => {
  it('fades the picture and its children together', async () => {
    expect((await holder({opacity: 0.5}))?.opacity).toBe(0.5)
  })

  it('leaves them opaque without it', async () => {
    expect((await holder({}))?.opacity).toBeUndefined()
  })

  it('gives way to an opacity in style', async () => {
    expect((await holder({opacity: 0.5, style: {opacity: 0.8}}))?.opacity).toBe(0.8)
  })
})
