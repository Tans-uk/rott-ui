import React from 'react'

import {RottProvider} from '../../providers'
import {barTextLimit, sideBarTextLimit} from '../barTextLimit'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const configure = (barMaxFontSizeMultiplier?: number) =>
  renderAsync(<RottProvider config={{layout: {barMaxFontSizeMultiplier}}} />)

describe('barTextLimit', () => {
  it('is 1.3 by default', async () => {
    await renderAsync(<RottProvider />)
    expect(barTextLimit()).toBe(1.3)

    await configure(undefined)
    expect(barTextLimit()).toBe(1.3)
  })

  it.each([1, 1.5, 3])('takes the configured value %s', async (value) => {
    await configure(value)

    expect(barTextLimit()).toBe(value)
  })

  it('keeps 0, which removes the limit', async () => {
    await configure(0)

    expect(barTextLimit()).toBe(0)
  })
})

describe('sideBarTextLimit', () => {
  it.each([
    [1.3, 1.3],
    [2, 2],
    [2.5, 2],
    [0, 2],
    // React Native reads anything below 1 as no limit.
    [0.5, 2],
  ])('for the setting %s is %s', async (value, limit) => {
    await configure(value)

    expect(sideBarTextLimit()).toBe(limit)
  })
})
