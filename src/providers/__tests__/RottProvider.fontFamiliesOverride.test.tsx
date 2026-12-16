import React from 'react'

import {StyleSheet} from 'react-native'

import {Label} from '../../features/Label/components'
import {RottProvider} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {fontFamilies: {bold: 'Roboto-Bold'}}}), {
  virtual: true,
})

describe('fontFamilies: differing rott.config entry', () => {
  it('applies without provider config', async () => {
    const {getByText} = await renderAsync(
      <RottProvider>
        <Label fontFamily='bold'>bold</Label>
      </RottProvider>
    )

    expect(StyleSheet.flatten(getByText('bold').props.style).fontFamily).toBe('Roboto-Bold')
  })

  it('beats the provider for that key only', async () => {
    const {getByText} = await renderAsync(
      <RottProvider config={{fontFamilies: {bold: 'Inter-Bold', light: 'Inter-Light'}} as any}>
        <Label fontFamily='bold'>bold</Label>
        <Label fontFamily='light'>light</Label>
      </RottProvider>
    )

    expect(StyleSheet.flatten(getByText('bold').props.style).fontFamily).toBe('Roboto-Bold')
    expect(StyleSheet.flatten(getByText('light').props.style).fontFamily).toBe('Inter-Light')
  })
})
