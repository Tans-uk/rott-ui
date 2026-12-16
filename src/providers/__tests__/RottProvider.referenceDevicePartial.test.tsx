import React from 'react'

import display from '../../utils/display'
import {RottProvider} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
// Only the width differs from the built-in default; the height equals it.
jest.mock('rott.config', () => ({config: {referenceDevice: {width: 400, height: 844}}}), {
  virtual: true,
})

describe('referenceDevice: precedence is per field', () => {
  it('rott.config wins the width, the provider keeps the height', async () => {
    await renderAsync(<RottProvider config={{referenceDevice: {width: 500, height: 1000}}} />)

    expect(display.setWidth(100)).toBe(400)
    expect(display.setHeight(100)).toBe(1000)
  })
})
