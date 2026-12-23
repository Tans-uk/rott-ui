import React, {Profiler, useEffect, useLayoutEffect, useState, type ReactNode} from 'react'

import {
  BackHandler,
  Dimensions,
  I18nManager,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native'

import {act, fireEvent, render, renderAsync, within} from '../../../__tests__/utils/testUtils'
import {settleLists} from '../../../layout/__fixtures__/overlays'
import {
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../../../layout/__fixtures__/postures'
import {getScreenLayout, setInsets, setNativeState} from '../../../layout/screenStore'
import {RottProvider, themeConfig} from '../../../providers'
import {ActionMenuComponent} from '../../ActionMenu'
import {AlertDialogComponent} from '../../AlertDialog'
import {BottomMenu} from '../../BottomMenu'
import {Container} from '../../Container'
import {Content} from '../../Content'
import {Header, type HeaderProps} from '../../Header'
import {ModalComponent} from '../../Modal'
import {TwoPane, type TwoPaneProps} from '../index'

import {useSafeAreaInsets} from 'react-native-safe-area-context'

// Header, Container and this file must share the live themeConfig, not the setup's static copies.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

// Installed without types; only the parts used here.
const {create} = require('react-test-renderer') as {
  create: (element: ReactNode) => {toJSON: () => unknown; unmount: () => void}
}

const ROOT = 'two-pane'
const FIRST = 'two-pane-first'
const SECOND = 'two-pane-second'
const ROW_BACK = 'two-pane-back'
const BAR_BACK = 'two-pane-side-bar-back'
const HEADER_LEFT = 'header-left-pressable-test-id'

type Rendered = Awaited<ReturnType<typeof render>>
type Box = {x: number; y: number; width: number; height: number}

const hidden = {includeHiddenElements: true}
const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, any>
const paneStyle = (view: Rendered, testID: string) =>
  flat(view.getByTestId(testID, hidden).props.style)

/** The one measureInWindow all mocked Views share. It answers nothing until a test gives a box. */
const {measureInWindow} = jest.requireActual('react-native/jest/MockNativeMethods').default as {
  measureInWindow: jest.Mock
}
const measureAs = (box: Box) =>
  measureInWindow.mockImplementation((callback) => callback(box.x, box.y, box.width, box.height))

/** The layout event alone: it tells the place in the parent. */
const layoutInParent = async (view: Rendered, box: Box) => {
  await act(async () => {
    fireEvent(view.getByTestId(ROOT), 'layout', {nativeEvent: {layout: box}})
  })
}
/** A layout whose place in the parent is also the one in the window, as in a Container. */
const layout = (view: Rendered, box: Box) => {
  measureAs(box)

  return layoutInParent(view, box)
}
/** Which panes can be seen and are read by a screen reader. */
const shown = (view: Rendered) =>
  [FIRST, SECOND].filter((testID) => {
    const pane = view.queryByTestId(testID, hidden)
    if (!pane) return false
    const isHidden = flat(pane.props.style).display === 'none'
    expect(pane.props.accessibilityElementsHidden).toBe(isHidden)
    expect(pane.props.importantForAccessibility).toBe(isHidden ? 'no-hide-descendants' : 'auto')

    return !isHidden
  })
const backs = (view: Rendered) => view.queryAllByRole('button', {name: 'Back'})
const backIds = (view: Rendered) => backs(view).map(({props}) => props.testID)
const barButtons = (view: Rendered) =>
  within(view.getByTestId('side-bar'))
    .getAllByRole('button')
    .map(({props}) => props.testID)

const setWindow = (width: number, height: number) => {
  setNativeState(null)
  Dimensions.set({
    window: {...Dimensions.get('window'), width, height},
    screen: {...Dimensions.get('screen'), width, height},
  })
  setInsets({top: 0, right: 0, bottom: 0, left: 0})
}

/** The new window and insets with the native values of the previous posture. */
const setStale = (from: PostureName, to: PostureName) => {
  setPosture(to)
  setNativeState(postures[from].native)
}

const Screen = ({
  header = {title: 'Title'},
  children,
  ...props
}: Partial<TwoPaneProps> & {header?: HeaderProps | null; children?: ReactNode}) => (
  <Container>
    {header && <Header {...header} />}
    <TwoPane first={<Text>List</Text>} second={<Text>Detail</Text>} {...props} />
    {children}
  </Container>
)

beforeEach(() => {
  // The provider feeds the store from this hook; the setup's stand-in would report no insets.
  jest.mocked(useSafeAreaInsets).mockImplementation(() => getScreenLayout().insets)
})

afterEach(async () => {
  await act(async () => resetPosture())
  I18nManager.isRTL = false
  measureInWindow.mockReset()
  jest.restoreAllMocks()
})

describe('the panes', () => {
  it.each(['openLeft', 'openRight'] as const)('are side by side: %s', async (name) => {
    setPosture(name)
    const view = await render(<Screen />)
    await layout(view, {x: 0, y: 56, width: 867, height: 613})

    expect(shown(view)).toEqual([FIRST, SECOND])
    expect(paneStyle(view, ROOT)).toMatchObject({flex: 1, flexDirection: 'row'})
    expect(paneStyle(view, FIRST).width).toBe(475.5)
    // What is left of the 867: 391.5.
    expect(paneStyle(view, SECOND)).toMatchObject({flex: 1})
    expect(paneStyle(view, SECOND).width).toBeUndefined()
  })

  it('keep their size half open and clear the fold', async () => {
    setPosture('openLeft')
    const view = await render(<Screen />)
    await layout(view, {x: 0, y: 56, width: 867, height: 613})
    const before = [paneStyle(view, FIRST), paneStyle(view, SECOND)]
    expect(before[0]!.paddingEnd ?? 0).toBe(0)
    expect(before[1]!.paddingStart ?? 0).toBe(0)

    await act(async () => setPosture('halfOpen'))
    expect(paneStyle(view, FIRST)).toEqual({...before[0], paddingEnd: 20})
    expect(paneStyle(view, SECOND)).toEqual({...before[1], paddingStart: 20})
  })

  it('are stacked upright and meet at the middle of the window', async () => {
    setPosture('upright')
    const view = await render(<Screen />)
    await layout(view, {x: 0, y: 138, width: 669, height: 813})

    expect(shown(view)).toEqual([FIRST, SECOND])
    expect(paneStyle(view, ROOT).flexDirection).toBe('column')
    expect(138 + paneStyle(view, FIRST).height).toBe(475.5)
    expect(paneStyle(view, SECOND)).toMatchObject({flex: 1})
  })

  it.each([
    'closed',
    'closedLandscapeLeft',
    'closedLandscapeRight',
    'splitLeft',
    'splitRight',
  ] as const)('are shown one at a time: %s', async (name) => {
    setPosture(name)
    const view = await render(<Screen />)
    expect(shown(view)).toEqual([FIRST])
    expect(paneStyle(view, FIRST)).toEqual({flex: 1})

    await view.rerenderAsync(<Screen showSecond />)
    expect(shown(view)).toEqual([SECOND])
    expect(paneStyle(view, SECOND)).toEqual({flex: 1})
  })

  it.each([
    [390, 844, [FIRST]],
    [844, 390, [FIRST]],
    [1024, 768, [FIRST, SECOND]],
  ])('on another device, %s by %s', async (width, height, panes) => {
    setWindow(width, height)
    const view = await render(<Screen />)
    await layout(view, {x: 0, y: 56, width, height: height - 56})

    expect(shown(view)).toEqual(panes)
    if (panes.length === 2) expect(paneStyle(view, FIRST).width).toBe(512)
  })

  it('are both there as soon as the window is the unfolded one', async () => {
    setPosture('closed')
    const view = await render(<Screen showSecond />)

    await act(async () => setStale('closed', 'openLeft'))
    expect(shown(view)).toEqual([FIRST, SECOND])
    expect(paneStyle(view, FIRST).width).toBe(475.5)
    expect(paneStyle(view, FIRST).paddingEnd ?? 0).toBe(0)

    await act(async () => setPosture('halfOpen'))
    expect(paneStyle(view, FIRST)).toMatchObject({width: 475.5, paddingEnd: 20})
  })

  it('take the first one the leading side in a right-to-left language', async () => {
    I18nManager.isRTL = true
    setPosture('halfOpen')
    const view = await render(<Screen />)

    // React Native turns the row around: the first pane is on the right, between the middle and
    // the strip, which stays on the right.
    expect(paneStyle(view, ROOT).flexDirection).toBe('row')
    expect(paneStyle(view, FIRST)).toMatchObject({width: 391.5, paddingEnd: 20})
    expect(paneStyle(view, SECOND)).toMatchObject({flex: 1, paddingStart: 20})
  })

  it.each(['closed', 'openLeft', 'halfOpen', 'upright', 'splitLeft'] as const)(
    'are only the first when there is no second: %s',
    async (name) => {
      setPosture(name)
      const view = await render(<Screen second={undefined} showSecond onBack={jest.fn()} />)

      expect(shown(view)).toEqual([FIRST])
      expect(paneStyle(view, FIRST)).toEqual({flex: 1})
      expect(backs(view)).toHaveLength(0)

      for (const nothing of [null, false]) {
        await view.rerenderAsync(<Screen second={nothing} showSecond onBack={jest.fn()} />)
        expect(shown(view)).toEqual([FIRST])
        expect(backs(view)).toHaveLength(0)
      }
    }
  )

  it('takes a testID', async () => {
    const view = await render(<TwoPane testID='orders' first={null} />)

    expect(view.getByTestId('orders')).toBeOnTheScreen()
  })
})

describe('where the component is', () => {
  it('is taken from the window, before the first layout event', async () => {
    measureAs({x: 0, y: 200, width: 669, height: 751})
    setPosture('upright')
    const view = await render(<Screen />)
    expect(paneStyle(view, FIRST).height).toBe(275.5)

    // In a View of the app's: the event only knows the place in that View.
    await layoutInParent(view, {x: 0, y: 0, width: 669, height: 751})
    expect(paneStyle(view, FIRST).height).toBe(275.5)
  })

  it('is not taken while a transition holds the screen outside the window', async () => {
    measureAs({x: 951, y: 0, width: 867, height: 669})
    setPosture('openLeft')
    const view = await render(<Screen />)
    await layoutInParent(view, {x: 0, y: 0, width: 867, height: 669})

    expect(paneStyle(view, FIRST).width).toBe(475.5)
  })

  // The window is the new one, the native layout still the old one. A box that does not fit the
  // new window is left out; one that does can put the split off until the layout event arrives.
  // Both panes have room all the same.
  it.each([
    ['closed', 'openLeft', {x: 0, y: 56, width: 382, height: 622}, 475.5, 475.5],
    ['splitRight', 'openLeft', {x: 0, y: 56, width: 385, height: 613}, 192.5, 475.5],
    ['closed', 'upright', {x: 0, y: 56, width: 382, height: 622}, 419.5, 337.5],
    ['openLeft', 'upright', {x: 0, y: 56, width: 867, height: 613}, 393.5, 337.5],
  ] as const)('can be the old one for a moment: %s to %s', async (from, to, old, late, settled) => {
    setPosture(from)
    const view = await render(<Screen />)
    await layout(view, old)
    const size = () => paneStyle(view, FIRST)[to === 'upright' ? 'height' : 'width']

    await act(async () => setPosture(to))
    expect(shown(view)).toEqual([FIRST, SECOND])
    expect(size()).toBe(late)
    // The second pane gets the rest of the component, which is there too.
    expect(size()).toBeLessThan(to === 'upright' ? 813 : 867)

    await layout(
      view,
      to === 'upright'
        ? {x: 0, y: 138, width: 669, height: 813}
        : {x: 0, y: 56, width: 867, height: 613}
    )
    expect(size()).toBe(settled)
  })

  it('splits the component evenly when the middle of the window is not in it', async () => {
    setPosture('halfOpen')
    const view = await render(<Screen />)
    await layout(view, {x: 500, y: 0, width: 367, height: 669})

    expect(paneStyle(view, FIRST)).toMatchObject({width: 183.5})
    expect(paneStyle(view, FIRST).paddingEnd ?? 0).toBe(0)
  })
})

describe('a measurement outside the window', () => {
  const OUTSIDE = {x: 669, y: 200, width: 669, height: 751}
  const INSIDE = {x: 0, y: 200, width: 669, height: 751}
  // Not where it is: the split must never come from this one.
  const IN_PARENT = {x: 0, y: 0, width: 669, height: 751}
  // The middle of the window, 475.5, below the top inset of 82.
  const RESTING = 393.5
  let frames: Map<number, () => void>
  let now: number

  const nextFrame = (after = 16) =>
    act(async () => {
      now += after
      const due = [...frames.values()]
      frames.clear()
      due.forEach((callback) => callback())
    })
  const height = (view: Rendered) => paneStyle(view, FIRST).height

  beforeEach(() => {
    frames = new Map()
    now = 1000
    let last = 0
    jest.spyOn(Date, 'now').mockImplementation(() => now)
    jest.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((callback) => {
      last += 1
      frames.set(last, () => callback(now))

      return last
    })
    jest.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation((id) => {
      frames.delete(id as number)
    })
    setPosture('upright')
    measureAs(OUTSIDE)
  })

  it('is repeated each frame until one is inside', async () => {
    const view = await render(<TwoPane first={null} second={<Text>Detail</Text>} />)
    await layoutInParent(view, IN_PARENT)
    expect(height(view)).toBe(RESTING)
    // The layout event took over from the first measurement instead of adding to it.
    expect(frames.size).toBe(1)

    measureInWindow.mockClear()
    await nextFrame()
    await nextFrame()
    expect(measureInWindow).toHaveBeenCalledTimes(2)
    expect(height(view)).toBe(RESTING)

    measureAs(INSIDE)
    await nextFrame()
    expect(height(view)).toBe(275.5)
    expect(frames.size).toBe(0)
  })

  it('is given up after two seconds, for the place on a resting screen', async () => {
    const view = await render(<TwoPane first={null} second={<Text>Detail</Text>} />)
    await layoutInParent(view, IN_PARENT)
    await nextFrame(1900)
    expect(frames.size).toBe(1)
    await nextFrame(200)
    expect(frames.size).toBe(0)
    expect(height(view)).toBe(RESTING)

    // The next layout starts again.
    await layoutInParent(view, IN_PARENT)
    expect(frames.size).toBe(1)
    measureAs(INSIDE)
    await nextFrame()
    expect(height(view)).toBe(275.5)
  })

  it('leaves the accepted one in place', async () => {
    measureAs(INSIDE)
    const view = await render(<TwoPane first={null} second={<Text>Detail</Text>} />)
    measureAs(OUTSIDE)
    await layoutInParent(view, IN_PARENT)
    await nextFrame()

    expect(height(view)).toBe(275.5)
  })

  it('is not repeated for a window that is gone, or after the component', async () => {
    const view = await render(<TwoPane first={null} second={<Text>Detail</Text>} />)
    expect(frames.size).toBe(1)

    measureAs({x: 0, y: 56, width: 867, height: 613})
    await act(async () => setPosture('openLeft'))
    expect(frames.size).toBe(0)
    expect(paneStyle(view, FIRST).width).toBe(475.5)

    measureAs({x: 951, y: 0, width: 867, height: 613})
    await layoutInParent(view, IN_PARENT)
    expect(frames.size).toBe(1)
    await view.unmountAsync()
    expect(frames.size).toBe(0)
  })

  it('does not count when it answers late, after the window changed', async () => {
    let answer = (..._: number[]) => {}
    measureInWindow.mockImplementation((callback) => (answer = callback))
    const view = await render(<TwoPane first={null} second={<Text>Detail</Text>} />)
    const late = answer

    measureAs({x: 100, y: 56, width: 767, height: 613})
    await act(async () => setPosture('openLeft'))
    expect(paneStyle(view, FIRST).width).toBe(375.5)
    await act(async () => late(0, 200, 669, 751))
    expect(paneStyle(view, FIRST).width).toBe(375.5)
  })
})

describe('Back in the side bar', () => {
  it.each([
    'closed',
    'closedLandscapeLeft',
    'closedLandscapeRight',
    'splitLeft',
    'splitRight',
  ] as const)('%s', async (name) => {
    setPosture(name)
    const onBack = jest.fn()
    const view = await render(<Screen showSecond onBack={onBack} />)

    expect(barButtons(view)).toEqual([BAR_BACK])
    expect(backs(view)).toHaveLength(1)
    const {width, height} = flat(view.getByTestId(BAR_BACK).props.style)
    expect(width).toBeGreaterThanOrEqual(44)
    expect(height).toBeGreaterThanOrEqual(44)

    fireEvent.press(view.getByTestId(BAR_BACK))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it("comes before the Header's own buttons and leaves when it is not offered", async () => {
    setPosture('closed')
    const header: HeaderProps = {
      leftIcon: {name: 'user', accessibilityLabel: 'Profile', onPress: () => {}},
      rightIcon: {name: 'search', accessibilityLabel: 'Search', onPress: () => {}},
    }
    const view = await render(<Screen header={header} showSecond onBack={jest.fn()} />)
    const own = [HEADER_LEFT, 'header-right-pressable-test-id']
    expect(barButtons(view)).toEqual([BAR_BACK, ...own])

    await view.rerenderAsync(<Screen header={header} onBack={jest.fn()} />)
    expect(barButtons(view)).toEqual(own)

    await view.rerenderAsync(<Screen header={header} showSecond onBack={jest.fn()} />)
    expect(barButtons(view)).toEqual([BAR_BACK, ...own])

    await act(async () => setPosture('openLeft'))
    expect(barButtons(view)).toEqual(own)

    await act(async () => setPosture('closed'))
    expect(barButtons(view)).toEqual([BAR_BACK, ...own])

    await view.rerenderAsync(<Screen header={header} showSecond />)
    expect(barButtons(view)).toEqual(own)
  })

  it('is in the Header for as long as the bar is late, then moves', async () => {
    setPosture('upright')
    const view = await render(<Screen showSecond onBack={jest.fn()} />)
    expect(backs(view)).toHaveLength(0)

    await act(async () => setStale('upright', 'closed'))
    expect(backs(view).map(({props}) => props.testID)).toEqual([HEADER_LEFT])

    await act(async () => setPosture('closed'))
    expect(backs(view).map(({props}) => props.testID)).toEqual([BAR_BACK])
  })

  it('goes with the component', async () => {
    setPosture('closed')
    const App = ({there}: {there: boolean}) => (
      <Container>
        {there && (
          <TwoPane first={null} second={<Text>Detail</Text>} showSecond onBack={jest.fn()} />
        )}
      </Container>
    )
    const view = await render(<App there />)
    expect(barButtons(view)).toEqual([BAR_BACK])

    await view.rerenderAsync(<App there={false} />)
    expect(view.queryByTestId('side-bar')).toBeNull()
  })

  it.each([
    ['white', 'grey-900'],
    ['grey-900', 'white'],
  ] as const)('can be read on a %s Container', async (ground, icon) => {
    setPosture('closed')
    const view = await render(
      <Container backgroundColor={ground}>
        <TwoPane first={null} second={<Text>Detail</Text>} showSecond onBack={jest.fn()} />
      </Container>
    )

    expect(within(view.getByTestId(BAR_BACK)).getByTestId('mock-icon').props.fill).toBe(
      themeConfig.colors[icon]
    )
  })

  it('calls the onBack of the latest render', async () => {
    setPosture('closed')
    const [old, latest] = [jest.fn(), jest.fn()]
    const view = await render(<Screen showSecond onBack={old} />)
    await view.rerenderAsync(<Screen showSecond onBack={latest} />)
    fireEvent.press(view.getByTestId(BAR_BACK))

    expect(old).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledTimes(1)
  })
})

describe('Back of a Header that has its own', () => {
  it.each(['closed', 'plainPhone'] as const)(
    'is the Back of the pane while the second shows alone: %s',
    async (name) => {
      setPosture(name)
      const [own, icon, onBack] = [jest.fn(), jest.fn(), jest.fn()]
      const header: HeaderProps = {back: true, title: 'Title', goBackFunction: own}
      const view = await render(<Screen header={header} showSecond onBack={onBack} />)

      expect(backIds(view)).toEqual([HEADER_LEFT])
      if (name === 'closed') expect(barButtons(view)).toEqual([HEADER_LEFT])
      fireEvent.press(view.getByTestId(HEADER_LEFT))
      expect(onBack).toHaveBeenCalledTimes(1)
      expect(own).not.toHaveBeenCalled()

      await view.rerenderAsync(<Screen header={header} onBack={onBack} />)
      expect(backIds(view)).toEqual([HEADER_LEFT])
      fireEvent.press(view.getByTestId(HEADER_LEFT))
      expect(own).toHaveBeenCalledTimes(1)
      expect(onBack).toHaveBeenCalledTimes(1)

      // The icon given with back only changes how the chevron looks and what else it does.
      const named: HeaderProps = {
        ...header,
        leftIcon: {
          name: 'user',
          onPress: icon,
          accessibilityLabel: 'Close the form',
          accessibilityHint: 'Loses the form',
        },
      }
      await view.rerenderAsync(<Screen header={named} showSecond onBack={onBack} />)
      expect(backIds(view)).toEqual([HEADER_LEFT])
      expect(view.getByTestId(HEADER_LEFT).props.accessibilityHint).toBeUndefined()
      fireEvent.press(view.getByTestId(HEADER_LEFT))
      expect(icon).not.toHaveBeenCalled()
      expect(onBack).toHaveBeenCalledTimes(2)
    }
  )

  it('is its own again while both panes show, and without onBack', async () => {
    setPosture('closed')
    const own = jest.fn()
    const header: HeaderProps = {back: true, goBackFunction: own}
    const onBack = jest.fn()
    const view = await render(<Screen header={header} showSecond onBack={onBack} />)

    for (const name of ['openLeft', 'upright'] as const) {
      await act(async () => setPosture(name))
      expect(backIds(view)).toEqual([HEADER_LEFT])
      fireEvent.press(view.getByTestId(HEADER_LEFT))
    }
    expect(own).toHaveBeenCalledTimes(2)

    await act(async () => setPosture('closed'))
    expect(backIds(view)).toEqual([HEADER_LEFT])
    fireEvent.press(view.getByTestId(HEADER_LEFT))
    expect(onBack).toHaveBeenCalledTimes(1)

    await view.rerenderAsync(<Screen header={header} showSecond />)
    fireEvent.press(view.getByTestId(HEADER_LEFT))
    expect(own).toHaveBeenCalledTimes(3)
  })

  it.each(['closed', 'plainPhone'] as const)(
    'is its own again when the component unmounts while it has it: %s',
    async (name) => {
      setPosture(name)
      const [own, onBack] = [jest.fn(), jest.fn()]
      const App = ({there}: {there: boolean}) => (
        <Container>
          <Header back goBackFunction={own} />
          {there && (
            <TwoPane first={null} second={<Text>Detail</Text>} showSecond onBack={onBack} />
          )}
        </Container>
      )
      const view = await render(<App there />)
      fireEvent.press(view.getByTestId(HEADER_LEFT))
      expect(onBack).toHaveBeenCalledTimes(1)
      expect(own).not.toHaveBeenCalled()

      await view.rerenderAsync(<App there={false} />)
      expect(backIds(view)).toEqual([HEADER_LEFT])
      fireEvent.press(view.getByTestId(HEADER_LEFT))
      expect(own).toHaveBeenCalledTimes(1)
      expect(onBack).toHaveBeenCalledTimes(1)
    }
  )

  it.each<[string, PostureName | 'plainPhone', Partial<TwoPaneProps>]>([
    ['the first shows, closed', 'closed', {onBack: jest.fn()}],
    ['the first shows, on a phone', 'plainPhone', {onBack: jest.fn()}],
    ['there is no onBack, closed', 'closed', {showSecond: true}],
    ['there is no onBack, on a phone', 'plainPhone', {showSecond: true}],
  ])('is its own when nothing ever asks for it: %s', async (_, name, props) => {
    setPosture(name)
    const own = jest.fn()
    const view = await render(<Screen header={{back: true, goBackFunction: own}} {...props} />)

    expect(backIds(view)).toEqual([HEADER_LEFT])
    fireEvent.press(view.getByTestId(HEADER_LEFT))
    expect(own).toHaveBeenCalledTimes(1)
    if (props.onBack) expect(props.onBack).not.toHaveBeenCalled()
  })

  it('works with preventGoBack', async () => {
    setPosture('plainPhone')
    const onBack = jest.fn()
    const view = await render(
      <Screen header={{back: true, preventGoBack: true}} showSecond onBack={onBack} />
    )
    fireEvent.press(view.getByTestId(HEADER_LEFT))

    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it.each(['closed', 'plainPhone'] as const)(
    'is enabled and calls onBack alone, whatever the leftIcon beside back says: %s',
    async (name) => {
      setPosture(name)
      const onBack = jest.fn()
      const own = {
        onPress: jest.fn(),
        onLongPress: jest.fn(),
        onPressIn: jest.fn(),
        onPressOut: jest.fn(),
      }
      const header: HeaderProps = {
        back: true,
        leftIcon: {name: 'user', disabled: true, accessibilityState: {disabled: true}, ...own},
      }
      const pressEveryWay = (view: Rendered) => {
        for (const event of ['pressIn', 'longPress', 'pressOut', 'press']) {
          fireEvent(view.getByTestId(HEADER_LEFT), event)
        }
      }
      const view = await render(<Screen header={header} showSecond onBack={onBack} />)

      expect(view.getByTestId(HEADER_LEFT)).toBeEnabled()
      pressEveryWay(view)
      expect(onBack).toHaveBeenCalledTimes(1)
      for (const handler of Object.values(own)) expect(handler).not.toHaveBeenCalled()

      // Its own again, with everything the app gave it.
      await view.rerenderAsync(<Screen header={header} onBack={onBack} />)
      expect(view.getByTestId(HEADER_LEFT)).toBeDisabled()

      const enabled: HeaderProps = {
        ...header,
        goBackFunction: jest.fn(),
        leftIcon: {name: 'user', ...own},
      }
      await view.rerenderAsync(<Screen header={enabled} onBack={onBack} />)
      pressEveryWay(view)
      for (const handler of Object.values(own)) expect(handler).toHaveBeenCalledTimes(1)
      expect(onBack).toHaveBeenCalledTimes(1)
    }
  )

  it('is used before the free side of an earlier Header', async () => {
    setPosture('plainPhone')
    const view = await render(
      <Screen showSecond onBack={jest.fn()}>
        <Header back />
      </Screen>
    )

    expect(backIds(view)).toEqual([HEADER_LEFT])
  })

  it('stays with its own screen', async () => {
    setPosture('plainPhone')
    const [below, above] = [jest.fn(), jest.fn()]
    const view = await render(
      <>
        <Screen header={{back: true, goBackFunction: below}} />
        <Screen showSecond onBack={above} />
      </>
    )
    const [first, second] = view.getAllByTestId(HEADER_LEFT)
    fireEvent.press(first!)
    expect(below).toHaveBeenCalledTimes(1)
    expect(above).not.toHaveBeenCalled()

    fireEvent.press(second!)
    expect(above).toHaveBeenCalledTimes(1)
  })
})

describe('two on one screen', () => {
  const App = ({a, b, ...calls}: {a: boolean; b: boolean; onA: () => void; onB: () => void}) => (
    <Container>
      <TwoPane first={null} second={<Text>A</Text>} showSecond={a} onBack={calls.onA} />
      <TwoPane first={null} second={<Text>B</Text>} showSecond={b} onBack={calls.onB} />
    </Container>
  )

  // As Android's back button: the last one added is asked first.
  it.each([
    ['closed', BAR_BACK],
    ['plainPhone', ROW_BACK],
  ] as const)('offer one Back, of the one opened last: %s', async (name, testID) => {
    setPosture(name)
    const calls = {onA: jest.fn(), onB: jest.fn()}
    const view = await render(<App a={false} b {...calls} />)
    expect(backIds(view)).toEqual([testID])

    await view.rerenderAsync(<App a b {...calls} />)
    expect(backIds(view)).toEqual([testID])
    fireEvent.press(view.getByTestId(testID))
    expect(calls.onA).toHaveBeenCalledTimes(1)

    await view.rerenderAsync(<App a={false} b {...calls} />)
    expect(backIds(view)).toEqual([testID])
    fireEvent.press(view.getByTestId(testID))
    expect(calls.onB).toHaveBeenCalledTimes(1)
    expect(calls.onA).toHaveBeenCalledTimes(1)

    await view.rerenderAsync(<App a={false} b={false} {...calls} />)
    expect(backs(view)).toHaveLength(0)
  })
})

describe('the keyboard', () => {
  const dismissed = () => jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {})

  it('closes when the other pane takes over', async () => {
    const dismiss = dismissed()
    setPosture('closed')
    const view = await render(<Screen />)
    expect(dismiss).not.toHaveBeenCalled()

    await view.rerenderAsync(<Screen showSecond />)
    expect(dismiss).toHaveBeenCalledTimes(1)
    await view.rerenderAsync(<Screen showSecond onBack={jest.fn()} />)
    expect(dismiss).toHaveBeenCalledTimes(1)
    await view.rerenderAsync(<Screen />)
    expect(dismiss).toHaveBeenCalledTimes(2)
  })

  it('stays while the phone folds and turns', async () => {
    const dismiss = dismissed()
    setPosture('closed')
    const view = await render(<Screen showSecond />)
    for (const name of ['openLeft', 'halfOpen', 'upright', 'splitLeft', 'closed'] as const) {
      await act(async () => setPosture(name))
    }

    expect(view.getByText('Detail')).toBeOnTheScreen()
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('stays while both panes show', async () => {
    const dismiss = dismissed()
    setPosture('openLeft')
    const view = await render(<Screen />)
    await view.rerenderAsync(<Screen showSecond />)
    await view.rerenderAsync(<Screen />)
    expect(shown(view)).toEqual([FIRST, SECOND])
    expect(dismiss).not.toHaveBeenCalled()

    // The same change with one pane does close it.
    await act(async () => setPosture('closed'))
    await view.rerenderAsync(<Screen showSecond />)
    expect(dismiss).toHaveBeenCalledTimes(1)
  })

  it('stays when there is no second to take over', async () => {
    const dismiss = dismissed()
    setPosture('closed')
    const view = await render(<Screen second={undefined} />)
    await view.rerenderAsync(<Screen second={undefined} showSecond />)
    await view.rerenderAsync(<Screen second={undefined} />)

    expect(shown(view)).toEqual([FIRST])
    expect(dismiss).not.toHaveBeenCalled()
  })
})

describe('the keyboard while the panes are stacked', () => {
  // Half open its top is at 505, 29.5 below where the panes meet.
  const HEIGHT = 446
  const mounted = jest.fn()
  type Coordinates = {height: number; screenY?: number}
  /** Replaces the keyboard's events; returns what shows it, moves it, or hides it (height 0). */
  const captureKeyboard = () => {
    const listeners: Record<string, Set<(event: unknown) => void>> = {}
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((
      event: string,
      listener: (event: unknown) => void
    ) => {
      const set = (listeners[event] ??= new Set())
      set.add(listener)

      return {remove: () => set.delete(listener)}
    }) as never)

    return (
      height: number,
      event = height ? 'keyboardWillShow' : 'keyboardWillHide',
      endCoordinates: Coordinates = {height, screenY: Dimensions.get('window').height - height}
    ) => act(async () => listeners[event]?.forEach((listener) => listener({endCoordinates})))
  }
  const Field = ({name}: {name: string}) => {
    useEffect(() => mounted(name), [])

    return <TextInput testID={name} defaultValue={name} />
  }
  const App = (props: Partial<TwoPaneProps> & {header?: HeaderProps | null}) => (
    <Screen first={<Field name='a' />} second={<Field name='b' />} {...props} />
  )
  /**
   * The focused field is in this pane, or in none. As React Native does, measureLayout fails for
   * a view that is no ancestor and for one that is not displayed.
   */
  const focusIn = (testID: string | null) =>
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue({
      measureLayout: (
        pane: {props: {testID: string; style: unknown}},
        onSuccess: (...box: number[]) => void,
        onFail: () => void
      ) =>
        pane.props.testID === testID && flat(pane.props.style).display !== 'none'
          ? onSuccess(0, 0, 100, 44)
          : onFail(),
    } as never)
  const tick = () =>
    act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  const upright = async (props?: React.ComponentProps<typeof App>) => {
    const view = await render(<App {...props} />)
    await layout(view, {x: 0, y: 138, width: 669, height: 813})

    return view
  }

  beforeEach(() => {
    mounted.mockClear()
    setPosture('upright')
  })

  it.each([
    [SECOND, FIRST],
    [FIRST, SECOND],
  ])('leaves the pane with the focused field: %s', async (focused, other) => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {})
    const back = jest.spyOn(BackHandler, 'addEventListener')
    const keyboard = captureKeyboard()
    // The app's choice is as unimportant as it is while both show.
    const props = {showSecond: focused === FIRST, onBack: jest.fn()}
    const view = await upright(props)
    const before = [paneStyle(view, FIRST), paneStyle(view, SECOND)]
    const fields = [view.getByTestId('a'), view.getByTestId('b')]

    focusIn(focused)
    await keyboard(HEIGHT)
    expect(shown(view)).toEqual([focused])
    // It ends where the keyboard begins: 951 - 505.
    expect(paneStyle(view, focused)).toEqual({flex: 1, paddingBottom: 446})
    expect(paneStyle(view, other)).toEqual({display: 'none'})
    expect(backs(view)).toHaveLength(0)

    await view.rerenderAsync(<App {...props} showSecond={!props.showSecond} />)
    expect(shown(view)).toEqual([focused])
    expect(backs(view)).toHaveLength(0)

    await keyboard(0)
    expect(shown(view)).toEqual([FIRST, SECOND])
    expect([paneStyle(view, FIRST), paneStyle(view, SECOND)]).toEqual(before)

    expect([view.getByTestId('a'), view.getByTestId('b')]).toEqual(fields)
    expect(mounted).toHaveBeenCalledTimes(2)
    expect(dismiss).not.toHaveBeenCalled()
    expect(back).not.toHaveBeenCalled()
  })

  it('offers no Back without a Header either', async () => {
    const keyboard = captureKeyboard()
    const view = await upright({header: null, showSecond: true, onBack: jest.fn()})
    focusIn(SECOND)
    await keyboard(HEIGHT)

    expect(shown(view)).toEqual([SECOND])
    expect(backs(view)).toHaveLength(0)
  })

  it('leaves both when the focused field is in neither, or none is focused', async () => {
    const keyboard = captureKeyboard()
    const view = await upright()
    focusIn(null)
    await keyboard(HEIGHT)
    expect(shown(view)).toEqual([FIRST, SECOND])

    await keyboard(0)
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(null as never)
    await keyboard(HEIGHT)
    expect(shown(view)).toEqual([FIRST, SECOND])
  })

  it('follows a focus that arrives after the keyboard, or moves to the other pane', async () => {
    const keyboard = captureKeyboard()
    const view = await upright()
    const focus = async (testID: string | null, field: string) => {
      focusIn(testID)
      await act(async () => {
        // As native does: the event goes up from the field.
        fireEvent(view.getByTestId(field, hidden), 'focus')
      })
    }
    await focus(FIRST, 'a')
    expect(shown(view)).toEqual([FIRST, SECOND])

    focusIn(null)
    await keyboard(HEIGHT)
    expect(shown(view)).toEqual([FIRST, SECOND])
    await focus(FIRST, 'a')
    expect(shown(view)).toEqual([FIRST])

    await focus(SECOND, 'b')
    expect(shown(view)).toEqual([SECOND])
    expect(mounted).toHaveBeenCalledTimes(2)
  })

  it('gives the other pane back when the focus leaves both and it stays up', async () => {
    const keyboard = captureKeyboard()
    const view = await upright()
    focusIn(SECOND)
    await keyboard(HEIGHT)
    expect(shown(view)).toEqual([SECOND])

    // To the next field of the same pane: nothing is focused for a moment.
    const focused = jest.mocked(TextInput.State.currentlyFocusedInput)
    const before = focused()
    await act(async () => {
      focused.mockReturnValue(null as never)
      fireEvent(view.getByTestId('b'), 'blur')
      focused.mockReturnValue(before)
    })
    await tick()
    expect(shown(view)).toEqual([SECOND])

    // To a field outside, such as one in the Header. Its focus does not pass through here.
    await act(async () => {
      fireEvent(view.getByTestId('b'), 'blur')
      focusIn(null)
    })
    await tick()
    expect(shown(view)).toEqual([FIRST, SECOND])
    expect(paneStyle(view, SECOND).paddingBottom).toBeUndefined()
    expect(mounted).toHaveBeenCalledTimes(2)
  })

  it('forgets a lost focus when the component goes', async () => {
    const keyboard = captureKeyboard()
    const view = await upright()
    focusIn(SECOND)
    await keyboard(HEIGHT)
    fireEvent(view.getByTestId('b'), 'blur')
    await view.unmountAsync()
    jest.mocked(TextInput.State.currentlyFocusedInput).mockClear()
    await tick()

    expect(TextInput.State.currentlyFocusedInput).not.toHaveBeenCalled()
  })

  // The panes meet at 475.5, so at 675.5 there are 200 points of the lower one left.
  it.each([
    ['half open', 505, [SECOND]],
    ['flat', 601, [SECOND]],
    ['just too high', 675, [SECOND]],
    ['just low enough', 675.5, [FIRST, SECOND]],
    ['only the bar above a hardware keyboard', 882, [FIRST, SECOND]],
  ])('counts only when it takes the lower pane: %s', async (_, screenY, panes) => {
    const keyboard = captureKeyboard()
    const view = await upright()
    const before = paneStyle(view, SECOND)
    focusIn(SECOND)
    await keyboard(951 - screenY)

    expect(shown(view)).toEqual(panes)
    expect(paneStyle(view, SECOND)).toEqual(
      panes.length === 2 ? before : {flex: 1, paddingBottom: 951 - screenY}
    )
  })

  it('is followed when its height changes', async () => {
    const keyboard = captureKeyboard()
    const view = await upright()
    focusIn(SECOND)
    // Announced before it shows as well, which says nothing yet.
    await keyboard(HEIGHT, 'keyboardWillChangeFrame')
    expect(shown(view)).toEqual([FIRST, SECOND])

    await keyboard(HEIGHT)
    await keyboard(500, 'keyboardWillChangeFrame')
    expect(paneStyle(view, SECOND)).toEqual({flex: 1, paddingBottom: 500})
    await keyboard(480)
    expect(paneStyle(view, SECOND)).toEqual({flex: 1, paddingBottom: 480})
    await keyboard(69, 'keyboardWillChangeFrame')
    expect(shown(view)).toEqual([FIRST, SECOND])
    // All zero is what iOS sends for a keyboard that fades out.
    await keyboard(HEIGHT)
    await keyboard(0, 'keyboardWillChangeFrame', {height: 0, screenY: 0})
    expect(shown(view)).toEqual([FIRST, SECOND])
  })

  it('is placed by its height when it does not tell its top', async () => {
    const keyboard = captureKeyboard()
    const view = await upright()
    focusIn(FIRST)
    await keyboard(HEIGHT, 'keyboardWillShow', {height: HEIGHT})

    expect(paneStyle(view, FIRST)).toEqual({flex: 1, paddingBottom: 446})
  })

  it('takes nothing from a component that ends above it', async () => {
    const keyboard = captureKeyboard()
    const view = await upright()
    // An app that avoids the keyboard itself.
    await layout(view, {x: 0, y: 138, width: 669, height: 360})
    focusIn(SECOND)
    await keyboard(HEIGHT)

    expect(shown(view)).toEqual([SECOND])
    expect(paneStyle(view, SECOND)).toEqual({flex: 1, paddingBottom: 0})
  })

  it('is seen when it is already up as the panes become stacked', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {})
    const keyboard = captureKeyboard()
    jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true)
    jest
      .spyOn(Keyboard, 'metrics')
      .mockReturnValue({screenX: 0, screenY: 505, width: 669, height: HEIGHT})
    focusIn(SECOND)
    setPosture('openLeft')
    const view = await render(<App />)
    expect(shown(view)).toEqual([FIRST, SECOND])

    await act(async () => setPosture('upright'))
    expect(shown(view)).toEqual([SECOND])
    await act(async () => setPosture('openLeft'))
    expect(shown(view)).toEqual([FIRST, SECOND])

    // Closed while nobody listened.
    jest.mocked(Keyboard.isVisible).mockReturnValue(false)
    await keyboard(0)
    await act(async () => setPosture('upright'))
    expect(shown(view)).toEqual([FIRST, SECOND])
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('still closes for a change of the pane after the phone is folded', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {})
    const keyboard = captureKeyboard()
    const view = await upright({showSecond: true})
    focusIn(SECOND)
    await keyboard(HEIGHT)
    await act(async () => setPosture('closed'))
    expect(shown(view)).toEqual([SECOND])
    expect(dismiss).not.toHaveBeenCalled()

    await view.rerenderAsync(<App />)
    expect(shown(view)).toEqual([FIRST])
    expect(dismiss).toHaveBeenCalledTimes(1)
  })

  it.each(['openLeft', 'halfOpen', 'closed', 'plainPhone', 'tablet'] as const)(
    'is not listened to in any other arrangement: %s',
    async (name) => {
      const keyboard = captureKeyboard()
      if (name === 'tablet') setWindow(1024, 768)
      else setPosture(name)
      const renders = jest.fn()
      // The provider has listeners of its own.
      const view = await render(<></>)
      jest.mocked(Keyboard.addListener).mockClear()
      await view.rerenderAsync(
        <Profiler id='panes' onRender={renders}>
          <App />
        </Profiler>
      )
      const before = view.toJSON()
      renders.mockClear()
      focusIn(SECOND)
      await keyboard(HEIGHT)

      expect(Keyboard.addListener).not.toHaveBeenCalled()
      expect(view.getByTestId(ROOT).props.onFocus).toBeUndefined()
      expect(view.toJSON()).toEqual(before)
      expect(renders).not.toHaveBeenCalled()
    }
  )

  it('is no longer listened to after the component', async () => {
    const remove = jest.fn()
    jest.spyOn(Keyboard, 'addListener').mockReturnValue({remove} as never)
    // The provider has listeners of its own.
    const view = await render(<></>)
    jest.mocked(Keyboard.addListener).mockClear()
    await view.rerenderAsync(<App />)
    expect(Keyboard.addListener).toHaveBeenCalledTimes(3)
    remove.mockClear()
    await view.rerenderAsync(<></>)

    expect(remove).toHaveBeenCalledTimes(3)
  })
})

describe('Back with horizontal bars', () => {
  beforeEach(() => setPosture('plainPhone'))

  it("is the left button of the Container's Header", async () => {
    const onBack = jest.fn()
    const view = await render(<Screen onBack={onBack} />)
    expect(backs(view)).toHaveLength(0)

    await view.rerenderAsync(<Screen showSecond onBack={onBack} />)
    expect(backs(view).map(({props}) => props.testID)).toEqual([HEADER_LEFT])
    expect(view.queryByTestId(ROW_BACK)).toBeNull()

    fireEvent.press(view.getByTestId(HEADER_LEFT))
    expect(onBack).toHaveBeenCalledTimes(1)

    await view.rerenderAsync(<Screen onBack={onBack} />)
    expect(backs(view)).toHaveLength(0)
  })

  it('has a target of at least 44 by 44 in a low Header', async () => {
    const view = await render(<Screen header={{height: 10}} showSecond onBack={jest.fn()} />)
    const {minWidth, minHeight, maxHeight} = flat(view.getByTestId(HEADER_LEFT).props.style)

    expect(minWidth).toBeGreaterThanOrEqual(44)
    expect(minHeight).toBeGreaterThanOrEqual(44)
    expect(maxHeight ?? 44).toBeGreaterThanOrEqual(44)
  })

  it("does not call the app's goBack, whatever preventGoBack says", async () => {
    const goBack = jest.spyOn(themeConfig, 'goBack').mockImplementation(() => {})
    const onBack = jest.fn()
    const view = await render(<Screen header={{preventGoBack: true}} showSecond onBack={onBack} />)
    fireEvent.press(view.getByTestId(HEADER_LEFT))

    expect(onBack).toHaveBeenCalledTimes(1)
    expect(goBack).not.toHaveBeenCalled()
  })

  it('works when the Header comes after the panes, or later', async () => {
    const App = ({header}: {header: boolean}) => (
      <Screen header={null} showSecond onBack={jest.fn()}>
        {header && <Header title='Late' />}
      </Screen>
    )
    const view = await render(<App header={false} />)
    expect(backs(view).map(({props}) => props.testID)).toEqual([ROW_BACK])

    await view.rerenderAsync(<App header />)
    expect(backs(view).map(({props}) => props.testID)).toEqual([HEADER_LEFT])

    await view.rerenderAsync(<App header={false} />)
    expect(backs(view).map(({props}) => props.testID)).toEqual([ROW_BACK])
  })

  it.each<[string, HeaderProps | null]>([
    ['there is no Header', null],
    ['it has a left element beside back', {back: true, leftElement: <Text>Left</Text>}],
    [
      'it has a left button',
      {leftIcon: {name: 'user', accessibilityLabel: 'Profile', onPress: () => {}}},
    ],
    ['it has a left element', {leftElement: <Text>Left</Text>}],
  ])('is in a row above the pane when %s', async (_, header) => {
    const onBack = jest.fn()
    const view = await render(<Screen header={header} showSecond onBack={onBack} />)
    const button = view.getByTestId(ROW_BACK)

    expect(button.props.accessibilityRole).toBe('button')
    expect(button.props.accessibilityLabel).toBe('Back')
    expect(flat(button.props.style).height).toBeGreaterThanOrEqual(44)
    expect(flat(button.props.style).width).toBeGreaterThanOrEqual(44)
    expect(shown(view)).toEqual([SECOND])

    fireEvent.press(button)
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('is in the first Header that has room, once', async () => {
    const view = await render(
      <Screen header={{leftIcon: {name: 'user'}}} showSecond onBack={jest.fn()}>
        <Header title='Free' />
        <Header title='Free too' />
      </Screen>
    )

    expect(view.getAllByTestId(HEADER_LEFT, hidden)).toHaveLength(2)
    expect(view.queryByTestId(ROW_BACK)).toBeNull()
  })

  it('is not offered to a Header inside a pane or a Content', async () => {
    const view = await render(
      <Screen
        header={null}
        first={<Header title='Of the first pane' />}
        second={<Header title='Of the second pane' />}
        showSecond
        onBack={jest.fn()}>
        <Content>
          <Header title='Of the content' />
        </Content>
      </Screen>
    )

    expect(view.queryByTestId(HEADER_LEFT, hidden)).toBeNull()
    expect(view.getByTestId(ROW_BACK)).toBeOnTheScreen()
  })

  it('works outside a Container', async () => {
    const view = await render(
      <TwoPane first={null} second={<Text>Detail</Text>} showSecond onBack={jest.fn()} />
    )

    expect(view.getByTestId(ROW_BACK)).toBeOnTheScreen()
  })

  it('is in the Header on a Duo with the side bar switched off', async () => {
    setPosture('closed')
    const view = await render(<Screen showSecond onBack={jest.fn()} />, {
      wrapper: ({children}: {children: ReactNode}) => (
        <RottProvider config={{layout: {sideBar: 'off'}}}>{children}</RottProvider>
      ),
    })

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(backs(view).map(({props}) => props.testID)).toEqual([HEADER_LEFT])
  })

  it.each([
    ['closed', BAR_BACK],
    ['plainPhone', ROW_BACK],
  ] as const)('follows the language of the provider: %s', async (name, testID) => {
    setPosture(name)
    const onBack = jest.fn()
    const screen = <Screen header={null} showSecond onBack={onBack} />
    const withLanguage = (language: string) => (
      <RottProvider config={{options: {language: {name: language}}} as never}>
        {screen}
      </RottProvider>
    )
    const view = await renderAsync(withLanguage('en-US'))
    expect(view.getByTestId(testID).props.accessibilityLabel).toBe('Back')

    await view.rerenderAsync(withLanguage('tr-TR'))
    expect(view.getByTestId(testID).props.accessibilityLabel).toBe('Geri')
    await view.rerenderAsync(withLanguage('en-US'))
  })

  it.each(['openLeft', 'halfOpen', 'upright'] as const)(
    'is not offered while both panes show: %s',
    async (name) => {
      setPosture(name)
      const view = await render(<Screen showSecond onBack={jest.fn()} />)

      expect(shown(view)).toEqual([FIRST, SECOND])
      expect(backs(view)).toHaveLength(0)
    }
  )

  it('is not offered without onBack', async () => {
    const view = await render(<Screen showSecond />)

    expect(shown(view)).toEqual([SECOND])
    expect(backs(view)).toHaveLength(0)
  })

  it('is in place in the first commit, before anything is painted', async () => {
    const environment = globalThis as {IS_REACT_ACT_ENVIRONMENT?: boolean}
    const before = environment.IS_REACT_ACT_ENVIRONMENT
    environment.IS_REACT_ACT_ENVIRONMENT = false
    let committed = () => {}
    const commit = new Promise<void>((resolve) => (committed = resolve))
    const Probe = () => {
      useLayoutEffect(() => committed(), [])

      return null
    }
    let renderer: ReturnType<typeof create> | undefined
    try {
      renderer = create(
        <Screen showSecond onBack={jest.fn()}>
          <Probe />
        </Screen>
      )
      await commit
      const tree = JSON.stringify(renderer.toJSON())

      expect(tree).toContain(HEADER_LEFT)
      expect(tree).not.toContain(ROW_BACK)
    } finally {
      environment.IS_REACT_ACT_ENVIRONMENT = before
      await act(async () => renderer?.unmount())
    }
  })
})

describe('a hidden pane', () => {
  const mounted = jest.fn()
  const Pane = ({name}: {name: string}) => {
    const [count, setCount] = useState(0)
    useEffect(() => mounted(name), [])

    return (
      <>
        <Text onPress={() => setCount(count + 1)}>{`${name} ${count}`}</Text>
        <TextInput testID={`${name}-input`} />
      </>
    )
  }
  const App = (props: React.ComponentProps<typeof Screen>) => (
    <Screen first={<Pane name='first' />} second={<Pane name='second' />} {...props} />
  )

  beforeEach(() => mounted.mockClear())

  it('keeps its state while the other one shows', async () => {
    setPosture('closed')
    const view = await render(<App onBack={jest.fn()} />)
    fireEvent.press(view.getByText('first 0'))

    await view.rerenderAsync(<App showSecond onBack={jest.fn()} />)
    expect(view.queryByText('first 1')).toBeNull()
    fireEvent.press(view.getByText('second 0'))

    await view.rerenderAsync(<App onBack={jest.fn()} />)
    expect(view.getByText('first 1')).toBeOnTheScreen()
    expect(view.getByText('second 1', hidden)).toBeOnTheScreen()
    expect(mounted).toHaveBeenCalledTimes(2)
  })

  it('keeps it through every posture, with and without Back above it', async () => {
    setPosture('closed')
    const view = await render(<App header={null} showSecond onBack={jest.fn()} />)
    fireEvent.press(view.getByText('second 0'))
    const steps: (PostureName | 'plainPhone')[] = [
      'openLeft',
      'halfOpen',
      'upright',
      'splitLeft',
      'plainPhone',
      'closed',
    ]

    for (const step of steps) {
      await act(async () => setPosture(step))
      expect(view.getByText('second 1')).toBeOnTheScreen()
      expect(view.getByText('first 0', hidden)).toBeOnTheScreen()
    }
    expect(mounted).toHaveBeenCalledTimes(2)
  })
})

describe('bars inside a pane', () => {
  it('stay in the pane, so a hidden one puts nothing into the side bar', async () => {
    setPosture('closed')
    const view = await render(
      <Screen
        first={<Header back title='List' />}
        second={<Text>Detail</Text>}
        showSecond
        onBack={jest.fn()}
      />
    )

    expect(barButtons(view)).toEqual([BAR_BACK])
    expect(
      within(view.getByTestId(FIRST, hidden)).getByTestId(HEADER_LEFT, hidden)
    ).toBeOnTheScreen()
  })

  it('a Content still learns that the menu is in the side bar', async () => {
    setPosture('openLeft')
    const view = await render(
      <Screen first={<Content testID='content' hasBottomMenu />}>
        <BottomMenu menuItems={[{testID: 'menu', title: 'Menu'}]} />
      </Screen>
    )

    expect(flat(view.getByTestId('content').props.style).paddingBottom).toBe(0)
  })
})

describe('inside an overlay', () => {
  const pane = (
    <TwoPane first={<Text>List</Text>} second={<Text>Detail</Text>} showSecond onBack={jest.fn()} />
  )
  const texts = {title: 'T', text: 'X', buttons: {}}

  it.each<[string, ReactNode]>([
    ['a sheet', <ModalComponent visible>{pane}</ModalComponent>],
    [
      'a Container and a Content in a sheet',
      <ModalComponent visible>
        <Container>
          <Content>{pane}</Content>
        </Container>
      </ModalComponent>,
    ],
    [
      'a fullScreen modal',
      <ModalComponent visible fullScreen>
        <Container>{pane}</Container>
      </ModalComponent>,
    ],
    ['a dialog', <AlertDialogComponent {...texts} content={pane} />],
    [
      'an action menu',
      <ActionMenuComponent
        data={[{name: 'x', title: pane as unknown as string, action: () => {}}]}
        itemHeight={56}
        maxItem={4}
        separatorTotalHeight={0}
      />,
    ],
  ])('shows one pane and leaves the Container behind alone: %s', async (_, overlay) => {
    setPosture('openLeft')
    const view = await render(
      <Container>
        <Header title='Behind' />
        {overlay}
      </Container>
    )
    await settleLists()

    expect(shown(view)).toEqual([SECOND])
    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(view.queryByTestId(HEADER_LEFT)).toBeNull()
    expect(view.getByTestId(ROW_BACK)).toBeOnTheScreen()
  })

  it('shows one pane in a pane of another TwoPane', async () => {
    setPosture('openLeft')
    const view = await render(
      <TwoPane
        first={<Text>List</Text>}
        second={<TwoPane first={<Text>A</Text>} second={<Text>B</Text>} testID='inner' />}
      />
    )

    expect(
      within(view.getByTestId('inner'))
        .getAllByTestId(/^two-pane-(first|second)$/, hidden)
        .map(({props}) => flat(props.style).display)
    ).toEqual([undefined, 'none'])
  })

  it('shows both in a Content on the screen itself', async () => {
    setPosture('openLeft')
    const view = await render(
      <Container>
        <Content>{pane}</Content>
      </Container>
    )

    expect(shown(view)).toEqual([FIRST, SECOND])
  })
})

describe("Android's back button", () => {
  let handlers: (() => boolean | null | undefined)[] = []
  /** As React Native does: the last one added is asked first, until one returns true. */
  const press = async () => {
    let consumed = false
    await act(async () => {
      consumed = [...handlers].reverse().some((handler) => handler() === true)
    })

    return consumed
  }

  beforeEach(() => {
    handlers = []
    setPosture('plainPhone')
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, handler) => {
      handlers.push(handler)

      return {remove: () => (handlers = handlers.filter((other) => other !== handler))} as never
    })
  })

  it('calls onBack and is consumed while the second pane shows alone', async () => {
    const onBack = jest.fn()
    const view = await render(<Screen showSecond onBack={onBack} />)
    expect(await press()).toBe(true)
    expect(onBack).toHaveBeenCalledTimes(1)

    await view.unmountAsync()
    expect(handlers).toHaveLength(0)
  })

  it.each<[string, Partial<TwoPaneProps>]>([
    ['the first pane shows', {onBack: jest.fn()}],
    ['there is no onBack', {showSecond: true}],
    ['there is no second pane', {showSecond: true, onBack: jest.fn(), second: undefined}],
  ])('is left to the app when %s', async (_, props) => {
    await render(<Screen {...props} />)

    expect(handlers).toHaveLength(0)
    expect(await press()).toBe(false)
  })

  it('is left to the app while both panes show', async () => {
    setWindow(1024, 768)
    const onBack = jest.fn()
    await render(<Screen showSecond onBack={onBack} />)

    expect(await press()).toBe(false)
    expect(onBack).not.toHaveBeenCalled()
  })

  it('keeps its place among the listeners when onBack changes', async () => {
    const latest = jest.fn()
    const view = await render(<Screen showSecond onBack={jest.fn()} />)
    await view.rerenderAsync(<Screen showSecond onBack={latest} />)

    expect(BackHandler.addEventListener).toHaveBeenCalledTimes(1)
    await press()
    expect(latest).toHaveBeenCalledTimes(1)
  })
})
