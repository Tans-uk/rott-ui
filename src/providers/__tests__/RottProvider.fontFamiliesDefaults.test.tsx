import React from 'react'

import {StyleSheet} from 'react-native'

import {Label} from '../../features/Label/components'
import {RottProvider} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
// A config that spreads defaultThemeConfig carries the identity font map.
jest.mock(
  'rott.config',
  () => ({config: {...jest.requireActual('../defaultThemeConfig').defaultThemeConfig}}),
  {virtual: true}
)

describe('fontFamilies: default-equal rott.config entries', () => {
  it('do not block the provider', async () => {
    const {getByText} = await renderAsync(
      <RottProvider config={{fontFamilies: {'Markpro-Bold': 'Inter-Bold'}} as any}>
        <Label fontFamily='Markpro-Bold'>bold</Label>
      </RottProvider>
    )

    expect(StyleSheet.flatten(getByText('bold').props.style).fontFamily).toBe('Inter-Bold')
  })
})
