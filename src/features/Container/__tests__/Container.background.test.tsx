import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {defaultThemeConfig} from '../../../providers/defaultThemeConfig'
import {Container} from '../components'

const background = async (props: React.ComponentProps<typeof Container>) => {
  const {getByTestId} = await render(<Container testID='container' {...props} />)
  const node = getByTestId('container')

  return {content: StyleSheet.flatten(node.props.contentContainerStyle)?.backgroundColor}
}

describe('Container backgroundColor', () => {
  it('paints a theme colour name', async () => {
    const {content} = await background({backgroundColor: 'grey-900'})

    expect(content).toBe(defaultThemeConfig.colors['grey-900'])
  })

  it('passes a literal colour through', async () => {
    const {content} = await background({backgroundColor: '#123456'})

    expect(content).toBe('#123456')
  })

  it('keeps grey-800 when none is given', async () => {
    const {content} = await background({})

    expect(content).toBe(defaultThemeConfig.colors['grey-800'])
  })

  it('keeps grey-800 when null is given, as JavaScript can', async () => {
    const {content} = await background({backgroundColor: null as unknown as string})

    expect(content).toBe(defaultThemeConfig.colors['grey-800'])
  })
})
