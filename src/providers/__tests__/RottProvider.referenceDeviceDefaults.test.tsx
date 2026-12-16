import React from 'react'

import display from '../../utils/display'
import {RottProvider} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
// A config that spreads defaultThemeConfig carries the built-in reference device.
jest.mock(
  'rott.config',
  () => ({config: {...jest.requireActual('../defaultThemeConfig').defaultThemeConfig}}),
  {virtual: true}
)

describe('referenceDevice: default-equal rott.config value', () => {
  it('does not block the provider', async () => {
    await renderAsync(<RottProvider config={{referenceDevice: {width: 500, height: 1000}}} />)

    expect(display.setWidth(100)).toBe(500)
    expect(display.setHeight(100)).toBe(1000)
  })
})
