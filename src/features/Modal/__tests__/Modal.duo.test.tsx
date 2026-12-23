import React, {useEffect, useState} from 'react'

import {
  AccessibilityInfo,
  I18nManager,
  Keyboard,
  Modal as RNModal,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {
  captureKeyboard,
  cardBox,
  flat,
  followPostureInsets,
  setStalePosture,
  settleLists,
} from '../../../layout/__fixtures__/overlays'
import {
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../../../layout/__fixtures__/postures'
import {RottProvider, themeConfig} from '../../../providers'
import {ActionMenu} from '../../ActionMenu'
import {AlertDialog} from '../../AlertDialog'
import {SelectInput} from '../../Input'
import {Modal, type ModalProps} from '../index'
import {PanResponderAnimation} from '../utils'

// The components and this file must share the live themeConfig, not the setup's static copies.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})
jest.mock('../utils', () => {
  const actual = jest.requireActual('../utils')

  return {...actual, PanResponderAnimation: jest.fn(actual.PanResponderAnimation)}
})

const OUTSIDE = 'outside-tap-area-test-id'
// A scrim that closes nothing is hidden from screen readers, and so from a plain query.
const HIDDEN = {includeHiddenElements: true}
const FRAME = 'modal-frame-test-id'

const show = (extra: Partial<ModalProps> = {}) =>
  act(async () => Modal.showModal({height: 50, children: <Text>content</Text>, ...extra}))

beforeEach(() => {
  followPostureInsets()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
})

afterEach(async () => {
  await act(async () => resetPosture())
  I18nManager.isRTL = false
  jest.restoreAllMocks()
})

describe('a sheet on a Duo', () => {
  it('half open: stays between the fold and the strip, under a scrim over the whole window', async () => {
    setPosture('halfOpen')
    const view = await render(<></>)
    await show()

    const {position, left, right, bottom} = cardBox(view)
    expect(position).toBe('absolute')
    expect(left).toBeGreaterThanOrEqual(495.5)
    expect(right).toBeLessThanOrEqual(867)
    expect(bottom).toBe(0)

    const scrim = flat(view.getByTestId(OUTSIDE, HIDDEN))
    expect(scrim).toMatchObject(StyleSheet.absoluteFillObject)
    expect(scrim.backgroundColor).toBe(themeConfig.colors['neutral-alpha-700'])
  })

  it('paints the scrim once: the area behind the corners of the card is transparent', async () => {
    setPosture('openLeft')
    const view = await render(<></>)
    await show()

    const painted = view
      .getByTestId(FRAME)
      .findAll((node: any) => typeof node.type === 'string')
      .filter((node: any) => flat(node).backgroundColor === themeConfig.colors['neutral-alpha-700'])
    expect(painted).toHaveLength(0)
  })

  it.each([
    ['closed', 339, 382],
    ['closedLandscapeLeft', 233, 594],
    ['openLeft', 334.5, 391.5],
    ['halfOpen', 334.5, 371.5],
    ['upright', 237.75, 669],
    ['splitLeft', 334.5, 385],
  ] as const)('%s: height 50 is half of its area', async (name, height, width) => {
    setPosture(name)
    const view = await render(<></>)
    await show()

    expect(cardBox(view)).toMatchObject({height, width})
  })

  it.each(['closed', 'closedLandscapeRight', 'openLeft', 'upright'] as const)(
    '%s: height 100 fills its area and is never taller',
    async (name) => {
      setPosture(name)
      const view = await render(<></>)
      await show({height: 100})

      expect(cardBox(view).height).toBe(name === 'upright' ? 475.5 : postures[name].window.height)
    }
  )

  it("caps an 'auto' sheet at 90% of its area", async () => {
    setPosture('upright')
    const view = await render(<></>)
    await show({height: 'auto'})

    expect(cardBox(view).maxHeight).toBeCloseTo(427.95)
  })

  it('leaves a fullScreen modal over the whole window', async () => {
    setPosture('halfOpen')
    const view = await render(<></>)
    await show({fullScreen: true, height: undefined, testID: 'modal'})

    expect(view.queryByTestId(FRAME)).toBeNull()
    expect(flat(view.getByTestId('modal')).height).toBe(669)

    await act(async () => setPosture('upright'))
    expect(flat(view.getByTestId('modal')).height).toBe(951)
  })

  it('a tap beside the card closes it', async () => {
    setPosture('openLeft')
    const onClose = jest.fn()
    const view = await render(<></>)
    await show({onClose, animationType: 'none'})

    await act(async () => fireEvent.press(view.getByTestId(OUTSIDE)))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(view.queryByText('content')).toBeNull()
  })

  it('drags and slides by the height of the card', async () => {
    setPosture('upright')
    const view = await render(<></>)
    await show({slideToClose: true, header: {title: 'Title'}, sheetAnimation: 'slide-fade'})

    expect(jest.mocked(PanResponderAnimation).mock.calls.at(-1)![0]).toBe(237.75)
    expect(flat(view.getByTestId('modal-sheet-scrim-test-id'))).toMatchObject(
      StyleSheet.absoluteFillObject
    )
    // The sheet draws one scrim of its own; the tap area over it stays clear.
    expect(flat(view.getByTestId(OUTSIDE, HIDDEN)).backgroundColor).toBe('transparent')

    await act(async () => setPosture('closed'))
    expect(jest.mocked(PanResponderAnimation).mock.calls.at(-1)![0]).toBe(339)
  })

  it('stays on the physical side of the strip in a right-to-left language', async () => {
    I18nManager.isRTL = true
    setPosture('openLeft')
    const view = await render(<></>)
    await show()

    const frame = flat(view.getByTestId(FRAME))
    expect(frame).toMatchObject({end: 475.5, width: 391.5})
    expect(frame.start).toBeUndefined()
  })

  it("the left app in Split View has no room for a bar left out when bars are 'off'", async () => {
    setPosture('splitLeft')
    const view = await render(<></>, {
      wrapper: ({children}: {children: React.ReactNode}) => (
        <RottProvider config={{layout: {sideBar: 'off'}}}>{children}</RottProvider>
      ),
    })
    await show()

    expect(cardBox(view)).toMatchObject({left: 0, width: 469})
  })
})

describe('a sheet that is open while the phone folds', () => {
  const mounts = jest.fn()

  const Field = () => {
    const [text, setText] = useState('')
    useEffect(() => mounts(), [])

    return <TextInput testID='field' value={text} onChangeText={setText} />
  }

  beforeEach(() => mounts.mockClear())

  it.each([
    ['openLeft', 'closed', 382],
    ['closed', 'openLeft', 391.5],
    ['openLeft', 'upright', 669],
    ['upright', 'halfOpen', 371.5],
  ] as [PostureName, PostureName, number][])(
    '%s to %s: moves, and keeps the text',
    async (from, to, width) => {
      setPosture(from)
      const view = await render(<></>)
      await show({children: <Field />})
      await act(async () => fireEvent.changeText(view.getByTestId('field'), 'typed'))

      // First the new window with the old native values, then the settled ones.
      await act(async () => setStalePosture(from, to))
      const between = cardBox(view)
      // Only the margin of a half open fold arrives late.
      expect(between.width).toBe(to === 'halfOpen' ? 391.5 : width)
      expect(between.left).toBeGreaterThanOrEqual(0)
      expect(between.right).toBeLessThanOrEqual(postures[to].window.width)
      expect(between.height).toBeLessThanOrEqual(postures[to].window.height)
      expect(view.getByTestId('field').props.value).toBe('typed')

      await act(async () => setPosture(to))
      expect(cardBox(view).width).toBe(width)
      expect(view.getByTestId('field').props.value).toBe('typed')
      expect(mounts).toHaveBeenCalledTimes(1)
    }
  )
})

describe('a sheet and the keyboard on a Duo', () => {
  const sticks = (view: Awaited<ReturnType<typeof render>>) => view.getByTestId(FRAME).props.enabled
  /** Off a Duo it has no test id. The first host view with the prop is the KeyboardProvider. */
  const stickyView = (view: Awaited<ReturnType<typeof render>>) =>
    view.UNSAFE_root.findAll(
      (node: any) => typeof node.type === 'string' && 'enabled' in node.props
    ).at(-1)!

  // The keyboard's top is at 951 - 336 = 615: a sheet of 50% starts at 713, behind it.
  it('upright: a sheet of 50% sticks to the keyboard and keeps its height', async () => {
    const setKeyboard = captureKeyboard()
    setPosture('upright')
    const view = await render(<></>)
    await show({height: 50, sticksToKeyboard: true})
    await setKeyboard(336)

    expect(sticks(view)).toBe(true)
    expect(cardBox(view).height).toBe(237.75)
  })

  it.each([
    ['closed', 678, 342],
    ['closedLandscapeRight', 466, 130],
    ['upright', 475.5, 475.5],
  ] as const)(
    '%s: a sheet of 100%% sticks too, and stays inside the window',
    async (name, height, lifted) => {
      const setKeyboard = captureKeyboard()
      setPosture(name)
      const view = await render(<></>)
      await show({height: 100, sticksToKeyboard: true})
      expect(cardBox(view).height).toBe(height)

      await setKeyboard(336)
      expect(sticks(view)).toBe(true)
      expect(cardBox(view).height).toBe(lifted)
    }
  )

  describe('without sticksToKeyboard', () => {
    it("an 'auto' sheet follows the keyboard", async () => {
      const setKeyboard = captureKeyboard()
      setPosture('closed')
      const view = await render(<></>)
      await show({height: 'auto'})
      expect(sticks(view)).toBe(true)
      expect(cardBox(view).maxHeight).toBeCloseTo(610.2)

      await setKeyboard(300)
      expect(cardBox(view).maxHeight).toBe(378)
    })

    it('a sheet with a numeric height follows it too', async () => {
      const setKeyboard = captureKeyboard()
      setPosture('closedLandscapeRight')
      const view = await render(<></>)
      await show({height: 40})
      expect(sticks(view)).toBe(true)
      expect(cardBox(view).height).toBeCloseTo(186.4)

      await setKeyboard(300)
      expect(cardBox(view).height).toBe(166)
    })

    it('a modal that moves its own card does not stick', async () => {
      setPosture('upright')
      const view = await render(<></>)
      await show({height: 100, transparent: true})
      expect(sticks(view)).toBe(false)
    })

    it('on any other device a sheet does not stick', async () => {
      setPosture('plainPhone')
      const view = await render(<></>)
      await show({height: 40})
      expect(stickyView(view).props.enabled).toBe(false)

      await act(async () => Modal.hideModal())
      await show({height: 'auto'})
      expect(stickyView(view).props.enabled).toBe(false)
    })

    it('no sheet listens to the keyboard while no modal is shown', async () => {
      setPosture('upright')
      const listen = jest.spyOn(Keyboard, 'addListener')
      const calls = () => listen.mock.calls.filter(([event]) => event === 'keyboardWillShow').length
      await render(<></>)

      // Other parts of the app listen from the start; the sheet does only once it is there.
      const before = calls()
      await show({height: 'auto'})
      expect(calls()).toBe(before + 1)
    })
  })

  it.each(['auto', 40] as const)(
    'a sheet of height %s stays where it is with sticksToKeyboard false',
    async (height) => {
      const setKeyboard = captureKeyboard()
      setPosture('closedLandscapeRight')
      const view = await render(<></>)
      await show({height, sticksToKeyboard: false})
      expect(sticks(view)).toBe(false)

      const before = cardBox(view)
      await setKeyboard(300)
      expect(cardBox(view)).toEqual(before)
    }
  )

  it('does not stick when it moves its own card, also when asked to', async () => {
    setPosture('upright')
    const view = await render(<></>)
    await show({height: 100, transparent: true, sticksToKeyboard: true})
    expect(sticks(view)).toBe(false)
  })

  it.each([
    [49, true],
    [50, false],
  ])('on any other device a sheet of %d%% sticks: %s', async (height, enabled) => {
    setPosture('plainPhone')
    const view = await render(<></>)
    await show({height, sticksToKeyboard: true})

    expect(stickyView(view).props.enabled).toBe(enabled)
  })

  it('goes through a turn and a fold with the keyboard up', async () => {
    const setKeyboard = captureKeyboard()
    setPosture('upright')
    const view = await render(<></>)
    await show({height: 90, sticksToKeyboard: true, children: <TextInput testID='field' />})
    const field = view.getByTestId('field')
    const step = () => {
      const {left, width, height} = cardBox(view)
      expect(sticks(view)).toBe(true)

      return [left, width, height]
    }

    await setKeyboard(336)
    expect(step()).toEqual([0, 669, 427.95])

    // The window first, then the keyboard's new height, then the native values.
    await act(async () => setStalePosture('upright', 'openLeft'))
    expect(step()).toEqual([475.5, 391.5, 669 - 336])
    await setKeyboard(250)
    expect(step()).toEqual([475.5, 391.5, 669 - 250])
    await act(async () => setPosture('openLeft'))
    expect(step()).toEqual([475.5, 391.5, 669 - 250])

    await act(async () => setStalePosture('openLeft', 'closed'))
    expect(step()).toEqual([0, 382, 678 - 250])
    await setKeyboard(300)
    await act(async () => setPosture('closed'))
    expect(step()).toEqual([0, 382, 678 - 300])

    expect(view.getByTestId('field')).toBe(field)
  })

  it.each([
    // 678 - 300
    ['closed', 300, 378],
    // Below the top safe area it would be 951 - 300 - 82, but the area is no taller than its half.
    ['upright', 300, 427.95],
    ['closedLandscapeRight', 200, 266],
  ] as const)("%s: an 'auto' sheet fits above the keyboard", async (name, keyboard, maxHeight) => {
    const setKeyboard = captureKeyboard()
    setPosture(name)
    const view = await render(<></>)
    await show({height: 'auto', sticksToKeyboard: true})
    await setKeyboard(keyboard)

    expect(cardBox(view).maxHeight).toBeCloseTo(maxHeight)
  })

  it('keeps a numeric sheet that sticks to the keyboard inside the window', async () => {
    const setKeyboard = captureKeyboard()
    setPosture('closedLandscapeRight')
    const view = await render(<></>)
    await show({height: 49, sticksToKeyboard: true})
    expect(cardBox(view).height).toBeCloseTo(228.34)

    await setKeyboard(300)
    expect(cardBox(view).height).toBe(166)

    await setKeyboard(0)
    expect(cardBox(view).height).toBeCloseTo(228.34)
  })

  // Such a modal (an AlertDialog) moves its own card above the keyboard; the card would be cut off
  // at the top of the lower half.
  it('upright: the area of a transparent modal rises with the keyboard', async () => {
    const setKeyboard = captureKeyboard()
    setPosture('upright')
    const view = await render(<></>)
    await show({height: 100, transparent: true})
    expect(cardBox(view).height).toBe(475.5)

    await setKeyboard(300)
    expect(cardBox(view).height).toBe(775.5)

    // At most up to the top safe area.
    await setKeyboard(420)
    expect(cardBox(view).height).toBe(869)
  })
})

describe("the orientations of React Native's Modal", () => {
  const all = ['portrait', 'portrait-upside-down', 'landscape']
  const dialog = () => void AlertDialog.show({text: 'Text'})
  const menu = () => ActionMenu.showActionMenu({title: 'Title', data: []})
  const sheet = (extra?: Partial<ModalProps>) => () =>
    Modal.showModal({height: 50, children: <Text>content</Text>, ...extra})
  const overlays: [string, () => void][] = [
    ['a sheet', sheet()],
    ['a fullScreen modal', sheet({fullScreen: true})],
    ['a dialog', dialog],
    ['an action menu', menu],
  ]

  // Without them React Native allows portrait only and turns the whole app.
  it.each(overlays)('on a Duo %s allows all of them', async (_, open) => {
    setPosture('closedLandscapeLeft')
    const view = await render(<></>)
    await settleLists(open)

    expect(view.UNSAFE_getByType(RNModal).props.supportedOrientations).toEqual(all)
  })

  it('on a Duo an app can still choose its own', async () => {
    setPosture('closedLandscapeLeft')
    const view = await render(<></>)
    await show({supportedOrientations: ['landscape']})

    expect(view.UNSAFE_getByType(RNModal).props.supportedOrientations).toEqual(['landscape'])
  })

  it.each(overlays)('on any other device %s passes none', async (_, open) => {
    setPosture('plainPhone')
    const view = await render(<></>)
    await settleLists(open)

    expect(view.UNSAFE_getByType(RNModal).props).not.toHaveProperty('supportedOrientations')
  })
})

describe('an overlay over a sheet on a Duo', () => {
  /** Each open overlay's area, from the bottom of the stack to its top. */
  const areas = (view: Awaited<ReturnType<typeof render>>) =>
    view.getAllByTestId(FRAME).map((frame) => {
      const {start, width} = flat(frame)

      return [start, width]
    })
  const isInside = (view: Awaited<ReturnType<typeof render>>) => {
    const [below, above] = view.UNSAFE_getAllByType(RNModal)

    return below!.findAll((node: any) => node === above).length === 1
  }

  it('a select sheet opened inside a sheet takes the same area, above it', async () => {
    setPosture('halfOpen')
    const view = await render(<></>)
    const list = ['a', 'b'].map((value) => ({value, label: value}))
    await show({id: 1, children: <SelectInput name='s' label='Label' list={list} />})
    await settleLists(() => fireEvent.press(view.getByTestId('select-input-selection-test-id')))

    const area = [495.5, 371.5]
    expect(areas(view)).toEqual([area, area])
    expect(isInside(view)).toBe(true)

    await act(async () => setPosture('closed'))
    expect(areas(view)).toEqual([
      [0, 382],
      [0, 382],
    ])
  })

  it('a dialog over a sheet takes the same area, and leaves the sheet when it closes', async () => {
    setPosture('halfOpen')
    const view = await render(<></>)
    await show({id: 1})
    await act(async () => void AlertDialog.show({text: 'Sure?'}))

    const area = [495.5, 371.5]
    expect(areas(view)).toEqual([area, area])
    expect(isInside(view)).toBe(true)
    expect(cardBox(view).height).toBe(669)

    await act(async () => AlertDialog.hide())
    expect(view.queryByText('Sure?')).toBeNull()
    expect(cardBox(view).height).toBe(334.5)
  })
})
