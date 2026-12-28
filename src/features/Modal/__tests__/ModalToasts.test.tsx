import React, {type ReactElement} from 'react'

import {Platform, Text} from 'react-native'

import {act, fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {flat, followPostureInsets, settleLists} from '../../../layout/__fixtures__/overlays'
import {
  plainPhone,
  resetPosture,
  setPosture,
  type PostureName,
} from '../../../layout/__fixtures__/postures'
import {setInsets} from '../../../layout/screenStore'
import {ActionMenu} from '../../ActionMenu'
import {AlertDialog} from '../../AlertDialog'
import {SelectInput} from '../../Input'
import {Notification} from '../../Notification'
import {Pressable} from '../../Pressable'
import {ModalComponent} from '../components'
import {Modal, type ModalProps} from '../index'

import {withTiming} from 'react-native-reanimated'

// Jest's own Modal draws nothing once hidden; the real one draws its content on iOS until it is gone.
jest.mock('react-native/Libraries/Modal/Modal', () =>
  jest.requireActual('react-native/Libraries/Modal/Modal')
)

const TOAST = 'toast-test-id'
const OUTLET = 'toast-outlet-test-id'
const HIDDEN = {includeHiddenElements: true}

type Element = ReturnType<typeof screen.getByTestId>

const isModal = (node: Element) => node.type === 'RCTModalHostView'

/** React Native's modals in the tree, the topmost last. */
const modals = () => screen.UNSAFE_root.findAll(isModal)

/** React Native tells that a modal is on the screen, the topmost one if none is named. */
const present = (index = -1) => act(() => modals().at(index)!.props.onShow({nativeEvent: {}}))

const open = (modal: ModalProps) => act(() => void Modal.showModal(modal))

const show = (modal: ModalProps) => {
  open(modal)
  present()
}

const hide = (id?: number) => act(() => void Modal.hideModal(id))
const toast = () => act(() => void Notification.success('Saved'))

const sheet = (name: string, extra: Partial<ModalProps> = {}): ModalProps => ({
  height: 40,
  children: <Text>{name}</Text>,
  ...extra,
})

const windowOf = (element: Element) => {
  let node: Element | null = element
  while (node && !isModal(node)) node = node.parent

  return node
}

/** The window of each drawn toast, named by a text in it: one, or it is seen twice or not at all. */
const drawnIn = (names = ['page', 'first', 'second', 'third']) =>
  screen.queryAllByTestId(TOAST, HIDDEN).map((drawn) =>
    names.find((name) => {
      const text = screen.queryByText(name, HIDDEN)

      return text && windowOf(text) === windowOf(drawn)
    })
  )

/** 0 in the first frame of its entrance, 1 when it only comes from another window. */
const opacity = () => flat(screen.getByTestId(TOAST, HIDDEN)).opacity
const isOpen = () => screen.getByTestId(TOAST, HIDDEN).props.pointerEvents === 'box-none'
const top = () => flat(screen.getByTestId(OUTLET)).top

const pass = (ms: number) => act(() => void jest.advanceTimersByTime(ms))

/** Lets the question for reduced motion and the end of an animation come through. */
const settle = async () => {
  for (let round = 0; round < 2; round += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
}

const originalOS = Platform.OS
const originalTiming = jest.mocked(withTiming).getMockImplementation()

const mount = (page: ReactElement = <Text>page</Text>) => render(page)

afterEach(async () => {
  jest.useRealTimers()
  Platform.OS = originalOS
  jest.mocked(withTiming).mockImplementation(originalTiming)
  await act(async () => resetPosture())
})

describe('a toast and an open modal', () => {
  it('draws it once, in the modal', async () => {
    await mount()
    show(sheet('first'))
    toast()

    expect(drawnIn()).toEqual(['first'])
  })

  it('draws it in an AlertDialog', async () => {
    await mount()
    act(() => void AlertDialog.show({title: 'dialog', text: 'Text'}))
    present()
    toast()

    expect(drawnIn(['page', 'dialog'])).toEqual(['dialog'])
  })

  it('draws it in an ActionMenu', async () => {
    await mount()
    await settleLists(() =>
      ActionMenu.showActionMenu({title: 'menu', data: [{name: 'a', title: 'A', action: () => {}}]})
    )
    present()
    toast()

    expect(drawnIn(['page', 'menu'])).toEqual(['menu'])
  })

  it('draws it in the sheet of a SelectInput', async () => {
    await mount(
      <>
        <Text>page</Text>
        <SelectInput name='s' label='Label' list={[{value: 'a', label: 'option'}]} />
      </>
    )
    await settleLists(() => fireEvent.press(screen.getByTestId('select-input-selection-test-id')))
    present()
    toast()

    expect(drawnIn(['page', 'option'])).toEqual(['option'])
  })

  it('leaves it in the page until the modal is on the screen, then plays no second entrance', async () => {
    await mount()
    open(sheet('first'))
    toast()
    expect(drawnIn()).toEqual(['page'])
    expect(opacity()).toBe(0)

    present()
    expect(drawnIn()).toEqual(['first'])
    expect(opacity()).toBe(1)
  })

  it('takes it back to the page at once, and its time goes on', async () => {
    jest.useFakeTimers()
    await mount()
    show(sheet('first'))
    toast()
    pass(1000)
    expect(drawnIn()).toEqual(['first'])

    hide()
    expect(drawnIn()).toEqual(['page'])
    pass(1999)
    expect(isOpen()).toBe(true)
    pass(1)
    expect(isOpen()).toBe(false)
    pass(300)
    expect(drawnIn()).toEqual([])
  })

  it('draws one that is shown in the tick of hideModal in the page, with its entrance', async () => {
    await mount()
    show(sheet('first'))
    act(() => {
      Modal.hideModal()
      Notification.success('Saved')
    })

    expect(drawnIn()).toEqual(['page'])
    expect(opacity()).toBe(0)
  })

  it('draws it in the second of two modals, and in the first when that goes', async () => {
    await mount()
    show(sheet('first'))
    toast()
    open(sheet('second'))
    expect(drawnIn()).toEqual(['first'])

    present()
    expect(drawnIn()).toEqual(['second'])
    hide()
    expect(drawnIn()).toEqual(['first'])
    hide()
    expect(drawnIn()).toEqual(['page'])
  })

  it('draws it in the second modal when the first one goes', async () => {
    await mount()
    show(sheet('first'))
    show(sheet('second'))
    toast()

    // React Native presents nothing anew: the first window stays and shows the second modal.
    hide(1)
    expect(drawnIn()).toEqual(['second'])
    hide()
    expect(drawnIn()).toEqual(['page'])
  })

  // Android can put the first one above the second when both are shown at once.
  it.each([
    ['second', [0, 1]],
    ['first', [1, 0]],
  ] as const)(
    'draws it in the %s of two modals shown at once when that came last',
    async (name, came) => {
      await mount()
      act(() => {
        Modal.showModal(sheet('first'))
        Modal.showModal(sheet('second'))
      })
      const tell = came.map((index) => modals()[index]!.props.onShow)
      act(() => tell.forEach((onShow) => onShow({nativeEvent: {}})))
      toast()

      expect(drawnIn()).toEqual([name])
    }
  )

  it('waits for the next modal to be on the screen after one has gone', async () => {
    await mount()
    show(sheet('first'))
    hide()
    toast()
    open(sheet('second'))
    expect(drawnIn()).toEqual(['page'])

    present()
    expect(drawnIn()).toEqual(['second'])
  })

  it('stays in the page when the modal was hidden before it was on the screen', async () => {
    await mount()
    open(sheet('first'))
    hide()
    // iOS still draws the modal while it goes, and tells only now that it had come.
    present()
    toast()
    open(sheet('second'))

    expect(drawnIn()).toEqual(['page'])
  })

  it('draws it in the page when a visible modal is unmounted', async () => {
    const page = (modal?: ReactElement) => (
      <>
        <Text>page</Text>
        {modal}
      </>
    )
    await mount(page(<ModalComponent {...sheet('first')} visible />))
    present()
    toast()
    expect(drawnIn()).toEqual(['first'])

    await screen.rerenderAsync(page())
    expect(drawnIn()).toEqual(['page'])
  })

  it('closes a toast although a finger was on it when the modal went', async () => {
    jest.useFakeTimers()
    await mount()
    show(sheet('first'))
    toast()
    act(() => screen.getByTestId(TOAST).props.onTouchStart({nativeEvent: {identifier: '1'}}))
    pass(5000)
    expect(isOpen()).toBe(true)

    hide()
    expect(drawnIn()).toEqual(['page'])
    pass(3000)
    expect(isOpen()).toBe(false)
  })

  it('stays in a sheet that slides out by itself until that has gone', async () => {
    // Reanimated reports whether an animation ran to its end.
    jest.mocked(withTiming).mockImplementation((value, _config, callback) => {
      if (callback) setTimeout(() => callback(true), 0)

      return value
    })
    await mount()
    show(sheet('first', {sheetAnimation: 'slide-fade'}))
    await settle()
    toast()

    hide()
    expect(drawnIn()).toEqual(['first'])
    // It is not in what slides, so it does not travel with the sheet.
    expect(
      screen.getByTestId('modal-sheet-body-test-id').findAllByProps({testID: OUTLET})
    ).toHaveLength(0)

    await settle()
    expect(drawnIn()).toEqual(['page'])
  })

  it('leaves the modal usable', async () => {
    const onPress = jest.fn()
    await mount()
    show(
      sheet('first', {
        children: <Pressable testID='button' onPress={onPress} />,
      })
    )
    toast()

    const outlet = screen.getByTestId(OUTLET)
    expect(windowOf(outlet)).toBe(modals()[0])
    expect(outlet.props.pointerEvents).toBe('box-none')
    fireEvent.press(screen.getByTestId('button'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("runs the app's own onShow, once and with its event", async () => {
    const onShow = jest.fn(({nativeEvent}) => nativeEvent)
    await mount()
    open(sheet('first', {onShow}))
    // React Native clears an event after the handler, unless it is told to keep it.
    const event = {nativeEvent: {target: 1} as object | null, persist: jest.fn()}
    act(() => {
      modals()[0]!.props.onShow(event)
      if (event.persist.mock.calls.length === 0) event.nativeEvent = null
    })

    expect(onShow.mock.results).toEqual([{type: 'return', value: {target: 1}}])
  })

  it("plays the entrance of a toast that the app's onShow shows in the modal", async () => {
    await mount()
    show(sheet('first', {onShow: () => void Notification.success('Saved')}))

    expect(drawnIn()).toEqual(['first'])
    expect(opacity()).toBe(0)
  })

  it('needs no NotificationProvider', async () => {
    await render(<ModalComponent {...sheet('first')} visible />, {wrapper: undefined})
    const before = JSON.stringify(screen.toJSON())
    present()

    expect(screen.getByText('first')).toBeOnTheScreen()
    expect(JSON.stringify(screen.toJSON())).toBe(before)
  })
})

describe('a toast and a modal that opens on Android', () => {
  beforeEach(() => {
    Platform.OS = 'android'
    jest.useFakeTimers()
  })

  // Android tells of a new window when that starts to come in. A toast that changed windows then
  // would vanish and come in with the modal.
  it.each(['fade', 'slide'] as const)(
    'stays in the page until the modal has come in with a %s',
    async (animationType) => {
      await mount()
      show(sheet('first', {animationType}))
      toast()
      pass(199)
      expect(drawnIn()).toEqual(['page'])
      pass(1)
      pass(50)
      expect(drawnIn()).toEqual(['first'])
    }
  )

  it.each([{animationType: 'none'}, {sheetAnimation: 'slide-fade'}] as Partial<ModalProps>[])(
    'waits for nothing when the window has no animation of its own: %j',
    async (extra) => {
      await mount()
      show(sheet('first', extra))
      toast()

      expect(drawnIn()).toEqual(['first'])
    }
  )

  // The two windows are drawn one by one, and the new one can be a frame later.
  it('is in both windows for a moment, so that no frame is without it', async () => {
    await mount()
    toast()
    show(sheet('first', {animationType: 'none'}))
    expect(drawnIn()).toEqual(['first', 'page'])
    // One that comes meanwhile is only in the new window, where it has its entrance.
    toast()
    expect(drawnIn()).toEqual(['first', 'first', 'page'])
    expect(flat(screen.getAllByTestId(TOAST, HIDDEN)[0]!).opacity).toBe(0)

    pass(50)
    expect(drawnIn()).toEqual(['first', 'first'])
    hide()
    expect(drawnIn()).toEqual(['page', 'page'])
  })

  // The native side makes a new window when the animation changes, and tells of it anew.
  it('waits in the page while another animation brings the window in once more', async () => {
    await mount()
    show(sheet('first', {animationType: 'fade'}))
    show(sheet('second', {animationType: 'slide'}))
    pass(200)
    toast()
    pass(50)
    expect(drawnIn()).toEqual(['second'])

    hide(1)
    present()
    expect(drawnIn()).toEqual(['page'])
    pass(200)
    pass(50)
    expect(drawnIn()).toEqual(['second'])
  })

  it('counts the window that came last, also when its first animation was not over', async () => {
    await mount()
    show(sheet('first', {animationType: 'fade'}))
    show(sheet('second', {animationType: 'none'}))
    show(sheet('third', {animationType: 'none'}))
    pass(100)

    hide(1)
    present(0)
    toast()
    pass(100)
    expect(drawnIn()).toEqual(['second'])
  })

  it('stays in the page when the modal is hidden meanwhile', async () => {
    await mount()
    show(sheet('first'))
    pass(100)
    hide()
    open(sheet('second'))
    toast()
    pass(1000)

    expect(drawnIn()).toEqual(['page'])
  })
})

describe('the place of a toast in a modal', () => {
  beforeEach(followPostureInsets)

  /** A toast in a modal on a phone with a Dynamic Island. */
  const toastIn = async (modal: Partial<ModalProps>) => {
    setPosture('plainPhone')
    setInsets({...plainPhone.insets, top: 62})
    await mount()
    show(sheet('first', modal))
    if (Platform.OS === 'android') pass(200)
    toast()
    expect(drawnIn()).toEqual(['first'])
  }

  it('is below the status area in a sheet', async () => {
    await toastIn({})

    expect(top()).toBe(62)
  })

  it('stays there in a fullScreen modal when the page behind it loses its insets', async () => {
    await toastIn({fullScreen: true, height: undefined})
    await act(async () => setInsets({...plainPhone.insets, top: 0}))
    // The insets hook is a mock here, which renders nothing anew.
    act(() => Modal.updateModal({}, 1))

    expect(top()).toBe(62)
  })

  it.each(['pageSheet', 'formSheet'] as const)(
    'is 30 from the top of the card of a %s',
    async (presentationStyle) => {
      await toastIn({fullScreen: true, height: undefined, presentationStyle})

      expect(top()).toBe(30)
    }
  )

  it('is below the status bar in a pageSheet on Android, which has no cards', async () => {
    Platform.OS = 'android'
    jest.useFakeTimers()
    await toastIn({fullScreen: true, height: undefined, presentationStyle: 'pageSheet'})

    expect(top()).toBe(62 + 8)
  })

  describe('on a Duo', () => {
    const outletIn = async (posture: PostureName, modal: Partial<ModalProps>) => {
      setPosture(posture)
      await mount()
      show(sheet('first', modal))
      toast()
      expect(drawnIn()).toEqual(['first'])

      return flat(screen.getByTestId(OUTLET))
    }

    it('is in the frame of the overlays in a sheet and in a fullScreen modal', async () => {
      const frame = {start: 495.5, width: 371.5, top: 30}

      expect(await outletIn('halfOpen', {})).toMatchObject(frame)
      hide()
      expect(await outletIn('halfOpen', {fullScreen: true})).toMatchObject(frame)
    })

    // The frame is measured in the window, but the outlet is laid out in the card.
    it.each([
      ['closed', {marginStart: 0, marginEnd: 84}],
      ['closedLandscapeLeft', {marginStart: 84, marginEnd: 0}],
      ['openLeft', {marginStart: 0, marginEnd: 0}],
      ['upright', {marginStart: 0, marginEnd: 0}],
    ] as const)(
      '%s: is between the edges of a pageSheet, beside the strip',
      async (name, sides) => {
        const outlet = await outletIn(name, {fullScreen: true, presentationStyle: 'pageSheet'})

        expect(outlet).toMatchObject({left: 0, right: 0, top: 30, ...sides})
        expect(outlet.width).toBeUndefined()
      }
    )
  })
})
