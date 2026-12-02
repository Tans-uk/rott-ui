import React from 'react'

import {RottProvider, themeConfig} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {modal: {sheetRadius: 12}}}), {virtual: true})

describe('RottProvider modal config', () => {
  it('populates modal without provider config', async () => {
    await renderAsync(<RottProvider />)

    expect(themeConfig.modal).toEqual({sheetRadius: 12, handleVariant: 'strip'})
  })

  it('layers provider config under rott.config, per field', async () => {
    await renderAsync(<RottProvider config={{modal: {sheetRadius: 30, handleVariant: 'pill'}}} />)

    expect(themeConfig.modal).toEqual({sheetRadius: 12, handleVariant: 'pill'})
  })

  it('does not keep provider modal values from an earlier render', async () => {
    const {rerenderAsync} = await renderAsync(
      <RottProvider config={{modal: {handleVariant: 'pill'}}} />
    )
    expect(themeConfig.modal?.handleVariant).toBe('pill')

    await rerenderAsync(<RottProvider config={{tones: {}}} />)
    expect(themeConfig.modal).toEqual({sheetRadius: 12, handleVariant: 'strip'})
  })
})
