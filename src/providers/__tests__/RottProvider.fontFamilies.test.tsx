import React from 'react'

import {StyleSheet} from 'react-native'

import {Label} from '../../features/Label/components'
import {RottProvider} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

describe('fontFamilies through RottProvider', () => {
  it('maps per key and leaves other keys at their own name', async () => {
    const {getByText} = await renderAsync(
      <RottProvider config={{fontFamilies: {'Markpro-Bold': 'Inter-Bold'}} as any}>
        <Label fontFamily='Markpro-Bold'>bold</Label>
        <Label fontFamily='Markpro-Light'>light</Label>
      </RottProvider>
    )

    expect(StyleSheet.flatten(getByText('bold').props.style).fontFamily).toBe('Inter-Bold')
    expect(StyleSheet.flatten(getByText('light').props.style).fontFamily).toBe('Markpro-Light')
  })

  it('does not keep a mapping from an earlier render', async () => {
    const {rerenderAsync, getByText} = await renderAsync(
      <RottProvider config={{fontFamilies: {'Markpro-Bold': 'Inter-Bold'}} as any}>
        <Label fontFamily='Markpro-Bold'>bold</Label>
      </RottProvider>
    )
    await rerenderAsync(
      <RottProvider config={{tones: {}}}>
        <Label fontFamily='Markpro-Bold'>bold</Label>
      </RottProvider>
    )

    expect(StyleSheet.flatten(getByText('bold').props.style).fontFamily).toBe('Markpro-Bold')
  })
})
