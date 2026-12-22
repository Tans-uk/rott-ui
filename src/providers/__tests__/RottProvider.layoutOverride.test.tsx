import React from 'react'

import {RottProvider, themeConfig} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {layout: {sideBar: 'off'}}}), {virtual: true})

describe('RottProvider layout: differing rott.config value', () => {
  it('beats the provider', async () => {
    await renderAsync(<RottProvider config={{layout: {sideBar: 'auto'}}} />)

    expect(themeConfig.layout).toEqual({sideBar: 'off', barMaxFontSizeMultiplier: 1.3})
  })

  it('does not block a field that only the provider sets', async () => {
    await renderAsync(<RottProvider config={{layout: {barMaxFontSizeMultiplier: 0}}} />)

    expect(themeConfig.layout).toEqual({sideBar: 'off', barMaxFontSizeMultiplier: 0})
  })
})
