/* eslint-disable no-undef */
/**
 * Minimal setup for consumer-side tests.
 *
 * Deliberately not reusing the library's own jest.setup.ts: that file is written for
 * the root ts-jest transform and references an out-of-scope import inside a
 * jest.mock() factory, which babel-jest rejects. Mocking only the native modules an
 * app actually has to mock also keeps this closer to a real consumer setup.
 */

// Unmounts what a test rendered as soon as the test ends, before Testing Library's own cleanup.
// That cleanup first waits a turn of the event loop outside act, and a timer the app left running
// fires there: React Navigation's bottom tab view sets its state 32 ms after every tab change,
// mount included, and printed "An update to BottomTabView inside a test was not wrapped in
// act(...)" whenever a test ended just before that timer. cleanupAsync unmounts the first render
// inside act before it awaits anything, and each next one as the act before it ends, so no turn
// of the event loop passes outside act; unmounted, the tab view clears its timer. The cleanup
// that follows finds nothing left to do. Declared before anything else so that it runs first:
// hooks of one block run in the order they were declared.
afterEach(async () => {
  await require('@testing-library/react-native').cleanupAsync()
})

require('@testing-library/jest-native/extend-expect')
const {configure} = require('@testing-library/react-native')

global.IS_REACT_NATIVE_TEST_ENVIRONMENT = true
configure({concurrentRoot: false})

// Node 20's clearImmediate counts any object it gets as a pending immediate gone, even a handle
// Jest's fake clock made. Modules keep such handles across a switch back to real timers
// (react-native-edge-to-edge's SystemBars clears its last one on the next update), the count
// drops below zero, and no setImmediate callback runs again: React's act and the cleanup after
// each test then wait for good. Newer Node ignores what is not one of its own immediates; so
// does this. __tests__/timerSwitch.test.ts covers it.
{
  const clearRealImmediate = global.clearImmediate
  global.clearImmediate = function clearImmediate(immediate) {
    if (immediate?._onImmediate) {
      clearRealImmediate(immediate)
    }
  }
}

// React Native's mock reports text twice the system default; the screens are tested at the
// default, and the large-text tests set the size they need (test-utils/largeText.ts).
{
  const {Dimensions} = require('react-native')
  Dimensions.set({
    window: {...Dimensions.get('window'), fontScale: 1},
    screen: {...Dimensions.get('screen'), fontScale: 1},
  })
}

jest.mock('react-native-device-info', () =>
  require('react-native-device-info/jest/react-native-device-info-mock')
)

jest.mock('react-native-keyboard-controller', () => require('react-native-keyboard-controller/jest'))

// Reanimated's mock loads Worklets, which throws without its native part. The package's own mock
// stands in for it; its Jest resolver would replace React Native's, which the preset sets.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))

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

// React Native 0.81 warns once when anything reads its own SafeAreaView, and
// react-native-toast-notifications draws with it. Only that read passes in silence: one of the
// library's or the app's own still warns, and fails the tests that expect no warning.
jest.mock('react-native/Libraries/Utilities/warnOnce', () => {
  const {default: warnOnce} = jest.requireActual('react-native/Libraries/Utilities/warnOnce')
  const isFromToasts = () => new Error().stack.includes('react-native-toast-notifications')

  return {
    __esModule: true,
    default: (key, message) => {
      if (key !== 'safe-area-view-deprecated' || !isFromToasts()) {
        warnOnce(key, message)
      }
    },
  }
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
