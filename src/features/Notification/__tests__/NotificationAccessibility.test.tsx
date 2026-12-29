import React, {StrictMode, useEffect, useRef, type ReactElement} from 'react'

import {AccessibilityInfo, Platform, Text} from 'react-native'

import {act, fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {setActiveLanguage} from '../../../libs/i18n/utils/activeLanguage'
import {RottProvider} from '../../../providers/RottProvider'
import {Button} from '../../Button'
import {Modal} from '../../Modal'
import {Notification} from '../index'

// The language of a provider has to reach the toast, which reads the live themeConfig.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})
// Jest's own Modal is not the native element that tells when the sheet is on the screen.
jest.mock('react-native/Libraries/Modal/Modal', () =>
  jest.requireActual('react-native/Libraries/Modal/Modal')
)

const CARD = 'notification-pressable-test-id'
const SCREEN_READER = 'screenReaderChanged'

type Listener = (enabled: boolean) => void

let listeners: Listener[] = []

/** What the system answers when the library asks for the screen reader. */
const screenReader = (answer: () => Promise<boolean>) =>
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockImplementation(answer).mockClear()
const on = async () => true
const off = async () => false

const change = (run: () => void) => act(async () => run())
const pass = (ms: number) => change(() => jest.advanceTimersByTime(ms))
const switchScreenReader = (enabled: boolean) =>
  change(() => listeners.forEach((listener) => listener(enabled)))

const announced = () =>
  jest
    .mocked(AccessibilityInfo.announceForAccessibilityWithOptions)
    .mock.calls.map(([text]) => text)

/** The texts of the toasts on the screen, from the top down. */
const names = () =>
  screen.queryAllByTestId(CARD).map(({props}) => props.accessibilityLabel as string)
const card = () => screen.getByTestId(CARD)
const actions = () => card().props.accessibilityActions as {name: string; label: string}[]
const perform = (actionName: string) =>
  change(() => fireEvent(card(), 'accessibilityAction', {nativeEvent: {actionName}}))

const page = <Text>page</Text>
const inLanguage = (name: string, ui: ReactElement = page) => (
  <RottProvider config={{options: {language: {name}}}}>{ui}</RottProvider>
)

type Element = ReturnType<typeof screen.getByTestId>

/** The native window of the open sheet. */
const sheet = () =>
  screen.UNSAFE_root.findAll((node: Element) => node.type === 'RCTModalHostView')[0]

const openSheet = async () => {
  await change(() => void Modal.showModal({animationType: 'none', children: <Text>sheet</Text>}))
  await change(() => sheet()!.props.onShow({nativeEvent: {}}))
}

/** The cards that are drawn in the sheet. */
const cardsInSheet = () => sheet()?.findAll((node: Element) => node === card()) ?? []

describe('Notification for screen readers', () => {
  const originalOS = Platform.OS

  beforeEach(() => {
    jest.useFakeTimers()
    listeners = []
    jest.mocked(AccessibilityInfo.announceForAccessibilityWithOptions).mockClear()
    screenReader(off)
    jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockImplementation((event: string, listener: unknown) => {
        if (event === SCREEN_READER) listeners.push(listener as Listener)

        return {
          remove: () => {
            listeners = listeners.filter((other) => other !== listener)
          },
        } as ReturnType<typeof AccessibilityInfo.addEventListener>
      })
  })

  afterEach(async () => {
    await change(() => {
      Modal.hideModal()
      Notification.hideAll()
      jest.advanceTimersByTime(300)
    })
    Platform.OS = originalOS
    jest.restoreAllMocks()
    jest.useRealTimers()
    setActiveLanguage('en-US')
  })

  describe('the announcement', () => {
    it.each([
      ['All changes stored', 'Saved, All changes stored'],
      [undefined, 'Saved'],
      ['', 'Saved'],
    ])('with the description %j is %j, once and behind what is being read', async (text, heard) => {
      await render(page)
      await change(() => Notification.success('Saved', text))
      await pass(3300)

      expect(AccessibilityInfo.announceForAccessibilityWithOptions).toHaveBeenCalledTimes(1)
      expect(AccessibilityInfo.announceForAccessibilityWithOptions).toHaveBeenCalledWith(heard, {
        queue: true,
      })
    })

    // The types ask for a string, plain JavaScript does not.
    it.each([
      ['is left out when it is an element', <Text key='text'>All changes stored</Text>, 'Saved'],
      ['is heard when it is a number', 12, 'Saved, 12'],
    ])('the description %s', async (_, description, heard) => {
      await render(page)
      await change(() => Notification.success('Saved', description as unknown as string))

      expect(announced()).toEqual([heard])
      expect(names()).toEqual([heard])
    })

    it('comes for each of several toasts, in their order', async () => {
      await render(page)
      await change(() => {
        Notification.info('1')
        Notification.show({title: '2', variant: 'primary', onPress: () => {}})
      })

      expect(announced()).toEqual(['1', '2'])
    })

    // On Android the toast is drawn in both windows for a moment.
    it.each(['ios', 'android'] as const)(
      'does not come again when the toast moves into a modal and back on %s',
      async (os) => {
        Platform.OS = os
        await render(page)
        await change(() => Notification.success('Saved'))
        await openSheet()
        await pass(50)
        expect(cardsInSheet()).toHaveLength(1)
        await change(() => Modal.hideModal())
        await pass(50)
        expect(cardsInSheet()).toHaveLength(0)
        expect(names()).toEqual(['Saved'])

        expect(announced()).toEqual(['Saved'])
      }
    )

    it('comes once for a toast from a first effect in StrictMode', async () => {
      const Greeting = () => {
        const done = useRef(false)
        useEffect(() => {
          if (done.current) return

          done.current = true
          Notification.info('Hello')
        }, [])

        return null
      }
      await render(
        <StrictMode>
          <Greeting />
        </StrictMode>
      )

      expect(announced()).toEqual(['Hello'])
    })

    it('does not come for a call after the provider has gone', async () => {
      await render(page)
      const {show} = Notification
      await screen.unmountAsync()
      show({title: 'Nobody sees this', variant: 'info'})

      expect(announced()).toEqual([])
    })
  })

  describe('the card', () => {
    it('is a button named by its text when it can be pressed', async () => {
      const onPress = jest.fn()
      await render(page)
      await change(() => Notification.success('Saved', undefined, onPress))
      fireEvent.press(screen.getByRole('button', {name: 'Saved'}))

      expect(onPress).toHaveBeenCalledTimes(1)
    })

    it('is one element with its whole text, and no button, when it can not', async () => {
      await render(page)
      await change(() => Notification.success('Saved', 'All changes stored'))

      expect(screen.queryByRole('button')).toBeNull()
      expect(screen.getByLabelText('Saved, All changes stored')).toBe(card())
      expect(card().props.accessible).toBe(true)
    })
  })

  describe('the action that closes it', () => {
    it('closes it without running onPress', async () => {
      const onPress = jest.fn()
      await render(page)
      await change(() => Notification.success('Saved', undefined, onPress))
      expect(actions()).toEqual([{name: 'Close', label: 'Close'}])
      await perform('another')
      await pass(300)
      expect(names()).toEqual(['Saved'])

      await perform('Close')
      await pass(300)
      expect(names()).toEqual([])
      expect(onPress).not.toHaveBeenCalled()
    })

    it('is there for a toast that can not be pressed, and closes only that one', async () => {
      await render(page)
      await change(() => {
        Notification.success('Saved')
        Notification.info('Synced')
      })
      await change(() =>
        fireEvent(screen.getByLabelText('Saved'), 'accessibilityAction', {
          nativeEvent: {actionName: 'Close'},
        })
      )
      await pass(300)

      expect(names()).toEqual(['Synced'])
    })

    it.each([
      ['in the page', false],
      ['in a sheet', true],
    ])('is in the language of the app, also after a switch, %s', async (_, inSheet) => {
      await render(inLanguage('en-US'), {wrapper: undefined})
      if (inSheet) await openSheet()
      await change(() => Notification.success('Saved'))
      expect(cardsInSheet()).toHaveLength(inSheet ? 1 : 0)
      expect(actions()).toEqual([{name: 'Close', label: 'Close'}])

      await screen.rerenderAsync(inLanguage('tr-TR'))
      expect(actions()).toEqual([{name: 'Kapat', label: 'Kapat'}])
      await perform('Kapat')
      await pass(300)
      expect(names()).toEqual([])
    })
  })

  describe('the time of a toast', () => {
    const showBoth = () =>
      change(() => {
        Notification.success('Saved')
        Notification.success('Open me', undefined, () => {})
      })

    it('does not run while the screen reader is on if it can be pressed', async () => {
      screenReader(on)
      await render(page)
      await showBoth()
      await pass(3000)
      await pass(300)
      expect(names()).toEqual(['Open me'])

      await pass(60_000)
      expect(names()).toEqual(['Open me'])
    })

    it('starts when the screen reader goes off', async () => {
      screenReader(on)
      await render(page)
      await showBoth()
      await pass(60_000)
      await switchScreenReader(false)
      await pass(2999)
      expect(card().props.accessibilityLabel).toBe('Open me')
      await pass(1)
      await pass(300)

      expect(names()).toEqual([])
    })

    it('stops when the screen reader comes on', async () => {
      await render(page)
      await showBoth()
      await pass(2000)
      await switchScreenReader(true)
      await pass(60_000)

      expect(names()).toEqual(['Open me'])
    })

    it('starts with the answer when that comes late', async () => {
      let answer = (_enabled: boolean) => {}
      screenReader(() => new Promise((resolve) => (answer = resolve)))
      await render(page)
      await showBoth()
      await pass(10_000)
      await change(() => answer(false))
      await pass(2999)
      expect(names()).toEqual(['Open me'])
      await pass(1)
      await pass(300)

      expect(names()).toEqual([])
    })

    it('does not run without an answer if it can be pressed', async () => {
      screenReader(() => new Promise(() => {}))
      await render(page)
      await showBoth()
      await pass(3000)
      await pass(300)
      expect(names()).toEqual(['Open me'])

      await pass(60_000)
      expect(names()).toEqual(['Open me'])
    })

    it('runs when the system can not tell', async () => {
      screenReader(() => Promise.reject(null))
      await render(page)
      await showBoth()
      await pass(3000)
      await pass(300)

      expect(names()).toEqual([])
    })

    it('runs with the screen reader on when the toast blocks the touches', async () => {
      screenReader(on)
      const onPress = jest.fn()
      await render(
        <RottProvider blockTouchesWhileNotificationVisible>
          <Button testID='button' text='Save' onPress={onPress} />
        </RottProvider>,
        {wrapper: undefined}
      )

      // The second one blocks the touches anew.
      for (const times of [1, 2]) {
        await change(() => Notification.info('Synced', undefined, () => {}))
        fireEvent.press(screen.getByTestId('button'))
        expect(onPress).toHaveBeenCalledTimes(times - 1)
        await pass(3000)
        await pass(300)
        expect(names()).toEqual([])
        fireEvent.press(screen.getByTestId('button'))
        expect(onPress).toHaveBeenCalledTimes(times)
      }
    })
  })

  describe('the question for the screen reader', () => {
    it('is asked only while a toast that can be pressed is open', async () => {
      const ask = screenReader(on)
      await render(page)
      await change(() => Notification.success('Saved'))
      expect(ask).not.toHaveBeenCalled()
      expect(listeners).toHaveLength(0)

      await change(() => Notification.success('Open me', undefined, () => {}))
      await change(() => Notification.success('Me too', undefined, () => {}))
      expect(ask).toHaveBeenCalledTimes(1)
      expect(listeners).toHaveLength(1)

      await change(() => Notification.hideAll())
      expect(listeners).toHaveLength(0)
    })

    it('is asked again for a later toast, whose time goes by the new answer', async () => {
      screenReader(on)
      await render(page)
      await change(() => Notification.success('Open me', undefined, () => {}))
      await change(() => Notification.hideAll())
      await pass(300)

      // Switched off meanwhile, when nobody listened.
      screenReader(off)
      await change(() => Notification.success('Open me', undefined, () => {}))
      await pass(3000)
      await pass(300)

      expect(names()).toEqual([])
    })

    it('is asked again for a later toast, which waits when the new answer is yes', async () => {
      await render(page)
      await change(() => Notification.success('Open me', undefined, () => {}))
      await change(() => Notification.hideAll())
      await pass(300)

      // Switched on meanwhile, when nobody listened.
      screenReader(on)
      await change(() => Notification.success('Open me', undefined, () => {}))
      await pass(60_000)

      expect(names()).toEqual(['Open me'])
    })

    it('leaves no listener behind when the app unmounts', async () => {
      await render(page)
      await change(() => Notification.success('Open me', undefined, () => {}))
      expect(listeners).toHaveLength(1)
      await screen.unmountAsync()

      expect(listeners).toHaveLength(0)
    })
  })
})
