import React from 'react'

import {Dimensions, PixelRatio} from 'react-native'

import display from '../../utils/display'
import {RottProvider} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const {width: windowWidth, height: windowHeight} = Dimensions.get('window')
const scaled = (size: number, reference: number, window: number) =>
  Math.round(PixelRatio.roundToNearestPixel((size * window) / reference))

describe('referenceDevice through RottProvider', () => {
  it('uses 390x844 without any config', async () => {
    await renderAsync(<RottProvider />)

    expect(display.setWidth(100)).toBe(390)
    expect(display.setHeight(100)).toBe(844)
    expect(display.normalize(100)).toBe(scaled(100, 390, windowWidth))
    expect(display.normalize(100, 'height')).toBe(scaled(100, 844, windowHeight))
  })

  it('scales against the provider reference device at call time', async () => {
    await renderAsync(<RottProvider config={{referenceDevice: {width: 780, height: 1688}}} />)

    expect(display.setWidth(50)).toBe(390)
    expect(display.setHeight(50)).toBe(844)
    expect(display.normalize(100)).toBe(scaled(100, 780, windowWidth))
    expect(display.normalize(100, 'height')).toBe(scaled(100, 1688, windowHeight))
    expect(display.px(10)).toBe(display.normalize(10))
    expect(display.fontPixel(10)).toBe(display.normalize(10, 'height'))
    expect(display.setMarginHorizontal(10)).toBe(
      PixelRatio.roundToNearestPixel(windowWidth * 0.1 * (windowWidth / 780))
    )
  })

  it('goes back to the default when a later render has no config', async () => {
    const {rerenderAsync} = await renderAsync(
      <RottProvider config={{referenceDevice: {width: 780, height: 1688}}} />
    )
    expect(display.setWidth(100)).toBe(780)

    await rerenderAsync(<RottProvider />)
    expect(display.setWidth(100)).toBe(390)
  })

  it.each([
    ['zero', 0],
    ['negative', -5],
    ['NaN', NaN],
    ['Infinity', Infinity],
    ['a string', '500' as unknown as number],
  ])('falls back to the default field when the width is %s', async (_name, width) => {
    await renderAsync(<RottProvider config={{referenceDevice: {width, height: 1000}}} />)

    expect(display.setWidth(100)).toBe(390)
    expect(display.setHeight(100)).toBe(1000)
  })

  it('falls back to the default field when the height is invalid', async () => {
    await renderAsync(<RottProvider config={{referenceDevice: {width: 500, height: 0}}} />)

    expect(display.setWidth(100)).toBe(500)
    expect(display.setHeight(100)).toBe(844)
  })

  it('falls back per field when only one field is given', async () => {
    await renderAsync(
      <RottProvider config={{referenceDevice: {width: 500} as {width: number; height: number}}} />
    )

    expect(display.setWidth(100)).toBe(500)
    expect(display.setHeight(100)).toBe(844)
  })
})
