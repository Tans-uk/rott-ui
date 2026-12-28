// @ts-expect-error The types of React Native 0.81 do not list DeviceInfo.
import {DeviceInfo, Platform} from 'react-native'

import {render} from '../../__tests__/utils/testUtils'
import {resetWarnOnce} from '../warnOnce'
import {warnWithoutEdgeToEdge} from '../warnWithoutEdgeToEdge'

const WARNING =
  '[rott-ui] RottProvider: Edge to edge is off. Set edgeToEdgeEnabled=true in ' +
  'android/gradle.properties and rebuild the app. Without it the space beside the keyboard and ' +
  'at the bottom of the screen is measured wrong.'

describe('warnWithoutEdgeToEdge', () => {
  const {OS} = Platform
  let warn: jest.SpyInstance

  /** The constant as the native module gives it; undefined leaves it out, as Jest does. */
  const edgeToEdge = (isEdgeToEdge: boolean | undefined) => {
    const constants = DeviceInfo.getConstants()
    jest
      .spyOn(DeviceInfo, 'getConstants')
      .mockReturnValue(
        isEdgeToEdge === undefined ? constants : Object.assign({}, constants, {isEdgeToEdge})
      )
  }

  beforeEach(() => {
    resetWarnOnce()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    Platform.OS = 'android'
  })

  afterEach(() => {
    Platform.OS = OS
    ;(global as any).__DEV__ = true
    jest.restoreAllMocks()
  })

  it('warns once for two calls when edge to edge is off', () => {
    edgeToEdge(false)
    warnWithoutEdgeToEdge()
    warnWithoutEdgeToEdge()

    expect(warn.mock.calls).toEqual([[WARNING]])
  })

  it.each([
    ['edge to edge is on', () => edgeToEdge(true)],
    ['the constant is missing', () => edgeToEdge(undefined)],
    [
      'the app runs on iOS',
      () => {
        edgeToEdge(false)
        Platform.OS = 'ios'
      },
    ],
    [
      'it is a release build',
      () => {
        edgeToEdge(false)
        ;(global as any).__DEV__ = false
      },
    ],
  ])('says nothing when %s', (_, arrange) => {
    arrange()
    warnWithoutEdgeToEdge()

    expect(warn).not.toHaveBeenCalled()
  })

  it('is called by RottProvider', async () => {
    edgeToEdge(false)
    await render(null)

    expect(warn).toHaveBeenCalledWith(WARNING)
  })
})
