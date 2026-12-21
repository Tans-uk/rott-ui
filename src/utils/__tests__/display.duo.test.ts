import {Dimensions} from 'react-native'

import {
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../../layout/__fixtures__/postures'
import * as provider from '../../providers/RottProvider'
import display from '../display'
import {fontSizeNormalizer} from '../fontSizeNormalizer'

jest.mock('rott.config', () => ({config: {}}), {virtual: true})

// themeConfig is a live binding RottProvider reassigns on render; a plain object stands in for it.
jest.mock('../../providers/RottProvider', () => {
  const {defaultThemeConfig} = jest.requireActual('../../providers/defaultThemeConfig')

  return {themeConfig: {...defaultThemeConfig}}
})

const names = Object.keys(postures) as PostureName[]
const themeConfig = provider.themeConfig as {referenceDevice?: {width: number; height: number}}
const defaultReferenceDevice = themeConfig.referenceDevice

afterEach(() => {
  themeConfig.referenceDevice = defaultReferenceDevice
  resetPosture()
})

describe('display on a Duo', () => {
  it.each(names)('keeps control sizes in %s', (name) => {
    setPosture(name)

    expect(display.px(56)).toBe(56)
    expect(display.widthPixel(56)).toBe(56)
    expect(display.heightPixel(16)).toBe(16)
    expect(display.fontPixel(16)).toBe(16)
  })

  it.each(names)('scales by the reference device, not the window, in %s', (name) => {
    themeConfig.referenceDevice = {width: 430, height: 932}
    setPosture(name)

    expect(display.px(43)).toBe(39)
    // 100 * 844 / 932 = 90.56
    expect(display.heightPixel(100)).toBe(91)
  })

  it('follows the live window for percentages of it', () => {
    setPosture('closed')
    expect(display.setWidthDevice(100)).toBe(466)
    expect(display.setHeightDevice(100)).toBe(678)

    setPosture('openLeft')
    expect(display.setWidthDevice(100)).toBe(951)
    expect(display.setHeightDevice(100)).toBe(669)
    expect(display.percentage(50)).toBe(475.5)
    expect(display.percentage(50, 'height')).toBe(334.5)
  })

  it('follows the live window for the margin and padding percentages', () => {
    setPosture('closed')
    expect(display.setMarginHorizontal(50)).toBe(233)
    expect(display.setPaddingHorizontal(50)).toBe(233)

    setPosture('openLeft')
    expect(display.setMarginHorizontal(50)).toBe(475.5)
    expect(display.setMarginVertical(50)).toBe(951)
    expect(display.setPaddingHorizontal(50)).toBe(475.5)
    expect(display.setPaddingVertical(50)).toBe(951)
  })
})

describe('display on other devices', () => {
  const measure = (target: typeof display) => ({
    px: target.px(56),
    heightPixel: target.heightPixel(16),
    setWidthDevice: target.setWidthDevice(100),
    setHeightDevice: target.setHeightDevice(100),
    percentage: target.percentage(50, 'height'),
    setMarginHorizontal: target.setMarginHorizontal(50),
    setPaddingVertical: target.setPaddingVertical(50),
  })

  it('keeps the window read at import after Dimensions changed', () => {
    // A fresh registry, so the module reads a window this test chose; its own react-native too.
    jest.isolateModules(() => {
      const {Dimensions: isolated} = require('react-native') as typeof import('react-native')
      const set = (width: number, height: number) => {
        const size = {width, height, scale: 2, fontScale: 1}
        isolated.set({window: size, screen: size})
      }

      set(780, 844)
      const target = (require('../display') as {default: typeof display}).default
      const atImport = {
        px: 112,
        heightPixel: 16,
        setWidthDevice: 780,
        setHeightDevice: 844,
        percentage: 422,
        setMarginHorizontal: 780,
        setPaddingVertical: 1560,
      }
      expect(measure(target)).toEqual(atImport)

      set(1024, 500)
      expect(isolated.get('window').width).toBe(1024)
      expect(measure(target)).toEqual(atImport)
    })
  })
})

describe('fontSizeNormalizer', () => {
  const setWindowWidth = (width: number) => {
    const size = {width, height: 800, scale: 2, fontScale: 1}
    Dimensions.set({window: size, screen: size})
  }

  it.each(names)('gives the normal values in %s', (name) => {
    setPosture('plainPhone')
    const normal = ['md', 'xxl', 'xxxl'].map(fontSizeNormalizer)

    setPosture(name)
    expect(['md', 'xxl', 'xxxl'].map(fontSizeNormalizer)).toEqual(normal)
    expect(normal).toEqual([14, 24, 36])
  })

  it('never takes a Duo for a small screen, whatever its window', () => {
    setPosture('closed')
    setWindowWidth(360)

    expect(fontSizeNormalizer('md')).toBe(14)
    expect(fontSizeNormalizer('xxl')).toBe(24)
  })

  it('still makes text smaller in a narrow window of another device', () => {
    setPosture('plainPhone')
    setWindowWidth(360)

    expect(fontSizeNormalizer('md')).toBe(12)
    expect(fontSizeNormalizer('xxl')).toBe(22)
  })
})
