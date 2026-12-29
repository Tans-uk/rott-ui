import {Dimensions, Platform, StatusBar} from 'react-native'

import {
  plainPhone,
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../__fixtures__/postures'
import {cutOutOf, getCutOut, useCutOut} from '../cutOut'
import {setInsets} from '../screenStore'

import {act, renderHookAsync} from '@testing-library/react-native'

const none = {hasNotch: false, hasDynamicIsland: false}
const notch = {hasNotch: true, hasDynamicIsland: false}
const dynamicIsland = {hasNotch: true, hasDynamicIsland: true}

const insetsWithTop = (top: number) => ({...plainPhone.insets, top})

const originalOS = Platform.OS
const originalIsPad = Object.getOwnPropertyDescriptor(Platform, 'isPad')!
const originalStatusBarHeight = StatusBar.currentHeight

afterEach(() => {
  Platform.OS = originalOS
  Object.defineProperty(Platform, 'isPad', originalIsPad)
  StatusBar.currentHeight = originalStatusBarHeight
  resetPosture()
})

describe('cutOutOf', () => {
  it.each([
    // top, side, bottom, hasNotch, hasDynamicIsland
    [20, 0, 0, false, false],
    [24, 0, 34, false, false],
    [40, 0, 0, false, false],
    [44, 0, 34, true, false],
    [50, 0, 34, true, false],
    [51, 0, 34, true, true],
    [59, 0, 34, true, true],
    [68, 0, 34, true, true],
    [0, 47, 21, true, false],
    [0, 62, 21, true, true],
  ])('top %d, side %d, bottom %d', (top, side, bottom, hasNotch, hasDynamicIsland) => {
    expect(cutOutOf({top, left: side, right: side, bottom}, plainPhone.window)).toEqual({
      hasNotch,
      hasDynamicIsland,
    })
  })

  // 320 wide with a bottom inset is an iPhone with Display Zoom. Its insets are smaller as well.
  it.each([
    // width, height, top, side, bottom, expected
    [320, 693, 38, 0, 28, notch],
    [320, 693, 43, 0, 28, notch],
    [320, 693, 48, 0, 28, dynamicIsland],
    [320, 693, 49, 0, 28, dynamicIsland],
    [693, 320, 0, 38, 17, notch],
    [693, 320, 0, 43, 17, notch],
    [693, 320, 0, 48, 17, dynamicIsland],
    [693, 320, 0, 49, 17, dynamicIsland],
    [320, 568, 20, 0, 0, none],
    [375, 812, 50, 0, 34, notch],
    [375, 812, 51, 0, 34, dynamicIsland],
  ])('in a window %d x %d: top %d, side %d', (width, height, top, side, bottom, expected) => {
    expect(cutOutOf({top, left: side, right: side, bottom}, {width, height})).toEqual(expected)
  })
})

describe('getCutOut', () => {
  it('follows the insets of an iPhone', () => {
    expect(getCutOut()).toEqual(none)

    setInsets(insetsWithTop(47))
    expect(getCutOut()).toEqual(notch)

    setInsets(insetsWithTop(59))
    expect(getCutOut()).toEqual(dynamicIsland)
  })

  it('sees the Dynamic Island of an iPhone with Display Zoom', () => {
    const window = {...Dimensions.get('window'), width: 320, height: 693}
    Dimensions.set({window, screen: window})
    setInsets(insetsWithTop(48))

    expect(getCutOut()).toEqual(dynamicIsland)
  })

  it('stays true when the insets drop to 0', () => {
    setInsets(insetsWithTop(59))
    const seen = getCutOut()

    setInsets({top: 0, right: 0, bottom: 0, left: 0})
    expect(getCutOut()).toEqual(dynamicIsland)
    // The same object, so nothing that reads it renders again.
    expect(getCutOut()).toBe(seen)
  })

  // Since iPadOS 26 its top inset is 32.
  it('is false on an iPad', () => {
    Object.defineProperty(Platform, 'isPad', {configurable: true, get: () => true})
    setInsets(insetsWithTop(32))

    expect(getCutOut()).toEqual(none)
  })

  it('is false on a Duo', () => {
    for (const name of Object.keys(postures) as PostureName[]) {
      setPosture(name)
      expect(getCutOut()).toEqual(none)
    }
  })

  // React Native reads currentHeight once, at start: it is 0 when the window has no insets yet.
  it.each([
    // currentHeight, top inset
    [24, 24, none],
    [25, 24, notch],
    [52, 0, notch],
    [0, 24, none],
    [0, 52, notch],
    [undefined, 24, none],
    [undefined, 52, notch],
  ])('on Android takes the larger of currentHeight %p and top %d', (height, top, expected) => {
    Platform.OS = 'android'
    StatusBar.currentHeight = height
    setInsets(insetsWithTop(top))

    expect(getCutOut()).toEqual(expected)
  })
})

describe('useCutOut', () => {
  it('renders again on Android when the inset arrives later', async () => {
    Platform.OS = 'android'
    StatusBar.currentHeight = 0
    const {result} = await renderHookAsync(useCutOut)
    expect(result.current).toEqual(none)

    await act(async () => setInsets(insetsWithTop(52)))

    expect(result.current).toEqual(notch)
  })
})
