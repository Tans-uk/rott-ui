import React from 'react'

import {RottProvider, themeConfig} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

// The global providers mock swaps themeConfig for a static copy; this file needs the live one.
jest.unmock('../../providers')
// The global theme mock ignores rott.config; the precedence test needs the real merge.
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

jest.mock('rott.config', () => ({config: {tones: {danger: {background: '#AAAAAA'}}}}), {
  virtual: true,
})

describe('RottProvider tones', () => {
  it('merges provider config tones', async () => {
    await renderAsync(<RottProvider config={{tones: {vip: {background: '#111111'}}}} />)

    expect(themeConfig.tones?.vip?.background).toBe('#111111')
    expect(themeConfig.tones?.success?.background).toBe('success-100')
  })

  it('drops provider tones removed on a later render', async () => {
    const {rerenderAsync} = await renderAsync(
      <RottProvider config={{tones: {vip: {background: '#111111'}}}} />
    )
    expect(themeConfig.tones?.vip).toBeDefined()

    await rerenderAsync(<RottProvider />)
    expect(themeConfig.tones?.vip).toBeUndefined()
  })

  it('lets the provider repoint a built-in slot', async () => {
    await renderAsync(<RottProvider config={{tones: {danger: {solidBackground: 'danger-800'}}}} />)

    expect(themeConfig.tones?.danger?.solidBackground).toBe('danger-800')
  })

  it('lets rott.config win per slot', async () => {
    await renderAsync(
      <RottProvider config={{tones: {danger: {background: '#BBBBBB', foreground: '#CCCCCC'}}}} />
    )

    expect(themeConfig.tones?.danger?.background).toBe('#AAAAAA')
    expect(themeConfig.tones?.danger?.foreground).toBe('#CCCCCC')
  })
})
