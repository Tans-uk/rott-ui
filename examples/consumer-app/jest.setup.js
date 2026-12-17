/* eslint-disable no-undef */
/**
 * Minimal setup for consumer-side tests.
 *
 * Deliberately not reusing the library's own jest.setup.ts: that file is written for
 * the root ts-jest transform and references an out-of-scope import inside a
 * jest.mock() factory, which babel-jest rejects. Mocking only the native modules an
 * app actually has to mock also keeps this closer to a real consumer setup.
 */
require('@testing-library/jest-native/extend-expect')
const {configure} = require('@testing-library/react-native')

global.IS_REACT_NATIVE_TEST_ENVIRONMENT = true
configure({concurrentRoot: false})

jest.mock('react-native-device-info', () =>
  require('react-native-device-info/jest/react-native-device-info-mock')
)

jest.mock('react-native-keyboard-controller', () => require('react-native-keyboard-controller/jest'))

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'))

jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker')

// The real addListener returns a subscription that callers remove() when they unmount; an
// automock returns undefined, and unmounting a KeyboardAvoidingView would throw.
jest.mock('react-native/Libraries/EventEmitter/NativeEventEmitter', () => {
  class NativeEventEmitter {
    addListener() {
      return {remove() {}}
    }
    emit = jest.fn()
    removeAllListeners = jest.fn()
    listenerCount = jest.fn(() => 0)
  }

  return {__esModule: true, default: NativeEventEmitter}
})

// The package's own mock: React Navigation reads its contexts and initial metrics too.
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default
)

jest.mock('@react-native-clipboard/clipboard', () =>
  require('@react-native-clipboard/clipboard/jest/clipboard-mock')
)

// iOS reads the phone's languages from the settings module, which has no native side here.
jest.mock('react-native/Libraries/Settings/NativeSettingsManager', () => ({
  __esModule: true,
  default: {
    getConstants: () => ({settings: {AppleLanguages: ['en-US'], AppleLocale: 'en_US'}}),
    setValues: jest.fn(),
    deleteValues: jest.fn(),
  },
}))
