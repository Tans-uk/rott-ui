import React from 'react'

import {RottProvider, themeConfig} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
// The values a config gets when it spreads `...defaultThemeConfig`.
jest.mock(
  'rott.config',
  () => ({config: {layout: {sideBar: 'auto', barMaxFontSizeMultiplier: 1.3}}}),
  {virtual: true}
)

describe('RottProvider layout config', () => {
  it('populates layout without provider config', async () => {
    await renderAsync(<RottProvider />)

    expect(themeConfig.layout).toEqual({sideBar: 'auto', barMaxFontSizeMultiplier: 1.3})
  })

  it('takes the provider value; a rott.config value equal to the default does not block it', async () => {
    const {rerenderAsync} = await renderAsync(<RottProvider config={{layout: {sideBar: 'off'}}} />)
    expect(themeConfig.layout).toEqual({sideBar: 'off', barMaxFontSizeMultiplier: 1.3})

    await rerenderAsync(<RottProvider config={{tones: {}}} />)
    expect(themeConfig.layout).toEqual({sideBar: 'auto', barMaxFontSizeMultiplier: 1.3})
  })

  it('takes barMaxFontSizeMultiplier alone and keeps sideBar', async () => {
    await renderAsync(<RottProvider config={{layout: {barMaxFontSizeMultiplier: 1.5}}} />)

    expect(themeConfig.layout).toEqual({sideBar: 'auto', barMaxFontSizeMultiplier: 1.5})
  })
})
