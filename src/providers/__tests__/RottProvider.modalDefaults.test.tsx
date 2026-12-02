import React from 'react'

import {RottProvider, themeConfig} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
// A config that spells out the built-in modal defaults (e.g. by spreading defaultThemeConfig).
jest.mock('rott.config', () => ({config: {modal: {sheetRadius: 24, handleVariant: 'strip'}}}), {
  virtual: true,
})

describe('RottProvider modal: default-equal rott.config values', () => {
  it('does not block provider modal values', async () => {
    await renderAsync(<RottProvider config={{modal: {sheetRadius: 30}}} />)

    expect(themeConfig.modal?.sheetRadius).toBe(30)
  })
})
