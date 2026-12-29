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

// These are played on the config the toast gave to React Native, with the distance as PanResponder
// counts it. The finger takes its time, so that only the distance counts; see `swipe` for the rest.
const gesture = () => {
  const config = jest.mocked(PanResponder.create).mock.calls.at(-1)![0]
  const {props} = screen.getByTestId(TOAST)
  const finger = (dx: number, dy: number, timestamp: number) => {
    const point = {identifier: 'a', pageX: 200 + dx, pageY: 100 + dy, timestamp}

    return {nativeEvent: {...point, changedTouches: [point], touches: [point]}} as any
  }
  const slowly = (dx: number, dy: number) => {
    props.onTouchStart(finger(0, 0, 0))
    props.onTouchMove?.(finger(dx, dy, 5000))
  }
  const at = (dx: number, dy: number) => [finger(dx, dy, 5000), {dx, dy} as any] as const

  return {
    claims: (dx: number, dy: number) => config.onMoveShouldSetPanResponder!(...at(dx, dy)),
    move: (dx: number, dy: number) => act(() => config.onPanResponderMove!(...at(dx, dy))),
    release: (dx: number, dy: number) =>
      act(() => {
        slowly(dx, dy)
        config.onPanResponderRelease!(...at(dx, dy))
      }),
    terminate: (dx: number, dy: number) =>
      act(() => config.onPanResponderTerminate!(...at(dx, dy))),
  }
}

type Point = [x: number, y: number, at: number]

/**
 * A finger that goes through these points and lifts at the last one. It is played through React
 * Native's own PanResponder, with the history of the touch that React Native keeps, so that the
 * distance is that of a real gesture. A second finger may land, move and lift meanwhile, and
 * `landing` changes the event with which the first one comes down.
 */
const swipe = (path: Point[], second: Point[] = [], landing: object = {}) => {
  const {props} = screen.getByTestId(TOAST)
  const start = path[0]!
  let taken = false
  let before = start
  const named = (identifier: string, [pageX, pageY, timestamp]: Point) => ({
    identifier,
    pageX,
    pageY,
    timestamp,
  })
  const eventOf = (identifier: string, point: Point, onScreen: string[]) => {
    const finger = named(identifier, point)
    const [currentPageX, currentPageY, currentTimeStamp] = identifier === 'a' ? point : before
    const isDown = onScreen.includes('a')

    return {
      nativeEvent: {
        ...finger,
        changedTouches: [finger],
        touches: onScreen.map((name) => (name === identifier ? finger : named(name, before))),
      },
      touchHistory: {
        numberActiveTouches: isDown ? 1 : 0,
        indexOfSingleActiveTouch: 0,
        mostRecentTimeStamp: point[2],
        touchBank: [
          {
            touchActive: isDown,
            startPageX: start[0],
            startPageY: start[1],
            startTimeStamp: start[2],
            currentPageX,
            currentPageY,
            currentTimeStamp,
            previousPageX: before[0],
            previousPageY: before[1],
            previousTimeStamp: before[2],
          },
        ],
      },
    }
  }
  const land = (event: ReturnType<typeof eventOf>) => {
    if (!taken) props.onStartShouldSetResponderCapture(event)
    props.onTouchStart(event)
  }
  const other = (point: Point) =>
    second.some(([, , at]) => at <= point[2]) && point[2] < (second.at(-1)?.[2] ?? 0)

  const steps = [
    ...path.map((point, i) => ({
      at: point[2],
      run: () => {
        const others = other(point) ? ['b'] : []
        if (i === 0) {
          const {nativeEvent, touchHistory} = eventOf('a', point, ['a', ...others])

          return land({nativeEvent: {...nativeEvent, ...landing}, touchHistory})
        }
        if (i === path.length - 1) {
          const up = eventOf('a', point, others)
          if (taken) props.onResponderRelease(up)

          return props.onTouchEnd(up)
        }

        const move = eventOf('a', point, ['a', ...others])
        if (taken) props.onResponderMove(move)
        else {
          props.onMoveShouldSetResponderCapture(move)
          taken = props.onMoveShouldSetResponder(move)
          if (taken) props.onResponderGrant(move)
        }
        props.onTouchMove?.(move)
        before = point
      },
    })),
    ...second.map((point, i) => ({
      at: point[2],
      run: () => {
        if (i === 0) return land(eventOf('b', point, ['a', 'b']))
        if (i === second.length - 1) return props.onTouchEnd(eventOf('b', point, ['a']))
        props.onTouchMove?.(eventOf('b', point, ['a', 'b']))
      },
    })),
  ].sort((one, two) => one.at - two.at)

  act(() => steps.forEach(({run}) => run()))

  return taken
}

/** A straight way from 200, 100 in steps of 8 ms, and the finger lifts where it ends. */
const line = (x: number, y: number, ms: number): Point[] => {
  const count = Math.max(1, Math.round(ms / 8))

  return [
    ...Array.from(
      {length: count + 1},
      (_, i): Point => [200 + (x * i) / count, 100 + (y * i) / count, 1000 + (ms * i) / count]
    ),
    [200 + x, 100 + y, 1000 + ms],
  ]
}
/** The same way, and then on through these points, given from where the finger came down. */
const lineAndThen = (x: number, y: number, ms: number, ...points: Point[]): Point[] => [
  ...line(x, y, ms).slice(0, -1),
  ...points.map(([dx, dy, after]): Point => [200 + dx, 100 + dy, 1000 + ms + after]),
]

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

    it.each<[string, Point[]]>([
      ['up in 150 ms', line(0, -40, 150)],
      ['up in 100 ms', line(0, -40, 100)],
      ['to the left in 150 ms', line(-40, 0, 150)],
      ['to the right in 100 ms', line(40, 0, 100)],
      // As the iPhone simulator sent it: PanResponder counts 24 of the 40 points.
      [
        'up in 150 ms, measured',
        [
          ...[0, 1, 2, 3, 4, 5].map((move): Point => [200, 100 - 8 * move, 1000 + 30 * move]),
          [200, 60, 1150],
        ],
      ],
      ['up after a slow start', lineAndThen(0, -12, 400, [0, -24, 20], [0, -40, 50], [0, -40, 58])],
      ['up after a pull down', lineAndThen(0, 20, 300, [0, -10, 40], [0, -40, 100], [0, -40, 108])],
    ])('as a short quick flick %s closes it', async (_, path) => {
      await mount()
      show()

      expect(swipe(path)).toBe(true)
      expect(isOpen()).toBe(false)
    })

    it('closes it as a flick of one move, of which PanResponder counts nothing', async () => {
      await mount()
      show()
      const config = jest.mocked(PanResponder.create).mock.calls.at(-1)![0]
      const release = config.onPanResponderRelease!
      let given: Record<string, number> = {}
      config.onPanResponderRelease = (event, state) => {
        given = {...state}
        release(event, state)
      }
      // React Native joins the moves that wait for a busy app: 30 points up in 60 ms, at 0.5.
      swipe([
        [200, 100, 1000],
        [200, 70, 1060],
        [200, 70, 1066],
      ])

      // No distance, since that move took the gesture, and a speed counted from the time 0 and not
      // from when the finger came down.
      expect(given).toMatchObject({dx: 0, dy: 0, vx: 0})
      expect(given.vy).toBeCloseTo(-30 / 1060)
      expect(isOpen()).toBe(false)
    })

    it.each<[string, Point[]]>([
      ['short and slow', line(0, -25, 500)],
      [
        'short and slow, in one move',
        [
          [200, 100, 1000],
          [200, 76, 1400],
          [200, 76, 1410],
        ],
      ],
      [
        'short and slow, with a jitter as the finger lifts',
        lineAndThen(0, -22, 600, [0, -25, 8], [0, -25, 9]),
      ],
      [
        'short and quick, with a rest before the finger lifts',
        lineAndThen(40, 0, 100, [40, 0, 400]),
      ],
      ['down, however quick', line(0, 90, 60)],
      [
        'down, and flicked up again',
        lineAndThen(0, 60, 300, [0, 40, 50], [0, 20, 100], [0, 20, 108]),
      ],
      [
        'to the right, and flicked back at a steep angle',
        lineAndThen(40, 0, 300, [32, -12, 30], [26, -24, 60], [26, -24, 68]),
      ],
      [
        'far to the right, and flicked back',
        lineAndThen(120, 0, 400, [105, 0, 50], [80, 0, 100], [80, 0, 108]),
      ],
    ])('that goes %s brings it back', async (_, path) => {
      await mount()
      show()

      expect(swipe(path)).toBe(true)
      expect(isOpen()).toBe(true)
      expect(await drawn()).toEqual({opacity: 1, x: 0, y: 0})
    })

    it('far to the right closes it, also when the finger rolls down as it lifts', async () => {
      await mount()
      show()
      swipe(lineAndThen(200, 0, 500, [200, 4, 8], [200, 4, 9]))

      expect(isOpen()).toBe(false)
    })

    it('that is a tap which slipped leaves it there, with its onPress for the next tap', async () => {
      const onPress = jest.fn()
      await mount()
      show(onPress)

      expect(swipe(line(12, 0, 40))).toBe(true)
      expect(isOpen()).toBe(true)
      expect(onPress).not.toHaveBeenCalled()

      fireEvent.press(screen.getByTestId(CARD))
      expect(onPress).toHaveBeenCalledTimes(1)
      expect(isOpen()).toBe(false)
    })

    describe('with a second finger', () => {
      it('goes on measuring from where the first one came down', async () => {
        await mount()
        show()
        swipe(line(0, -40, 150), [
          [260, 100, 1060],
          [260, 100, 1090],
        ])

        expect(isOpen()).toBe(false)
      })

      it('does not take the way of the second one for its own', async () => {
        await mount()
        show()
        swipe(lineAndThen(0, -25, 500, [0, -25, 30]), [
          [260, 100, 1400],
          [260, 80, 1505],
          [260, 40, 1520],
          [260, 40, 1525],
        ])

        expect(isOpen()).toBe(true)
      })

      it('follows its own when one lands on the page at the same moment', async () => {
        await mount()
        show()
        // iOS sends one event for both, and names either of them as the one it is about.
        const thumb = {identifier: 'thumb', pageX: 40, pageY: 600, timestamp: 1000}
        const own = {identifier: 'a', pageX: 200, pageY: 100, timestamp: 1000}
        swipe(line(0, -40, 150), [], {
          ...thumb,
          changedTouches: [thumb, own],
          targetTouches: [own],
        })

        expect(isOpen()).toBe(false)
      })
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
