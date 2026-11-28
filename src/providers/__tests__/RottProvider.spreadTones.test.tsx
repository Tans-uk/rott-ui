import React from 'react'

import {defaultThemeConfig} from '../defaultThemeConfig'

// The global providers mock swaps themeConfig for a static copy; this file needs the live one.
jest.unmock('../../providers')
// The global theme mock ignores rott.config; the precedence test needs the real merge.
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

/** Renders RottProvider in an isolated registry whose rott.config is `rottConfig`. */
const renderWithRottConfig = (rottConfig: object, config: object) => {
  let live: typeof import('../RottProvider') | undefined
  jest.isolateModules(() => {
    jest.doMock('rott.config', () => ({config: rottConfig}), {virtual: true})
    live = require('../RottProvider')
    const {render} = require('@testing-library/react-native')
    const Provider = live!.RottProvider
    render(<Provider config={config} />)
  })

  return live!
}

describe('RottProvider tones with a rott.config that spreads the defaults', () => {
  it('lets the provider repoint a built-in slot', () => {
    const live = renderWithRottConfig(
      {...defaultThemeConfig},
      {tones: {danger: {solidBackground: 'danger-800'}}}
    )

    expect(live.themeConfig.tones?.danger?.solidBackground).toBe('danger-800')
  })

  it('still lets a differing rott.config slot win over the provider', () => {
    const live = renderWithRottConfig(
      {
        ...defaultThemeConfig,
        tones: {
          ...defaultThemeConfig.tones,
          danger: {...defaultThemeConfig.tones.danger, solidBackground: '#123456'},
        },
      },
      {tones: {danger: {solidBackground: 'danger-800'}}}
    )

    expect(live.themeConfig.tones?.danger?.solidBackground).toBe('#123456')
  })
})
