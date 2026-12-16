import React from 'react'

import display from '../../utils/display'
import {RottProvider, themeConfig} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {referenceDevice: {width: 400, height: 900}}}), {
  virtual: true,
})

describe('referenceDevice: differing rott.config value', () => {
  it('applies without provider config', async () => {
    await renderAsync(<RottProvider />)

    expect(display.setWidth(100)).toBe(400)
    expect(display.setHeight(100)).toBe(900)
  })

  it('beats the provider', async () => {
    await renderAsync(<RottProvider config={{referenceDevice: {width: 500, height: 1000}}} />)

    expect(themeConfig.referenceDevice).toEqual({width: 400, height: 900})
    expect(display.setWidth(100)).toBe(400)
    expect(display.setHeight(100)).toBe(900)
  })
})
