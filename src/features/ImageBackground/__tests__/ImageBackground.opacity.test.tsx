import React from 'react'

import {ImageBackground as RNImageBackground, StyleSheet, Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {ImageBackground} from '../components'

const source = {uri: 'picture.png'}

/** The props React Native's ImageBackground receives from ours. */
const nativeProps = async (props: Partial<React.ComponentProps<typeof ImageBackground>>) => {
  const {UNSAFE_getByType} = await render(
    <ImageBackground source={source} {...props}>
      <Text>Over the picture</Text>
    </ImageBackground>
  )

  return UNSAFE_getByType(RNImageBackground).props
}

describe('ImageBackground opacity', () => {
  it('hands the prop on to React Native as it is', async () => {
    expect((await nativeProps({opacity: 0.5})).opacity).toBe(0.5)
  })

  it('puts no opacity from the prop on the container style', async () => {
    expect(StyleSheet.flatten((await nativeProps({opacity: 0.5})).style)?.opacity).toBeUndefined()
  })

  it('leaves an opacity in style on the container', async () => {
    const props = await nativeProps({opacity: 0.5, style: {opacity: 0.8}})

    expect(StyleSheet.flatten(props.style)?.opacity).toBe(0.8)
  })
})
