import React, {Fragment, StrictMode, useEffect, useRef} from 'react'

import {Text} from 'react-native'

import {act, fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {RottProvider, themeConfig} from '../../../providers/RottProvider'
import {Button} from '../../Button'
import {Icon} from '../../Icon'
import {Notification, NotificationComponent, NotificationProvider, useNotification} from '../index'

// The setup's providers mock builds a second copy of themeConfig for modules loaded while
// it runs; this file needs the live one so a swapped palette reaches the provider.
jest.unmock('../../../providers')

const TITLE = 'notification-title-test-id'
const CARD = 'notification-pressable-test-id'

const change = (run: () => void) => act(async () => run())
const pass = (ms: number) => change(() => jest.advanceTimersByTime(ms))
/** Hidden toasts are on their way out for a moment; this is a little longer than that. */
const leave = () => pass(300)

/** From the top of the screen down. */
const titles = () => screen.queryAllByTestId(TITLE).map((title) => title.props.children)
const press = (testID: string) => fireEvent.press(screen.getByTestId(testID))
/** The view around the app and its toasts. */
const appView = () => {
  let view = screen.getByTestId('button').parent
  while (view && !/^box-/.test(view.props.pointerEvents)) view = view.parent

  return view
}

/** The timers that wait for a later moment; React's own work, which is due at once, runs first. */
const waitingTimers = () => {
  jest.advanceTimersByTime(0)

  return jest.getTimerCount()
}

const renderApp = (onPress?: () => void) =>
  render(<Button testID='button' text='Save' onPress={onPress} />)

const renderBlockingApp = (onPress?: () => void) =>
  render(<Button testID='button' text='Save' onPress={onPress} />, {
    wrapper: ({children}: {children: React.ReactNode}) => (
      <RottProvider blockTouchesWhileNotificationVisible>{children}</RottProvider>
    ),
  })

describe('Notification -> Provider', () => {
  let errors: jest.SpyInstance
  let warnings: jest.SpyInstance

  beforeEach(() => {
    jest.useFakeTimers()
    errors = jest.spyOn(console, 'error')
    warnings = jest.spyOn(console, 'warn')
  })

  afterEach(async () => {
    await change(() => {
      Notification.hideAll()
      jest.advanceTimersByTime(300)
    })
    const printed = [...errors.mock.calls, ...warnings.mock.calls]
    jest.restoreAllMocks()
    jest.useRealTimers()
    expect(printed).toEqual([])
  })

  it('keeps the app pressable while a notification is visible', async () => {
    const onPress = jest.fn()
    await renderApp(onPress)

    await change(() => Notification.success('Saved'))
    expect(titles()).toEqual(['Saved'])
    press('button')

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('blocks touches while visible when the app opts in, and releases them on close', async () => {
    const onPress = jest.fn()
    await renderBlockingApp(onPress)

    await change(() => Notification.success('Saved'))
    press('button')
    expect(onPress).not.toHaveBeenCalled()

    await change(() => Notification.hideAll())
    await leave()
    press('button')
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('keeps blocking until the last toast closes, even when one closes twice', async () => {
    const onPress = jest.fn()
    await renderBlockingApp(onPress)
    let first = ''
    let second = ''

    await change(() => {
      first = Notification.success('Saved') ?? ''
      second = Notification.info('Synced') ?? ''
    })
    await change(() => {
      Notification.hide(first)
      Notification.hide(first)
    })
    await leave()
    expect(titles()).toEqual(['Synced'])
    press('button')
    expect(onPress).not.toHaveBeenCalled()

    await change(() => Notification.hide(second))
    await leave()
    press('button')
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  // React Native makes no native view for one that only does layout, and its `pointerEvents` are lost
  // with it. Jest has no native views: that the touches are blocked was seen on devices.
  it('keeps the native view that blocks the touches, with a toast and without', async () => {
    await renderBlockingApp()
    expect(appView()?.props).toMatchObject({pointerEvents: 'box-none', collapsable: false})

    await change(() => Notification.success('Saved'))
    expect(appView()?.props).toMatchObject({pointerEvents: 'box-only', collapsable: false})

    await change(() => Notification.hideAll())
    await leave()
    expect(appView()?.props).toMatchObject({pointerEvents: 'box-none', collapsable: false})
  })

  it('leaves that view to React Native when the app does not opt in', async () => {
    await renderApp()
    expect(appView()?.props.pointerEvents).toBe('box-none')
    expect(appView()?.props.collapsable).toBeUndefined()

    await change(() => Notification.success('Saved'))
    expect(appView()?.props.pointerEvents).toBe('box-none')
    expect(appView()?.props.collapsable).toBeUndefined()
  })

  it('does not go on blocking for toasts that later ones pushed out', async () => {
    const onPress = jest.fn()
    await renderBlockingApp(onPress)

    await change(() => ['1', '2', '3', '4', '5'].forEach((title) => Notification.info(title)))
    await pass(3000)
    await leave()
    press('button')

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('hides every notification through Notification.hideAll()', async () => {
    await renderApp()

    await change(() => {
      Notification.success('Saved')
      Notification.info('Synced', undefined, () => {})
    })
    expect(titles()).toEqual(['Synced', 'Saved'])
    await change(() => Notification.hideAll())
    await leave()

    expect(titles()).toEqual([])
  })

  it('returns the id at once, and hides by it in the same tick', async () => {
    await renderApp()

    await change(() => {
      const id = Notification.success('Saved')
      expect(id).toEqual(expect.stringMatching(/./))
      Notification.success('Kept')
      Notification.hide(id!)
    })
    await leave()

    expect(titles()).toEqual(['Kept'])
  })

  it('calls onPress and closes when the notification is tapped', async () => {
    const onPress = jest.fn()
    await renderApp()

    await change(() => Notification.success('Saved', 'All changes stored', onPress))
    expect(screen.getByText('All changes stored')).toBeOnTheScreen()
    press(CARD)
    await leave()

    expect(onPress).toHaveBeenCalledTimes(1)
    expect(titles()).toEqual([])
  })

  it('calls onPress once for two taps in a row', async () => {
    const onPress = jest.fn()
    await renderApp()

    await change(() => Notification.success('Saved', undefined, onPress))
    const {onClick} = screen.getByTestId(CARD).props
    await change(() => {
      onClick({})
      onClick({})
    })
    await change(() => onClick({}))

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('closes a notification after 3 seconds, one that can be pressed too', async () => {
    await renderApp()

    await change(() => {
      Notification.success('Saved')
      Notification.success('Open me', undefined, () => {})
    })
    await pass(2999)
    expect(titles()).toEqual(['Open me', 'Saved'])
    await pass(1)
    await leave()

    expect(titles()).toEqual([])
  })

  it('shows the last three of five calls, the newest first', async () => {
    await renderApp()

    await change(() => ['1', '2', '3', '4', '5'].forEach((title) => Notification.info(title)))
    await leave()

    expect(titles()).toEqual(['5', '4', '3'])
  })

  it('shows a colour of the palette, with its description and its onPress', async () => {
    const onPress = jest.fn()
    await renderApp()

    await change(() =>
      Notification.show({title: 'News', description: 'Read on', variant: 'primary', onPress})
    )
    expect(screen.getByText('Read on')).toBeOnTheScreen()
    expect(screen.UNSAFE_getByType(NotificationComponent).props.variantColor).toBe(
      themeConfig.colors.primary
    )
    press(CARD)

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  // StrictMode runs every effect of the tree, undoes them all and runs them again. What the app
  // showed the first time must stay: an effect that shows its notification once does not repeat it.
  it.each([
    ['from a first effect', Fragment, 'always', ['Hello']],
    ['from a first effect in StrictMode', StrictMode, 'once', ['Hello']],
    ['twice from an effect that StrictMode repeats', StrictMode, 'always', ['Hello', 'Hello']],
  ] as const)('shows a notification %s', async (_, Mode, shows, shown) => {
    const Greeting = () => {
      const done = useRef(false)
      useEffect(() => {
        if (done.current && shows === 'once') return

        done.current = true
        Notification.info('Hello')
      }, [])

      return null
    }
    await render(
      <Mode>
        <NotificationProvider>
          <Greeting />
        </NotificationProvider>
      </Mode>,
      {wrapper: undefined}
    )

    expect(titles()).toEqual(shown)
  })

  it('counts the open and the closing ones in useNotification().notifications', async () => {
    const Count = () => <Text testID='count'>{useNotification().notifications}</Text>
    const count = () => screen.getByTestId('count').props.children
    await render(<Count />)
    expect(count()).toBe(0)

    await change(() => {
      Notification.info('1')
      Notification.info('2')
    })
    expect(count()).toBe(2)
    await change(() => Notification.hideAll())
    expect(count()).toBe(2)
    await leave()
    expect(count()).toBe(0)
  })

  it('does nothing once its provider has gone, and shows in one that is mounted again', async () => {
    const app = (key: string) => (
      <NotificationProvider key={key}>
        <Text>App</Text>
      </NotificationProvider>
    )
    await render(app('first'), {wrapper: undefined})
    await change(() => Notification.info('Old'))
    const {show} = Notification
    await screen.unmountAsync()
    expect(show({title: 'Nobody sees this', variant: 'info'})).toBe('')
    expect(waitingTimers()).toBe(0)

    await render(app('second'), {wrapper: undefined})
    await change(() => Notification.info('New'))
    expect(titles()).toEqual(['New'])
  })

  it('leaves nothing behind when the app unmounts with a toast under a finger', async () => {
    await renderApp()
    await change(() => {
      Notification.success('Saved')
      Notification.info('Synced')
      Notification.hide(Notification.info('Leaving') ?? '')
    })
    expect(waitingTimers()).toBe(3)
    const touches = [{identifier: 'a'}]
    // The lowest one, which is open; the one at the top is leaving.
    act(() =>
      screen
        .getAllByTestId('toast-test-id')
        .at(-1)!
        .props.onTouchStart({nativeEvent: {changedTouches: touches, touches}})
    )
    await screen.unmountAsync()

    expect(waitingTimers()).toBe(0)
    // What was printed is checked after every test of this file.
  })

  describe('notification colours', () => {
    const kinds = ['success', 'danger', 'warning', 'info'] as const
    const defaults = {
      success: 'rgba(92, 201, 138, 1)',
      danger: 'rgba(209, 94, 83, 1)',
      warning: 'rgba(255, 173, 50, 1)',
      info: 'rgba(77, 175, 234, 1)',
    }
    const colors = themeConfig.colors as Record<string, string>
    const original = {...colors}
    const colorOf = async (kind: (typeof kinds)[number]) => {
      await change(() => Notification[kind]('T'))

      return screen.UNSAFE_getByType(NotificationComponent).props.variantColor
    }

    afterEach(() => {
      kinds.forEach((kind) => {
        colors[`${kind}-notification`] = original[`${kind}-notification`] as string
      })
    })

    beforeEach(async () => {
      await render(<></>)
    })

    it.each(kinds)('keeps the default %s colour', async (kind) => {
      expect(await colorOf(kind)).toBe(defaults[kind])
    })

    it.each(kinds)('reads the %s colour from the theme at render time', async (kind) => {
      colors[`${kind}-notification`] = `#0${kinds.indexOf(kind)}0000`

      expect(await colorOf(kind)).toBe(`#0${kinds.indexOf(kind)}0000`)
    })

    describe('when the app palette lacks the notification colours', () => {
      const palette = themeConfig.colors
      const iconColorOf = async (kind: (typeof kinds)[number]) => {
        await change(() => Notification[kind]('T'))

        return screen.UNSAFE_getByType(Icon).props.color
      }

      beforeEach(() => {
        // The app theme may share the default colour object, so swap it instead of deleting keys.
        const {
          'success-notification': _s,
          'danger-notification': _d,
          'warning-notification': _w,
          'info-notification': _i,
          ...rest
        } = palette as Record<string, string>
        themeConfig.colors = rest as typeof palette
      })

      afterEach(() => {
        themeConfig.colors = palette
      })

      it.each(kinds)('falls back to the default %s bar colour', async (kind) => {
        expect(await colorOf(kind)).toBe(defaults[kind])
      })

      it.each(kinds)('falls back to the default %s icon colour', async (kind) => {
        expect(await iconColorOf(kind)).toBe(defaults[kind])
      })
    })
  })
})
