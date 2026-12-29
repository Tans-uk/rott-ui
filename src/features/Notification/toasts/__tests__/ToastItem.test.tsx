import React, {StrictMode} from 'react'

import {AccessibilityInfo, PanResponder, View} from 'react-native'

import {act, fireEvent, render, screen, within} from '../../../../__tests__/utils/testUtils'
import {flat} from '../../../../layout/__fixtures__/overlays'
import {ToastItem} from '../ToastItem'
import {ToastOutlet} from '../ToastOutlet'
import {createToastStore, type ToastStore} from '../toastStore'
import {ToastStoreContext} from '../ToastStoreContext'

import {useSharedValue, withTiming} from 'react-native-reanimated'

// The setup's stand-in has no default export, which is what React Native's PanResponder uses.
jest.mock('react-native/Libraries/Interaction/InteractionManager', () => ({
  __esModule: true,
  default: {createInteractionHandle: () => 1, clearInteractionHandle: () => {}},
}))

const TOAST = 'toast-test-id'
const CARD = 'notification-pressable-test-id'
const WINDOW_WIDTH = 750

// The global mock hands out a new shared value on every render; here a value lives as long as
// its component, as on device, so what a gesture moved is still there on the next render.
function useStableSharedValue<T>(value: T) {
  return React.useRef({value}).current
}

let store: ToastStore

const tree = () => (
  <ToastStoreContext.Provider value={store}>
    <ToastOutlet />
  </ToastStoreContext.Provider>
)

const mount = () => render(tree(), {wrapper: undefined})

const show = (onPress?: () => void) => {
  let id = ''
  act(() => {
    id = store.show({title: 'Saved', variant: 'success', onPress})
  })

  return id
}

const pass = (ms: number) => act(() => void jest.advanceTimersByTime(ms))
const isOpen = () => store.getToasts()[0]?.open ?? false

/** Where the toast is drawn and how visible it is, from the current shared values. */
const drawn = async () => {
  await screen.rerenderAsync(tree())
  const {opacity, transform} = flat(screen.getByTestId(TOAST))

  return {opacity, x: transform[0].translateX, y: transform[1].translateY}
}

// The gesture is played on the config the toast gave to React Native; no gesture runs in a test.
const gesture = () => {
  const config = jest.mocked(PanResponder.create).mock.calls.at(-1)![0]
  // The speed is left out: these are the cases that go by the distance.
  const at = (dx: number, dy: number) =>
    [{nativeEvent: {timestamp: 0}} as any, {dx, dy} as any] as const

  return {
    claims: (dx: number, dy: number) => config.onMoveShouldSetPanResponder!(...at(dx, dy)),
    move: (dx: number, dy: number) => act(() => config.onPanResponderMove!(...at(dx, dy))),
    release: (dx: number, dy: number) => act(() => config.onPanResponderRelease!(...at(dx, dy))),
    terminate: (dx: number, dy: number) =>
      act(() => config.onPanResponderTerminate!(...at(dx, dy))),
  }
}

type Point = [x: number, y: number, at: number]

/**
 * One finger that goes through these points and lifts at the last one. It is played
 * through React Native's own PanResponder, with the history of the touch that React Native keeps, so
 * that distance and speed are those of a real gesture.
 */
const swipe = (...path: Point[]) => {
  const [start, ...rest] = path
  const lift = rest.pop()!
  const eventAt = (point: Point, before: Point, down: boolean) => {
    const [pageX, pageY, timestamp] = point
    const finger = {identifier: 'a', pageX, pageY, timestamp}

    return {
      nativeEvent: {...finger, changedTouches: [finger], touches: down ? [finger] : []},
      touchHistory: {
        numberActiveTouches: down ? 1 : 0,
        indexOfSingleActiveTouch: 0,
        mostRecentTimeStamp: timestamp,
        touchBank: [
          {
            touchActive: down,
            startPageX: start![0],
            startPageY: start![1],
            startTimeStamp: start![2],
            currentPageX: pageX,
            currentPageY: pageY,
            currentTimeStamp: timestamp,
            previousPageX: before[0],
            previousPageY: before[1],
            previousTimeStamp: before[2],
          },
        ],
      },
    }
  }
  const {props} = screen.getByTestId(TOAST)
  let taken = false

  act(() => {
    const down = eventAt(start!, start!, true)
    props.onTouchStart(down)
    props.onStartShouldSetResponderCapture(down)
    rest.forEach((point, index) => {
      const move = eventAt(point, rest[index - 1] ?? start!, true)
      if (taken) return props.onResponderMove(move)

      props.onMoveShouldSetResponderCapture(move)
      taken = props.onMoveShouldSetResponder(move)
      if (taken) props.onResponderGrant(move)
    })
    const up = eventAt(lift, rest.at(-1) ?? start!, false)
    props.onTouchEnd(up)
    if (taken) props.onResponderRelease(up)
  })

  return taken
}

const fingers = (names: string[]) => names.map((identifier) => ({identifier}))

/**
 * A finger lands on the toast or leaves it, with every finger that is on the screen after that.
 * This is the event of Android; `ios` holds what the one of iOS has on top or instead.
 */
const touch = (
  event: 'onTouchStart' | 'onTouchEnd',
  finger: string,
  onScreen: string[],
  ios?: object
) =>
  act(() =>
    screen.getByTestId(TOAST).props[event]({
      nativeEvent: {
        identifier: finger,
        changedTouches: fingers([finger]),
        touches: fingers(onScreen),
        ...ios,
      },
    })
  )

describe('ToastItem', () => {
  const originalSharedValue = jest.mocked(useSharedValue).getMockImplementation()

  beforeEach(() => {
    jest.useFakeTimers()
    jest.mocked(useSharedValue).mockImplementation(useStableSharedValue as never)
    jest.mocked(withTiming).mockClear()
    jest.spyOn(PanResponder, 'create')
    store = createToastStore()
    store.setScreenReader(false)
  })

  afterEach(async () => {
    await act(async () => store.clear())
    jest.mocked(useSharedValue).mockImplementation(originalSharedValue)
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  describe('a swipe', () => {
    it.each([
      [60, 0],
      [-60, 0],
      [0, -40],
    ])('released at %d, %d closes it', async (dx, dy) => {
      await mount()
      show()
      gesture().release(dx, dy)

      expect(isOpen()).toBe(false)
    })

    it.each([
      [20, 0],
      [0, 80],
    ])('released at %d, %d brings it back', async (dx, dy) => {
      await mount()
      show()
      gesture().move(dx, dy)
      gesture().release(dx, dy)

      expect(isOpen()).toBe(true)
      expect(await drawn()).toEqual({opacity: 1, x: 0, y: 0})
    })

    it('is claimed after 10 points in any direction, so that a tap stays a tap', async () => {
      await mount()
      show()
      const {claims} = gesture()

      expect(claims(10, 0)).toBe(false)
      expect(claims(-6, 9)).toBe(false)
      expect(claims(11, 0)).toBe(true)
      expect(claims(-11, 0)).toBe(true)
      expect(claims(0, -11)).toBe(true)
      expect(claims(0, 11)).toBe(true)
    })

    it('moves the toast with the finger, not down', async () => {
      await mount()
      show()
      gesture().move(30, -10)
      expect(await drawn()).toEqual({opacity: 1, x: 30, y: 0})
      gesture().move(5, -20)
      expect(await drawn()).toEqual({opacity: 1, x: 0, y: -20})
      gesture().move(0, 60)
      expect(await drawn()).toEqual({opacity: 1, x: 0, y: 0})
    })

    it.each([
      [60, WINDOW_WIDTH],
      [-60, -WINDOW_WIDTH],
    ])('released at %d sideways takes it out of the window at that side', async (dx, x) => {
      await mount()
      show()
      gesture().move(dx, 0)
      gesture().release(dx, 0)

      expect(await drawn()).toEqual({opacity: 1, x, y: 0})
    })

    it('released upwards takes it out at the top, from where it stands in the list', async () => {
      await mount()
      show()
      // The lower one of two toasts: 104 below the top of the list, which is at 30.
      act(() =>
        screen
          .getByTestId(TOAST)
          .props.onLayout({nativeEvent: {layout: {x: 0, y: 104, width: 750, height: 100}}})
      )
      gesture().release(0, -40)

      expect(await drawn()).toEqual({opacity: 1, x: 0, y: -234})
    })

    it.each([
      ['up', [100, 100, 1000], [100, 93, 1016], [100, 86, 1033], [100, 79, 1050], [100, 79, 1058]],
      ['to the left', [100, 100, 1000], [93, 100, 1016], [79, 101, 1050], [79, 101, 1058]],
      ['to the right', [100, 100, 1000], [107, 100, 1016], [121, 101, 1050], [121, 101, 1058]],
      // As the iPhone simulator sent it: 40 points in 150 ms, of which the gesture gets 24.
      [
        'up, measured',
        [100, 100, 1000],
        ...[1, 2, 3, 4, 5].map((move): Point => [100, 100 - 8 * move, 1000 + 30 * move]),
        [100, 60, 1150],
      ],
      [
        'up after a slow start',
        [100, 100, 1000],
        [100, 88, 1200],
        [100, 72, 1216],
        [100, 72, 1224],
      ],
      // The first move is the only one: React Native joins those that wait for a busy app.
      ['up in one move', [100, 100, 1000], [100, 70, 1060], [100, 70, 1066]],
      ['to the side in one move', [100, 100, 1000], [130, 100, 1060], [130, 100, 1066]],
    ] as [string, ...Point[]][])('as a quick short flick %s closes it', async (_, ...path) => {
      await mount()
      show()

      expect(swipe(...path)).toBe(true)
      expect(isOpen()).toBe(false)
    })

    it('goes by its own speed when the first move is the only one', async () => {
      await mount()
      show()
      const config = jest.mocked(PanResponder.create).mock.calls.at(-1)![0]
      const release = config.onPanResponderRelease!
      let given: Record<string, number> = {}
      config.onPanResponderRelease = (event, gesture) => {
        given = {...gesture}
        release(event, gesture)
      }
      // 30 points up in 60 ms, a speed of 0.5.
      swipe([100, 100, 1000], [100, 70, 1060], [100, 70, 1066])

      // What PanResponder says: no distance, since that move took the gesture, and a speed counted
      // from the time 0 and not from when the finger came down.
      expect(given).toMatchObject({dx: 0, dy: 0, vx: 0})
      expect(given.vy).toBeCloseTo(-30 / 1060)
      expect(isOpen()).toBe(false)
    })

    it.each([
      ['slow', [100, 100, 1000], [100, 88, 1200], [100, 76, 1400], [100, 76, 1410]],
      ['slow in one move', [100, 100, 1000], [100, 76, 1400], [100, 76, 1410]],
      // 2 points every 16 ms.
      [
        'slow in many small moves',
        [100, 100, 1000],
        ...Array.from({length: 12}, (_, i): Point => [100, 98 - 2 * i, 1016 + 16 * i]),
        [100, 76, 1200],
      ],
      ['slow at its end', [100, 100, 1000], [120, 100, 1020], [123, 100, 1100], [123, 100, 1108]],
      [
        'down, however quick',
        [100, 100, 1000],
        [100, 120, 1016],
        [100, 190, 1050],
        [100, 190, 1058],
      ],
      [
        'quick, with a rest before the finger lifts',
        [100, 100, 1000],
        [130, 100, 1050],
        [130, 100, 1500],
      ],
    ] as [string, ...Point[]][])('that is short and %s brings it back', async (_, ...path) => {
      await mount()
      show()

      expect(swipe(...path)).toBe(true)
      expect(isOpen()).toBe(true)
      expect(await drawn()).toEqual({opacity: 1, x: 0, y: 0})
    })

    it('taken over by something else brings it back', async () => {
      await mount()
      show()
      gesture().move(60, 0)
      gesture().terminate(60, 0)

      expect(isOpen()).toBe(true)
      expect(await drawn()).toEqual({opacity: 1, x: 0, y: 0})
    })

    it('goes on when another toast comes meanwhile', async () => {
      await mount()
      show()
      show()

      // One for each toast: a new one would start to count the way of the finger again.
      expect(PanResponder.create).toHaveBeenCalledTimes(2)
    })
  })

  describe('its motion', () => {
    it('fades in from 20 points above, in 250 ms', async () => {
      await mount()
      show()
      const {opacity, transform} = flat(screen.getByTestId(TOAST))

      expect({opacity, y: transform[1].translateY}).toEqual({opacity: 0, y: -20})
      expect(withTiming).toHaveBeenLastCalledWith(1, expect.objectContaining({duration: 250}))
      expect(await drawn()).toEqual({opacity: 1, x: 0, y: 0})
    })

    it('fades out the same way', async () => {
      await mount()
      show()
      act(() => store.hideAll())

      expect(await drawn()).toEqual({opacity: 0, x: 0, y: -20})
    })

    it('plays the entrance once in StrictMode too, which renders everything twice', async () => {
      await render(<StrictMode>{tree()}</StrictMode>, {wrapper: undefined})
      show()

      expect(flat(screen.getByTestId(TOAST)).opacity).toBe(0)
    })

    it('stays out of sight when it was hidden in the tick it was shown', async () => {
      await mount()
      act(() => store.hide(store.show({title: 'Saved', variant: 'success'})))

      // Its first frame, before any motion.
      expect(flat(screen.getByTestId(TOAST)).opacity).toBe(0)
      expect(await drawn()).toMatchObject({opacity: 0})
    })

    describe('with reduced motion', () => {
      beforeEach(() => {
        jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
      })

      it('only fades', async () => {
        await mount()
        show()
        const {opacity, transform} = flat(screen.getByTestId(TOAST))
        expect({opacity, y: transform[1].translateY}).toEqual({opacity: 0, y: 0})
        // Without this Reanimated leaves the whole fade out when the system reduces motion.
        expect(withTiming).toHaveBeenLastCalledWith(
          1,
          expect.objectContaining({duration: 250, reduceMotion: 'Never'})
        )

        act(() => store.hideAll())
        expect(await drawn()).toEqual({opacity: 0, x: 0, y: 0})
      })

      it('fades where the finger left it after a swipe', async () => {
        await mount()
        show()
        gesture().move(60, 0)
        gesture().release(60, 0)

        expect(await drawn()).toEqual({opacity: 0, x: 60, y: 0})
      })
    })
  })

  describe('a finger on it', () => {
    it('stops the time until it lifts', async () => {
      await mount()
      show()
      pass(2000)
      touch('onTouchStart', 'a', ['a'])
      pass(10_000)
      expect(isOpen()).toBe(true)

      touch('onTouchEnd', 'a', [])
      pass(999)
      expect(isOpen()).toBe(true)
      pass(1)
      expect(isOpen()).toBe(false)
    })

    it('stops the time as long as a second one is there too', async () => {
      await mount()
      show()
      touch('onTouchStart', 'a', ['a'])
      touch('onTouchStart', 'b', ['a', 'b'])
      touch('onTouchEnd', 'a', ['b'])
      pass(3000)
      expect(isOpen()).toBe(true)

      touch('onTouchEnd', 'b', [])
      pass(3000)
      expect(isOpen()).toBe(false)
    })

    it('lets the time go on when it lifts while a thumb rests on the page', async () => {
      await mount()
      show()
      touch('onTouchStart', 'a', ['thumb', 'a'])
      touch('onTouchEnd', 'a', ['thumb'])
      pass(3000)

      expect(isOpen()).toBe(false)
    })

    it('counts only its own finger when one lands on the page at the same moment', async () => {
      await mount()
      show()
      // iOS sends one event for both, and names either of them as the one it is about.
      touch('onTouchStart', 'thumb', ['thumb', 'a'], {
        changedTouches: fingers(['thumb', 'a']),
        targetTouches: fingers(['a']),
      })
      pass(3000)
      expect(isOpen()).toBe(true)

      touch('onTouchEnd', 'a', ['thumb'], {targetTouches: fingers(['a'])})
      pass(3000)
      expect(isOpen()).toBe(false)
    })

    it('counts both fingers when they land on it at the same moment', async () => {
      await mount()
      show()
      touch('onTouchStart', 'a', ['a', 'b'], {
        changedTouches: fingers(['a', 'b']),
        targetTouches: fingers(['a', 'b']),
      })
      touch('onTouchEnd', 'a', ['b'], {targetTouches: fingers(['a', 'b'])})
      pass(3000)
      expect(isOpen()).toBe(true)

      touch('onTouchEnd', 'b', [], {targetTouches: fingers(['b'])})
      pass(3000)
      expect(isOpen()).toBe(false)
    })

    it('lets the time go on when the system takes the touch away', async () => {
      await mount()
      show()
      touch('onTouchStart', 'a', ['a'])
      act(() => screen.getByTestId(TOAST).props.onTouchCancel())
      pass(3000)
      expect(isOpen()).toBe(false)

      pass(300)
      // The system gives the name of a finger again: this time 'a' rests on the page.
      show()
      touch('onTouchStart', 'a', ['a'])
      act(() => screen.getByTestId(TOAST).props.onTouchCancel())
      touch('onTouchStart', 'b', ['a', 'b'])
      touch('onTouchEnd', 'b', ['a'])
      pass(3300)
      expect(store.getToasts()).toEqual([])
    })

    it('lets the time go on when the toast is taken off the screen under it', async () => {
      await mount()
      show()
      touch('onTouchStart', 'a', ['a'])
      await screen.unmountAsync()
      pass(3000)

      expect(isOpen()).toBe(false)
    })
  })

  // On Android the window that loses a toast keeps its copy for a moment.
  describe('a finger on one of two copies of it', () => {
    const copies = (...windows: string[]) => (
      <View>
        {windows.map((window) => (
          <View key={window} testID={window}>
            <ToastItem store={store} toast={store.getToasts()[0]!} top={30} reduceMotion={false} />
          </View>
        ))}
      </View>
    )

    it.each([
      ['stops the time when it is on the one that stays', 'new', true],
      ['lets the time go on when it is on the one that goes', 'old', false],
    ])('%s', async (_, touched, open) => {
      show()
      await render(copies('new', 'old'), {wrapper: undefined})
      const copy = within(screen.getByTestId(touched)).getByTestId(TOAST)
      act(() => copy.props.onTouchStart({nativeEvent: {identifier: 'a'}}))
      await screen.rerenderAsync(copies('new'))
      pass(3000)

      expect(isOpen()).toBe(open)
    })
  })

  describe('a tap', () => {
    it('closes it', async () => {
      await mount()
      show()
      fireEvent.press(screen.getByTestId(CARD))

      expect(isOpen()).toBe(false)
    })

    it('does nothing more while it closes', async () => {
      const onPress = jest.fn()
      await mount()
      show(onPress)
      expect(screen.getByTestId(TOAST).props.pointerEvents).toBe('box-none')
      const {onClick} = screen.getByTestId(CARD).props
      act(() => {
        onClick({})
        onClick({})
      })

      expect(onPress).toHaveBeenCalledTimes(1)
      expect(screen.getByTestId(TOAST).props.pointerEvents).toBe('none')
    })
  })
})
