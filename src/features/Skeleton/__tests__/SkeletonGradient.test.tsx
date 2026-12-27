import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {SkeletonGradient} from '../components/SkeletonGradient'

import Svg from 'react-native-svg'

describe('SkeletonGradient', () => {
  // On its own Svg cuts 65.9 to 65, and a strip along the edge stays free. A bigger one would show
  // the end of the gradient beside a skeleton at rest.
  it('has the size it is given, also when that is not a whole number', async () => {
    const {UNSAFE_getByType} = await render(
      <SkeletonGradient width={65.9} height={14.1} colors={['red', 'blue']} />
    )
    let view = UNSAFE_getByType(Svg)
    while (typeof view.type !== 'string') view = view.children[0] as typeof view
    const {width, maxWidth, height, maxHeight} = StyleSheet.flatten(view.props.style)

    expect(Math.min(width, maxWidth)).toBe(65.9)
    expect(Math.min(height, maxHeight)).toBe(14.1)
  })

  it.each<[string, number, number, string[]]>([
    ['without a colour', 80, 16, []],
    ['without a colour it can read', 80, 16, ['no-colour']],
    ['without a width', 0, 16, ['red']],
    ['without a height', 80, 0, ['red']],
  ])('draws nothing %s', async (_title, width, height, colors) => {
    const {UNSAFE_queryByType} = await render(
      <SkeletonGradient width={width} height={height} colors={colors} />
    )

    expect(UNSAFE_queryByType(Svg)).toBeNull()
  })
})
