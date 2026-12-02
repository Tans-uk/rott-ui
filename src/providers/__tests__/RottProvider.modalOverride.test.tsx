import React from 'react'

import {RottProvider, themeConfig} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {modal: {sheetRadius: 16}}}), {virtual: true})

describe('RottProvider modal: differing rott.config value', () => {
  it('still beats the provider', async () => {
    await renderAsync(<RottProvider config={{modal: {sheetRadius: 30}}} />)

    expect(themeConfig.modal?.sheetRadius).toBe(16)
  })
})
