import en from './src/libs/i18n/en-US.json'

import '@shopify/flash-list/jestSetup'
import '@testing-library/jest-native/extend-expect'

import {configure} from '@testing-library/react-native'

/** RN test env: suppress react-test-renderer deprecation noise and legacy create() path */
global.IS_REACT_NATIVE_TEST_ENVIRONMENT = true
/** React 19 + RNTL: sync render must not use concurrent root or act() leaves a floating thenable */
configure({concurrentRoot: false})

// On Node 20 clearImmediate miscounts a handle that Jest's fake clock made, and no setImmediate
// callback runs again. React Native's StatusBar, which every Container renders, keeps such a handle
// across a switch back to real timers. Newer Node ignores what is not one of its own immediates; so
// does this. src/__tests__/timerSwitch.test.ts covers it.
{
  const clearRealImmediate = global.clearImmediate
  global.clearImmediate = (immediate: any) => {
    if (immediate?._onImmediate) {
      clearRealImmediate(immediate)
    }
  }
}

// React Native's mock reports a system text size twice the default (font scale 2). Every test
// starts at the default, where snapshots are taken; a large-text test sets the size it needs
// with setFontScale (src/__tests__/utils/fontScale.ts).
{
  const {Dimensions} = require('react-native')
  Dimensions.set({
    window: {...Dimensions.get('window'), fontScale: 1},
    screen: {...Dimensions.get('screen'), fontScale: 1},
  })
}

// Mock react-native-reanimated with a complete custom implementation
jest.mock('react-native-reanimated', () => {
  const mockAnimation = {
    addListener: jest.fn(),
    removeListener: jest.fn(),
    removeAllListeners: jest.fn(),
    start: jest.fn(),
    stop: jest.fn(),
    reset: jest.fn(),
  }

  const mockValue = (value: any) => ({
    setValue: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    removeAllListeners: jest.fn(),
    interpolate: jest.fn(),
    animate: jest.fn(),
    stopAnimation: jest.fn(),
    resetAnimation: jest.fn(),
    _value: value,
    _animation: mockAnimation,
  })

  // Chainable layout-animation builder: `.duration(n)` returns an object, so `entering`/`exiting` are defined.
  const mockLayoutAnimation = (name: string) => ({
    duration: jest.fn((ms: number) => ({
      name,
      ms,
      reduceMotion: jest.fn((reduceMotion: string) => ({name, ms, reduceMotion})),
    })),
  })
  const mockReduceMotion = {System: 'System', Always: 'Always', Never: 'Never'}

  return {
    default: {
      View: require('react-native').View,
      Text: require('react-native').Text,
      Image: require('react-native').Image,
      ScrollView: require('react-native').ScrollView,
      FlatList: require('react-native').FlatList,

      // Animation functions
      timing: jest.fn(() => mockAnimation),
      spring: jest.fn(() => mockAnimation),
      decay: jest.fn(() => mockAnimation),
      sequence: jest.fn(() => mockAnimation),
      parallel: jest.fn(() => mockAnimation),
      stagger: jest.fn(() => mockAnimation),
      loop: jest.fn(() => mockAnimation),
      delay: jest.fn(() => mockAnimation),

      // Value functions
      Value: jest.fn((value) => mockValue(value)),
      Clock: jest.fn(() => mockValue(0)),
      Node: jest.fn(),

      // Easing
      Easing: {
        linear: jest.fn(),
        ease: jest.fn(),
        quad: jest.fn(),
        cubic: jest.fn(),
        poly: jest.fn(),
        sin: jest.fn(),
        circle: jest.fn(),
        exp: jest.fn(),
        elastic: jest.fn(),
        back: jest.fn(),
        bounce: jest.fn(),
        bezier: jest.fn(),
        in: jest.fn(),
        out: jest.fn(),
        inOut: jest.fn(),
      },

      // Operators
      add: jest.fn((a, b) => mockValue(a + b)),
      sub: jest.fn((a, b) => mockValue(a - b)),
      multiply: jest.fn((a, b) => mockValue(a * b)),
      divide: jest.fn((a, b) => mockValue(a / b)),
      pow: jest.fn((a, b) => mockValue(a ** b)),
      modulo: jest.fn((a, b) => mockValue(a % b)),
      sqrt: jest.fn((a) => mockValue(Math.sqrt(a))),
      sin: jest.fn((a) => mockValue(Math.sin(a))),
      cos: jest.fn((a) => mockValue(Math.cos(a))),
      tan: jest.fn((a) => mockValue(Math.tan(a))),
      acos: jest.fn((a) => mockValue(Math.acos(a))),
      asin: jest.fn((a) => mockValue(Math.asin(a))),
      atan: jest.fn((a) => mockValue(Math.atan(a))),
      exp: jest.fn((a) => mockValue(Math.exp(a))),
      round: jest.fn((a) => mockValue(Math.round(a))),
      floor: jest.fn((a) => mockValue(Math.floor(a))),
      ceil: jest.fn((a) => mockValue(Math.ceil(a))),
      abs: jest.fn((a) => mockValue(Math.abs(a))),

      // Comparison
      eq: jest.fn((a, b) => mockValue(a === b ? 1 : 0)),
      neq: jest.fn((a, b) => mockValue(a !== b ? 1 : 0)),
      lessThan: jest.fn((a, b) => mockValue(a < b ? 1 : 0)),
      lessOrEq: jest.fn((a, b) => mockValue(a <= b ? 1 : 0)),
      greaterThan: jest.fn((a, b) => mockValue(a > b ? 1 : 0)),
      greaterOrEq: jest.fn((a, b) => mockValue(a >= b ? 1 : 0)),

      // Logic
      and: jest.fn((a, b) => mockValue(a && b)),
      or: jest.fn((a, b) => mockValue(a || b)),
      not: jest.fn((a) => mockValue(!a)),

      // Control flow
      cond: jest.fn((condition, ifBlock, elseBlock) => mockValue(condition ? ifBlock : elseBlock)),
      block: jest.fn((items) => mockValue(items[items.length - 1])),
      call: jest.fn((_f: any, ...args: any[]) => args[0]),
      set: jest.fn((_dest, src) => mockValue(src)),

      // Clock functions
      clockRunning: jest.fn((_clock) => mockValue(0)),
      startClock: jest.fn(),
      stopClock: jest.fn(),

      // Hooks
      useSharedValue: jest.fn((value) => ({value})),
      useDerivedValue: jest.fn((fn) => ({value: fn()})),
      useAnimatedStyle: jest.fn((fn) => fn()),
      useAnimatedGestureHandler: jest.fn((handlers) => handlers),
      useAnimatedScrollHandler: jest.fn((handler) => handler),
      useAnimatedReaction: jest.fn(),
      useWorkletCallback: jest.fn((fn) => fn),

      // Animation functions for new API
      withTiming: jest.fn((value, _config, callback) => {
        if (callback) setTimeout(callback, 0)

        return value
      }),
      withSpring: jest.fn((value) => value),
      withDecay: jest.fn((value) => value),
      withSequence: jest.fn((...values) => values[values.length - 1]),
      withDelay: jest.fn((_, value) => value),
      withRepeat: jest.fn((value) => value),

      // Gesture handler
      runOnJS: jest.fn((fn) => () => fn()),
      runOnUI: jest.fn((fn) => fn),

      // Layout animations
      Layout: {
        springify: jest.fn(),
        damping: jest.fn(),
        stiffness: jest.fn(),
        mass: jest.fn(),
        duration: jest.fn(),
        delay: jest.fn(),
      },

      // Entering/Exiting animations
      FadeIn: {duration: jest.fn()},
      ReduceMotion: mockReduceMotion,
      FadeInDown: mockLayoutAnimation('FadeInDown'),
      FadeOut: mockLayoutAnimation('FadeOut'),
      SlideInLeft: {duration: jest.fn()},
      SlideInRight: {duration: jest.fn()},
      SlideInUp: {duration: jest.fn()},
      SlideInDown: {duration: jest.fn()},
      SlideOutLeft: {duration: jest.fn()},
      SlideOutRight: {duration: jest.fn()},
      SlideOutUp: {duration: jest.fn()},
      SlideOutDown: {duration: jest.fn()},
    },

    // Export commonly used items at module level too
    View: require('react-native').View,
    Text: require('react-native').Text,
    Image: require('react-native').Image,
    ScrollView: require('react-native').ScrollView,
    FlatList: require('react-native').FlatList,
    useSharedValue: jest.fn((value) => ({value})),
    useDerivedValue: jest.fn((fn) => ({value: fn()})),
    useAnimatedStyle: jest.fn((fn) => fn()),
    withTiming: jest.fn((value, _config, callback) => {
      if (callback) setTimeout(callback, 0)

      return value
    }),
    withRepeat: jest.fn((value) => value),
    withSpring: jest.fn((value) => value),
    runOnJS: jest.fn((fn) => () => fn()),
    interpolate: jest.fn((value) => value),
    runOnUI: jest.fn((fn) => fn),
    createAnimatedComponent: jest.fn((Component) => Component),
    ReduceMotion: mockReduceMotion,
    FadeInDown: mockLayoutAnimation('FadeInDown'),
    FadeOut: mockLayoutAnimation('FadeOut'),
    Easing: {
      linear: jest.fn(),
      ease: jest.fn(),
      quad: jest.fn(),
      cubic: jest.fn(),
      poly: jest.fn(),
      sin: jest.fn(),
      circle: jest.fn(),
      exp: jest.fn(),
      elastic: jest.fn(),
    },
  }
})

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))

jest.mock('react-intl', () => {
  const reactIntl = jest.requireActual('react-intl')
  const intl = reactIntl.createIntl({
    locale: 'en-US',
    messages: en, //jest.fn().mockReturnValue(en),
  })

  return {
    ...reactIntl,
    useIntl: () => intl,
  }
})

beforeEach(() => {
  jest.clearAllTimers()
})

// TODO: KRITIK - KONTROL EDİLMELİ
// jest.mock('react-native-safe-area-context', () => mockSafeAreaContext)
jest.mock('react-native-safe-area-context', () => {
  const inset = {top: 0, right: 0, bottom: 0, left: 0}
  const frame = {height: 800, width: 340, x: 0, y: 0}

  return {
    SafeAreaProvider: jest.fn().mockImplementation(({children}) => children),
    SafeAreaConsumer: jest.fn().mockImplementation(({children}) => children(inset)),
    SafeAreaView: jest.fn().mockImplementation(({children}) => children),
    useSafeAreaInsets: jest.fn().mockImplementation(() => inset),
    useSafeAreaFrame: jest.fn().mockImplementation(() => frame),
  }
})

// An automock's addListener returns undefined, but the real one returns a subscription and
// callers (KeyboardAvoidingView, Keyboard) call remove() on it when they unmount. addListener is
// a plain function, not a jest.fn, so resetAllMocks cannot strip the subscription.
jest.mock('react-native/Libraries/EventEmitter/NativeEventEmitter', () => {
  class NativeEventEmitter {
    addListener(_eventType: string, _listener: unknown, _context?: unknown) {
      return {remove() {}}
    }
    emit = jest.fn()
    removeAllListeners = jest.fn()
    listenerCount = jest.fn(() => 0)
  }

  return {__esModule: true, default: NativeEventEmitter}
})
jest.mock('react-native/Libraries/Interaction/InteractionManager', () => {
  return {
    runAfterInteractions: jest.fn(),
    clearInteractionHandle: jest.fn(),
    createInteractionHandle: jest.fn(),
  }
})

jest.mock('react-native-keyboard-controller', () =>
  require('react-native-keyboard-controller/jest')
)

jest.mock('./src/hooks/useSafeArea', () => ({
  useSafeArea: jest.fn(() => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  })),
  useOptionalSafeArea: jest.fn(() => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  })),
}))

// Mock theme icons and images
jest.mock('./src/theme', () => {
  const React = require('react')
  const {Text} = require('react-native')
  const {defaultThemeConfig} = require('./src/providers/defaultThemeConfig')

  const MockIcon = React.forwardRef((props: any, ref: any) =>
    React.createElement(Text, {ref, testID: 'mock-icon', ...props}, 'MockIcon')
  )
  MockIcon.default = MockIcon

  return {
    theme: {
      ...defaultThemeConfig,
      icons: new Proxy(
        {},
        {
          get() {
            return MockIcon
          },
        }
      ),
    },
  }
})

// Ensure themeConfig has full defaultThemeConfig for components that import it directly
jest.mock('./src/providers', () => {
  const actual = jest.requireActual('./src/providers')
  const {defaultThemeConfig} = require('./src/providers/defaultThemeConfig')
  const React = require('react')
  const {Text} = require('react-native')
  const MockIcon = React.forwardRef((props: any, ref: any) =>
    React.createElement(Text, {ref, testID: 'mock-icon', ...props}, 'MockIcon')
  )
  MockIcon.default = MockIcon

  return {
    ...actual,
    themeConfig: {
      ...defaultThemeConfig,
      icons: new Proxy(
        {},
        {
          get() {
            return MockIcon
          },
        }
      ),
    },
  }
})
