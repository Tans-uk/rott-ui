/** The device info of a context loaded on this platform: it is read once, with the module. */
const deviceInfoOn = (OS: 'ios' | 'android', constants: object, Version: string | number) => {
  let deviceInfo: unknown

  jest.isolateModules(() => {
    const {Platform} = require('react-native')
    Platform.OS = OS
    Object.defineProperty(Platform, 'constants', {get: () => constants})
    Object.defineProperty(Platform, 'Version', {get: () => Version})
    deviceInfo = require('../rottUiContext').initialState.deviceInfo
  })

  return deviceInfo
}

describe('the device info of the context', () => {
  it('is the system version on iOS, without an API level', () => {
    expect(deviceInfoOn('ios', {osVersion: '27.3'}, '27.3')).toStrictEqual({
      operatingSystemVersion: '27.3',
      apiLevel: -1,
    })
  })

  it('is the release and the API level on Android', () => {
    expect(deviceInfoOn('android', {Release: '16', Version: 36}, 36)).toStrictEqual({
      operatingSystemVersion: '16',
      apiLevel: 36,
    })
  })
})
