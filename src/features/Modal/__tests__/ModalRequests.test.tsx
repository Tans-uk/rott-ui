import React from 'react'

import {AccessibilityInfo, Modal as RNModal, StyleSheet, Text} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {display} from '../../../utils'
import {ModalComponent} from '../components'
import {Modal, modalRef, SHEET_ANIMATION_DURATION, useModal, type ModalProps} from '../index'
import {PanResponderAnimation} from '../utils'

import {useSharedValue, withTiming} from 'react-native-reanimated'

jest.mock('../utils', () => {
  const actual = jest.requireActual('../utils')

  return {...actual, PanResponderAnimation: jest.fn(actual.PanResponderAnimation)}
})

const SCRIM = 'modal-sheet-scrim-test-id'
const BODY = 'modal-sheet-body-test-id'
const OUTSIDE = 'outside-tap-area-test-id'
// A scrim that closes nothing is hidden from screen readers, and so from a plain query.
const HIDDEN = {includeHiddenElements: true}
const HANDLE = 'slide-to-close-button-test-id'

// A value lives as long as its component, as on device (see ModalSheetAnimation.test.tsx).
function useStableSharedValue<T>(value: T) {
  return React.useRef({value}).current
}

const children = <Text testID='content'>content</Text>

const plain = (extra: Partial<ModalProps> = {}): ModalProps => ({
  visible: true,
  height: 50,
  children,
  ...extra,
})

const sheet = (extra: Partial<ModalProps> = {}): ModalProps =>
  plain({sheetAnimation: 'slide-fade', ...extra})

const stack = () => modalRef.current?.modals ?? []
const stackIds = () => stack().map((modal) => modal.id)

const flat = (element: any) => StyleSheet.flatten(element.props.style) ?? {}

const settle = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

const show = (modal: ModalProps) => act(() => Modal.showModal(modal))
const update = (modal: ModalProps, id?: number) => act(() => Modal.updateModal(modal, id))

/** The close callback of the pan responder the latest render built: what a swipe calls. */
const swipeClose = () => {
  const calls = (PanResponderAnimation as jest.Mock).mock.calls

  return calls[calls.length - 1]![2] as () => void
}

describe('Modal consumer requests', () => {
  const originalTiming = (withTiming as jest.Mock).getMockImplementation()
  const originalSharedValue = (useSharedValue as jest.Mock).getMockImplementation()

  beforeEach(() => {
    ;(useSharedValue as jest.Mock).mockImplementation(useStableSharedValue)
    ;(withTiming as jest.Mock).mockImplementation((value, _config, callback) => {
      if (callback) setTimeout(() => callback(true), 0)

      return value
    })
    ;(withTiming as jest.Mock).mockClear()
    ;(PanResponderAnimation as jest.Mock).mockClear()
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
  })

  afterEach(() => {
    ;(withTiming as jest.Mock).mockImplementation(originalTiming)
    ;(useSharedValue as jest.Mock).mockImplementation(originalSharedValue)
    jest.restoreAllMocks()
  })

  describe('13. updateModal applies close settings', () => {
    it('applies slideToClose, disableOutsideClick and onClose without new children, in place', async () => {
      const first = jest.fn()
      const second = jest.fn()
      const screen = await render(<></>)
      show(plain({header: {title: 'Title'}, onClose: first}))
      const modal = stack()[0]
      expect(screen.queryByTestId(HANDLE)).toBeNull()

      update({id: 1, slideToClose: true, disableOutsideClick: true, onClose: second})

      expect(stack()[0]).toBe(modal)
      expect(screen.getByTestId(HANDLE)).toBeTruthy()
      fireEvent.press(screen.getByTestId(OUTSIDE, HIDDEN))
      await settle()
      expect(first).not.toHaveBeenCalled()
      expect(second).not.toHaveBeenCalled()
      expect(stackIds()).toEqual([1])
    })

    it('applies a height passed with the same children (fix)', async () => {
      const screen = await render(<></>)
      show(plain({height: 50}))
      const before = flat(screen.UNSAFE_getByType(RNModal)).height

      update({id: 1, height: 80, children})

      expect(flat(screen.UNSAFE_getByType(RNModal)).height).toBeGreaterThan(before)
    })

    it('keeps the fields that are absent', async () => {
      const onClose = jest.fn()
      const screen = await render(<></>)
      show(plain({onClose}))

      update({id: 1, height: 80})

      fireEvent.press(screen.getByTestId(OUTSIDE))
      await settle()
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('clears a field passed as undefined', async () => {
      const onClose = jest.fn()
      const screen = await render(<></>)
      show(plain({onClose}))

      update({id: 1, onClose: undefined})

      fireEvent.press(screen.getByTestId(OUTSIDE, HIDDEN))
      await settle()
      expect(onClose).not.toHaveBeenCalled()
      expect(stackIds()).toEqual([1])
    })

    it('the swipe uses the current onClose', async () => {
      const first = jest.fn()
      const second = jest.fn()
      await render(<></>)
      show(plain({slideToClose: true, onClose: first}))

      update({id: 1, onClose: second})
      act(() => swipeClose()())

      expect(first).not.toHaveBeenCalled()
      expect(second).toHaveBeenCalledTimes(1)
    })

    it('applies sheetAnimation', async () => {
      const screen = await render(<></>)
      show(plain())
      expect(screen.queryByTestId(SCRIM)).toBeNull()

      update({id: 1, sheetAnimation: 'slide-fade'})

      expect(screen.getByTestId(SCRIM)).toBeTruthy()
    })

    it('Modal.updateModal passes the id it is given', async () => {
      const screen = await render(<></>)
      show(plain({header: {title: 'Title'}}))

      update({slideToClose: true}, 1)

      expect(screen.getByTestId(HANDLE)).toBeTruthy()
    })
  })

  describe('14. onDismissed and SHEET_ANIMATION_DURATION', () => {
    it('exports the sheet animation duration from the feature and the package root', () => {
      expect(SHEET_ANIMATION_DURATION).toBe(250)
      expect(require('../../../index').SHEET_ANIMATION_DURATION).toBe(250)
    })

    it('is called once, after hideModal has removed a plain modal', async () => {
      const onDismissed = jest.fn(() => {
        // The modal has left the stack by the time it runs.
        expect(stackIds()).toEqual([])
      })
      await render(<></>)
      show(plain({onDismissed}))
      update({id: 1, height: 80})
      expect(onDismissed).not.toHaveBeenCalled()

      act(() => Modal.hideModal(1))
      expect(onDismissed).toHaveBeenCalledTimes(1)

      show(plain())
      act(() => Modal.hideModal())
      expect(onDismissed).toHaveBeenCalledTimes(1)
    })

    it('for a slide-fade sheet it waits for the exit to end', async () => {
      const onDismissed = jest.fn()
      await render(<></>)
      show(sheet({onDismissed}))
      await settle()

      act(() => Modal.hideModal(1))
      expect(stackIds()).toEqual([1])
      expect(onDismissed).not.toHaveBeenCalled()

      await settle()
      expect(stackIds()).toEqual([])
      expect(onDismissed).toHaveBeenCalledTimes(1)
    })

    it('is called after an outside tap, the back button and hideAllModal', async () => {
      const tapped = jest.fn()
      const back = jest.fn()
      const kept = jest.fn()
      const removed = jest.fn()
      const screen = await render(<></>)

      show(plain({onClose: () => {}, onDismissed: tapped}))
      fireEvent.press(screen.getByTestId(OUTSIDE))
      await settle()
      expect(tapped).toHaveBeenCalledTimes(1)

      show(plain({onDismissed: back}))
      act(() => screen.UNSAFE_getByType(RNModal).props.onRequestClose())
      await settle()
      expect(back).toHaveBeenCalledTimes(1)

      show(plain({onDismissed: kept}))
      show(plain({onDismissed: removed}))
      const keptId = stack()[0]!.id
      act(() => Modal.hideAllModal((modal) => modal.id === keptId))
      expect(removed).toHaveBeenCalledTimes(1)
      expect(kept).not.toHaveBeenCalled()
    })

    it('a closing sheet replaced by a re-show of its id is not dismissed', async () => {
      const old = jest.fn()
      const replacement = jest.fn()
      await render(<></>)
      show(sheet({id: 5, onDismissed: old}))
      await settle()

      act(() => Modal.hideModal(5))
      show(sheet({id: 5, onDismissed: replacement}))
      await settle()
      expect(old).not.toHaveBeenCalled()
      expect(replacement).not.toHaveBeenCalled()

      act(() => Modal.hideModal(5))
      await settle()
      expect(old).not.toHaveBeenCalled()
      expect(replacement).toHaveBeenCalledTimes(1)
    })

    it('a swipe close dismisses it too', async () => {
      const onDismissed = jest.fn()
      await render(<></>)
      show(plain({slideToClose: true, onDismissed}))

      act(() => swipeClose()())

      expect(onDismissed).toHaveBeenCalledTimes(1)
    })
  })

  describe('17. a closing sheet ignores touches', () => {
    it('the body takes no touches while the exit runs, and again after a re-show', async () => {
      const screen = await render(<></>)
      show(sheet({id: 5}))
      await settle()
      expect(screen.getByTestId(BODY).props.pointerEvents).toBeUndefined()

      act(() => Modal.hideModal(5))
      expect(screen.getByTestId(BODY).props.pointerEvents).toBe('none')

      show(sheet({id: 5}))
      expect(screen.getByTestId(BODY).props.pointerEvents).toBeUndefined()
    })

    it('an outside tap or back press while closing does not call onClose again', async () => {
      const onClose = jest.fn()
      const screen = await render(<></>)
      show(sheet({onClose}))
      await settle()
      ;(withTiming as jest.Mock).mockImplementation((value) => value)

      fireEvent.press(screen.getByTestId(OUTSIDE))
      fireEvent.press(screen.getByTestId(OUTSIDE))
      act(() => screen.UNSAFE_getByType(RNModal).props.onRequestClose())

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('18. the empty stack after a slide-fade sheet', () => {
    it('dismisses the native modal without its fade', async () => {
      const screen = await render(<></>)
      show(sheet())
      await settle()

      act(() => Modal.hideModal(1))
      await settle()

      expect(stackIds()).toEqual([])
      const root = screen.UNSAFE_getByType(RNModal)
      expect(root.props.visible).toBe(false)
      expect(root.props.animationType).toBe('none')
    })

    it('keeps the default fade after a plain modal, also one shown after a sheet', async () => {
      const screen = await render(<></>)
      show(plain())
      act(() => Modal.hideModal(1))
      expect(screen.UNSAFE_getByType(RNModal).props.animationType).toBe('fade')

      show(sheet())
      await settle()
      act(() => Modal.hideModal())
      await settle()
      expect(screen.UNSAFE_getByType(RNModal).props.animationType).toBe('none')

      show(plain())
      act(() => Modal.hideModal())
      expect(screen.UNSAFE_getByType(RNModal).props.animationType).toBe('fade')
    })
  })

  describe('21. a swipe close also hides (fix)', () => {
    it('calls onClose and removes the modal', async () => {
      const onClose = jest.fn()
      const screen = await render(<></>)
      show(plain({slideToClose: true, onClose}))

      act(() => swipeClose()())

      expect(onClose).toHaveBeenCalledTimes(1)
      expect(stackIds()).toEqual([])
      expect(screen.queryByTestId('content')).toBeNull()
    })

    it('an onClose that hides by id itself closes only that modal', async () => {
      const onClose = jest.fn(() => Modal.hideModal(2))
      const screen = await render(<></>)
      show(plain({height: 100, children: <Text testID='below'>below</Text>}))
      show(plain({height: 50, slideToClose: true, onClose}))

      // The sheet on top is the 50% one: its pan responder travels the height it is drawn at,
      // which is 50% of the reference height (422), in real pixels.
      const calls = (PanResponderAnimation as jest.Mock).mock.calls.filter(
        ([height]) => height === display.normalize(display.setHeight(50))
      )
      act(() => calls[calls.length - 1]![2]())

      expect(onClose).toHaveBeenCalledTimes(1)
      expect(stackIds()).toEqual([1])
      expect(screen.getByTestId('below')).toBeTruthy()
    })

    it('a slide-fade sheet whose onClose hides by id leaves after its exit', async () => {
      const onClose = jest.fn(() => Modal.hideModal(1))
      await render(<></>)
      show(sheet({slideToClose: true, onClose}))
      await settle()

      act(() => swipeClose()())
      expect(onClose).toHaveBeenCalledTimes(1)

      await settle()
      expect(stackIds()).toEqual([])
    })
  })

  describe('review fixes', () => {
    it('a re-show of an existing id replaces onDismissed only when the key is passed', async () => {
      const old = jest.fn()
      const replacement = jest.fn()
      await render(<></>)
      show(plain({id: 5, onDismissed: old}))
      show(plain({id: 5, onDismissed: replacement}))
      // No key: the current callback stays.
      show(plain({id: 5}))

      act(() => Modal.hideModal(5))

      expect(old).not.toHaveBeenCalled()
      expect(replacement).toHaveBeenCalledTimes(1)
    })

    it('updateModal applies onDismissed by presence', async () => {
      const old = jest.fn()
      const replacement = jest.fn()
      await render(<></>)
      show(plain({id: 5, onDismissed: old}))

      update({id: 5, onDismissed: replacement})
      act(() => Modal.hideModal(5))
      expect(old).not.toHaveBeenCalled()
      expect(replacement).toHaveBeenCalledTimes(1)

      show(plain({id: 6, onDismissed: old}))
      update({id: 6, onDismissed: undefined})
      act(() => Modal.hideModal(6))
      expect(old).not.toHaveBeenCalled()
    })

    it('onDismissed runs once for a modal shown and hidden before a render', async () => {
      const byId = jest.fn()
      const anonymous = jest.fn()
      const all = jest.fn()
      await render(<></>)

      act(() => {
        Modal.showModal(plain({id: 5, onDismissed: byId}))
        Modal.hideModal(5)
      })
      act(() => {
        Modal.showModal(plain({onDismissed: anonymous}))
        Modal.hideModal()
      })
      act(() => {
        Modal.showModal(plain({onDismissed: all}))
        Modal.hideAllModal(() => false)
      })
      await settle()

      expect(stackIds()).toEqual([])
      expect(byId).toHaveBeenCalledTimes(1)
      expect(anonymous).toHaveBeenCalledTimes(1)
      expect(all).toHaveBeenCalledTimes(1)
    })

    it('onDismissed is not called twice when the removal is also committed', async () => {
      const onDismissed = jest.fn()
      await render(<></>)
      show(plain({id: 5, onDismissed}))

      act(() => Modal.hideModal(5))
      // A later commit must not report it again.
      show(plain({id: 6}))
      act(() => Modal.hideModal(6))

      expect(onDismissed).toHaveBeenCalledTimes(1)
    })

    it('useModal re-applies only header, children and height on a deps change', async () => {
      const onClose = jest.fn()
      const Consumer = ({dep}: {dep: number}) => {
        const modal = useModal(
          {
            id: 9,
            visible: true,
            height: 50,
            disableOutsideClick: false,
            onClose,
            children: <Text testID='content'>{`dep ${dep}`}</Text>,
          },
          [dep]
        )
        React.useEffect(() => {
          if (dep === 1) modal.showModal()
        }, [])

        return null
      }
      const screen = await render(<Consumer dep={1} />)
      expect(stackIds()).toEqual([9])

      // A manual lock after the show.
      update({disableOutsideClick: true}, 9)
      await screen.rerenderAsync(<Consumer dep={2} />)

      expect(screen.getByText('dep 2')).toBeTruthy()
      fireEvent.press(screen.getByTestId(OUTSIDE, HIDDEN))
      await settle()
      expect(onClose).not.toHaveBeenCalled()
      expect(stackIds()).toEqual([9])
    })

    it("a swipe on a standalone ModalComponent does not hide the provider's modal", async () => {
      const onClose = jest.fn()
      await render(
        <ModalComponent visible height={30} slideToClose onClose={onClose}>
          {children}
        </ModalComponent>
      )
      show(plain({height: 50}))
      expect(stackIds()).toEqual([1])

      // The standalone sheet is the 30% one: its pan responder travels the height it is drawn at,
      // which is 30% of the reference height (253.2), in real pixels.
      const calls = (PanResponderAnimation as jest.Mock).mock.calls.filter(
        ([height]) => height === display.normalize(display.setHeight(30))
      )
      act(() => calls[calls.length - 1]![2]())

      expect(onClose).toHaveBeenCalledTimes(1)
      expect(stackIds()).toEqual([1])
    })
  })
})
