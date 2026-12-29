import React, {useState} from 'react'

import {
  Appearance,
  AppState,
  NativeModules,
  Platform,
  StatusBar,
  type AppStateStatus,
} from 'react-native'

import {SystemBars, type SystemBarsProps, type SystemBarStyle} from '..'
import {act, render, renderAsync} from '../../../__tests__/utils/testUtils'
import {Container} from '../../Container'

const mockSetNavigationBarStyle = jest.fn()
let mockModule: {setNavigationBarStyle: jest.Mock} | null = null

jest.mock('../../../specs/NativeRottSystemBars', () => ({
  __esModule: true,
  get default() {
    return mockModule
  },
}))

/** Lets the turn of the event loop end, which is when both bars are told. */
const turn = () => new Promise<void>((resolve) => setImmediate(resolve))

/** Lets both turns end: the library's, and the one React Native then sends its stack in. */
const settled = async () => {
  await turn()
  await turn()
}

const theme = (scheme: 'light' | 'dark' | null) =>
  jest.spyOn(Appearance, 'getColorScheme').mockReturnValue(scheme)

/** What the module was told since the last look. */
const sent = async (): Promise<SystemBarStyle[]> => {
  await turn()
  const styles = mockSetNavigationBarStyle.mock.calls.map(([style]) => style)
  mockSetNavigationBarStyle.mockClear()

  return styles
}

/** The last value the module got, or the one it starts with when it got none. */
const lastSentOrDefault = async () => {
  const styles = await sent()

  return styles[styles.length - 1] ?? 'default'
}

/**
 * What React Native last told its own status bar module. It sends only what changed, across tests
 * too, so this is never emptied.
 */
const topBar: {style?: string; hidden?: boolean} = {}
const {setStyle, setHidden} = NativeModules.StatusBarManager as Record<string, jest.Mock>

beforeAll(() => {
  setStyle!.mockImplementation((style) => {
    topBar.style = style
  })
  setHidden!.mockImplementation((hidden) => {
    topBar.hidden = hidden
  })
})

beforeEach(async () => {
  // What the unmounting of the test before still had to say.
  await sent()
  mockModule = {setNavigationBarStyle: mockSetNavigationBarStyle}
})

const {OS} = Platform

afterEach(() => {
  Platform.OS = OS
})

describe('the two bars of one SystemBars', () => {
  it.each<[SystemBarsProps, string | undefined, boolean | undefined, string]>([
    [{style: 'light'}, 'light-content', undefined, 'light'],
    [{style: {statusBar: 'dark', navigationBar: 'light'}}, 'dark-content', undefined, 'light'],
    [{style: {statusBar: 'dark'}}, 'dark-content', undefined, 'default'],
    [{hidden: true}, undefined, true, 'default'],
    [{hidden: {statusBar: false}}, undefined, false, 'default'],
  ])('%j', async (props, barStyle, hidden, navigation) => {
    Platform.OS = 'android'
    const {UNSAFE_getByType} = await render(<SystemBars {...props} />)

    expect(UNSAFE_getByType(StatusBar).props).toMatchObject({animated: true, barStyle, hidden})
    expect(await lastSentOrDefault()).toBe(navigation)
  })
})

describe('the navigation bar on Android', () => {
  beforeEach(() => {
    Platform.OS = 'android'
  })

  /** Two SystemBars side by side, each of which can go or change. */
  const pair = (first: SystemBarsProps | null, second: SystemBarsProps | null) => (
    <>
      {first && <SystemBars key='first' {...first} />}
      {second && <SystemBars key='second' {...second} />}
    </>
  )

  it('follows the last mounted one', async () => {
    const {rerenderAsync} = await render(pair({style: 'light'}, null))
    expect(await sent()).toEqual(['light'])

    await rerenderAsync(pair({style: 'light'}, {style: 'dark'}))
    expect(await sent()).toEqual(['dark'])
  })

  it('takes a value the last one leaves out from the one before', async () => {
    await render(pair({style: 'light'}, {style: {statusBar: 'dark'}, hidden: true}))

    expect(await sent()).toEqual(['light'])
  })

  it('stays as it is when the first of two goes', async () => {
    const {rerenderAsync} = await render(pair({style: 'light'}, {style: 'dark'}))
    await sent()

    await rerenderAsync(pair(null, {style: 'dark'}))
    expect(await sent()).toEqual([])
  })

  it('goes back to the first when the last goes, and to the default when none is left', async () => {
    const {rerenderAsync} = await render(pair({style: 'light'}, {style: 'dark'}))
    await sent()

    await rerenderAsync(pair({style: 'light'}, null))
    expect(await sent()).toEqual(['light'])

    await rerenderAsync(pair(null, null))
    expect(await sent()).toEqual(['default'])
  })

  it('stays as it is when the first of two changes, which counts once the last goes', async () => {
    const {rerenderAsync} = await render(pair({style: 'dark'}, {style: 'dark'}))
    await sent()

    await rerenderAsync(pair({style: 'light'}, {style: 'dark'}))
    expect(await sent()).toEqual([])

    await rerenderAsync(pair({style: 'light'}, null))
    expect(await sent()).toEqual(['light'])
  })

  it('is told once for several changes in one tick', async () => {
    let setStyleOfScreen: (style: SystemBarStyle) => void = () => {}
    const Screen = () => {
      const [style, setStyle] = useState<SystemBarStyle>('light')
      setStyleOfScreen = setStyle

      return <SystemBars style={style} />
    }
    await render(<Screen />)
    await sent()

    act(() => setStyleOfScreen('dark'))
    act(() => setStyleOfScreen('light'))
    act(() => setStyleOfScreen('dark'))
    expect(await sent()).toEqual(['dark'])

    act(() => setStyleOfScreen('light'))
    act(() => setStyleOfScreen('dark'))
    expect(await sent()).toEqual([])
  })

  it('is left alone where the module is missing', async () => {
    // The real spec file, as an app's own Jest run and an app that was not rebuilt read it.
    mockModule = jest.requireActual('../../../specs/NativeRottSystemBars').default
    expect(mockModule).toBeNull()

    const {rerenderAsync} = await render(<SystemBars style='light' />)
    await turn()
    await rerenderAsync(<SystemBars style='dark' hidden />)
    await turn()

    expect(topBar).toEqual({style: 'dark-content', hidden: true})
  })
})

it('tells the module nothing on iOS', async () => {
  const {rerenderAsync, unmountAsync} = await render(<SystemBars style='light' />)
  await rerenderAsync(<SystemBars style='dark' />)
  await unmountAsync()

  expect(await sent()).toEqual([])
})

describe.each(['ios', 'android'] as const)('the top bar on %s', (os) => {
  beforeEach(() => {
    Platform.OS = os
  })

  const ownBar = <StatusBar barStyle='light-content' hidden={false} />
  const ofContainer = {style: 'dark-content', hidden: true}

  it("follows React Native's StatusBar mounted after a Container, and goes back", async () => {
    const screen = (withOwnBar: boolean) => (
      <>
        <Container backgroundColor='white' />
        {withOwnBar && ownBar}
      </>
    )
    const {rerenderAsync} = await render(screen(false))
    await turn()
    expect(topBar).toEqual(ofContainer)

    await rerenderAsync(screen(true))
    await turn()
    expect(topBar).toEqual({style: 'light-content', hidden: false})

    await rerenderAsync(screen(false))
    await turn()
    expect(topBar).toEqual(ofContainer)
  })

  it("follows a Container mounted after React Native's StatusBar", async () => {
    await render(
      <>
        {ownBar}
        <Container backgroundColor='white' />
      </>
    )
    await turn()

    expect(topBar).toEqual(ofContainer)
  })
})

it('does not tell Android the top bar again in a render that changes neither value', async () => {
  Platform.OS = 'android'
  const {rerenderAsync} = await render(<SystemBars style='dark' hidden={{statusBar: true}} />)
  await turn()
  setStyle!.mockClear()

  await rerenderAsync(<SystemBars style='dark' hidden={{statusBar: true}} />)
  await turn()

  expect(setStyle).not.toHaveBeenCalled()
})

describe("the top bar's icons when no mounted SystemBars names a colour", () => {
  let setBarStyle: jest.SpyInstance

  beforeEach(async () => {
    await settled()
    // React Native's own default, so that nothing is left of the test before.
    StatusBar.setBarStyle('default')
    setBarStyle = jest.spyOn(StatusBar, 'setBarStyle')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe('on Android', () => {
    beforeEach(() => {
      Platform.OS = 'android'
    })

    describe.each([
      ['light', 'dark-content', 'grey-800', 'light-content'],
      ['dark', 'light-content', 'white', 'dark-content'],
      [null, 'dark-content', 'grey-800', 'light-content'],
    ] as const)('in the %s theme', (scheme, ofTheme, background, ofContainer) => {
      beforeEach(() => {
        theme(scheme)
      })

      it('are those of the theme after the last Container went', async () => {
        const {rerenderAsync} = await render(<Container backgroundColor={background} />)
        await settled()
        expect(topBar.style).toBe(ofContainer)

        await rerenderAsync(<></>)
        await settled()
        expect(topBar.style).toBe(ofTheme)
      })

      it('are those of the theme with a SystemBars that only hides', async () => {
        await render(<SystemBars hidden />)
        await settled()

        expect(topBar).toEqual({style: ofTheme, hidden: true})
      })

      it('are those of the theme once a SystemBars stops naming a colour', async () => {
        const named = background === 'white' ? 'dark' : 'light'
        const {rerenderAsync} = await render(<SystemBars style={named} />)
        await settled()
        expect(topBar.style).toBe(ofContainer)

        await rerenderAsync(<SystemBars style={{navigationBar: named}} />)
        await settled()
        expect(topBar.style).toBe(ofTheme)
      })

      it('are those of the Container, also under a SystemBars without a colour', async () => {
        const screen = (withHiding: boolean) => (
          <>
            <Container backgroundColor={background} />
            {withHiding && <SystemBars hidden />}
          </>
        )
        const {rerenderAsync} = await render(screen(false))
        await settled()
        expect(topBar.style).toBe(ofContainer)

        await rerenderAsync(screen(true))
        await settled()
        expect(topBar.style).toBe(ofContainer)
        expect(setBarStyle).not.toHaveBeenCalled()
      })
    })

    it("are left to the app's own StatusBar below a Container that went", async () => {
      theme('light')
      const screen = (withContainer: boolean) => (
        <>
          <StatusBar barStyle='light-content' />
          {withContainer && <Container backgroundColor='white' />}
        </>
      )
      const {rerenderAsync} = await render(screen(true))
      await settled()
      expect(topBar.style).toBe('dark-content')

      await rerenderAsync(screen(false))
      await settled()
      expect(topBar.style).toBe('light-content')
    })

    it("are left to the app's own StatusBar below a SystemBars without a colour", async () => {
      theme('light')
      await render(
        <>
          <StatusBar barStyle='light-content' />
          <SystemBars hidden />
        </>
      )
      await settled()

      expect(topBar).toEqual({style: 'light-content', hidden: true})
    })

    it('are set once for several changes in one tick', async () => {
      await render(
        <>
          <SystemBars hidden />
          <SystemBars hidden={false} />
        </>
      )
      await settled()

      expect(setBarStyle).toHaveBeenCalledTimes(1)
    })

    it('are not touched while one Container takes the place of another', async () => {
      const {rerenderAsync} = await render(<Container key='first' />)
      await settled()
      await rerenderAsync(<Container key='second' />)
      await settled()

      expect(setBarStyle).not.toHaveBeenCalled()
    })

    it('are not touched before the first SystemBars', async () => {
      await render(<StatusBar hidden />)
      await settled()

      expect(setBarStyle).not.toHaveBeenCalled()
    })
  })

  it('are left to React Native on iOS', async () => {
    const {rerenderAsync} = await render(<Container />)
    await settled()
    await rerenderAsync(<SystemBars hidden />)
    await settled()
    await rerenderAsync(<></>)
    await settled()

    expect(setBarStyle).not.toHaveBeenCalled()
    expect(topBar.style).toBe('default')
  })
})

describe('a change of the theme while the app is open', () => {
  let listeners: (() => void)[] = []

  const changeTheme = async (scheme: 'light' | 'dark') => {
    theme(scheme)
    listeners.forEach((listener) => listener())
    await settled()
  }

  beforeEach(async () => {
    await settled()
    Platform.OS = 'android'
    listeners = []
    theme('light')
    jest.spyOn(Appearance, 'addChangeListener').mockImplementation((listener) => {
      const own = () => listener({colorScheme: Appearance.getColorScheme()})
      listeners.push(own)

      return {
        remove: () => {
          listeners = listeners.filter((other) => other !== own)
        },
      } as ReturnType<typeof Appearance.addChangeListener>
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('reaches both bars when nobody names a colour', async () => {
    await render(<SystemBars hidden />)
    await settled()
    await sent()
    expect(topBar.style).toBe('dark-content')

    await changeTheme('dark')
    expect(topBar.style).toBe('light-content')
    // The module reads the theme when it is told, so the same word is a new colour.
    expect(await sent()).toEqual(['default'])

    await changeTheme('light')
    expect(topBar.style).toBe('dark-content')
    expect(await sent()).toEqual(['default'])
  })

  // What each bar is told.
  it.each<[string, SystemBarsProps, string[], string[]]>([
    ['the top', {style: {statusBar: 'dark'}}, [], ['default']],
    ['the bottom', {style: {navigationBar: 'dark'}}, ['light-content'], []],
    ['each', {style: 'dark'}, [], []],
  ])('leaves %s bar alone when its colour is named', async (_, props, top, bottom) => {
    await render(<SystemBars {...props} />)
    await settled()
    await sent()
    expect(topBar.style).toBe('dark-content')
    setStyle!.mockClear()

    await changeTheme('dark')

    expect([...new Set(setStyle!.mock.calls.map(([style]) => style))]).toEqual(top)
    expect(await sent()).toEqual(bottom)
  })

  it('counts for the bottom bar also when it came while no SystemBars was mounted', async () => {
    const {rerenderAsync} = await render(<SystemBars hidden />)
    await rerenderAsync(<></>)
    await settled()
    await sent()

    await changeTheme('dark')
    expect(await sent()).toEqual([])

    await rerenderAsync(<SystemBars hidden />)
    await settled()
    expect(topBar.style).toBe('light-content')
    expect(await sent()).toEqual(['default'])
  })

  it('is listened to once for all, until the last one goes', async () => {
    const {rerenderAsync} = await render(
      <>
        <SystemBars key='first' style='light' />
        <SystemBars key='second' hidden />
      </>
    )
    expect(listeners).toHaveLength(1)

    await rerenderAsync(<SystemBars key='second' style='dark' />)
    expect(listeners).toHaveLength(1)

    await rerenderAsync(<></>)
    expect(listeners).toHaveLength(0)

    await rerenderAsync(<SystemBars hidden />)
    expect(listeners).toHaveLength(1)
  })

  it('is not listened to on iOS', async () => {
    Platform.OS = 'ios'
    await render(<SystemBars hidden />)

    expect(Appearance.addChangeListener).not.toHaveBeenCalled()
  })
})

describe('the app under the status bar', () => {
  /** 0xff000000 as Android's signed integer. */
  const OPAQUE_BLACK = -0x1000000

  interface Start {
    os?: 'ios' | 'android'
    isEdgeToEdge: boolean | undefined
    /** The methods of StatusBar that this version of React Native does not have. */
    without?: ('setTranslucent' | 'setBackgroundColor')[]
  }

  interface Started {
    /** Renders what is mounted from now on, and lets both bars be told. */
    show: (ui: React.ReactElement) => Promise<void>
    SystemBars: typeof SystemBars
    StatusBar: typeof StatusBar
    /** What the native module was told about it, by us and by React Native. */
    told: () => boolean[]
    /** The colours behind the bar that the native module was told; 0 is fully transparent. */
    colours: () => number[]
    /** Our own calls. */
    asked: jest.SpyInstance
    askedColour: jest.SpyInstance
  }

  /**
   * One start of the app's JavaScript: React Native and SystemBars in a registry of their own, as
   * both remember what they did. The registry lasts until `run` ends.
   */
  const start = (
    {os = 'android', isEdgeToEdge, without = []}: Start,
    run: (app: Started) => Promise<void>
  ) =>
    jest.isolateModulesAsync(async () => {
      const native = require('react-native')
      native.Platform.OS = os
      const {DeviceInfo} = native
      // The mocks of the native modules are the same in every registry.
      const {setTranslucent, setColor} = native.NativeModules.StatusBarManager
      setTranslucent.mockClear()
      setColor.mockClear()
      jest.spyOn(DeviceInfo, 'getConstants').mockReturnValue({
        ...DeviceInfo.getConstants(),
        ...(isEdgeToEdge !== undefined && {isEdgeToEdge}),
      })
      const asked = jest.spyOn(native.StatusBar, 'setTranslucent')
      const askedColour = jest.spyOn(native.StatusBar, 'setBackgroundColor')
      without.forEach((method) => {
        native.StatusBar[method] = undefined
      })
      const {renderAsync} = require('@testing-library/react-native/pure')
      const {SystemBars: Bars} = require('..')
      const {rerenderAsync, unmountAsync} = await renderAsync(<></>, {
        // The test renderer throws for a tree without any element.
        wrapper: native.View,
      })

      const show = async (ui: React.ReactElement) => {
        await rerenderAsync(ui)
        // The library's turn, and the one React Native then sends its stack in.
        await turn()
        await turn()
      }
      const told = () => setTranslucent.mock.calls.map(([value]: [boolean]) => value)
      const colours = () => setColor.mock.calls.map(([value]: [number]) => value)

      try {
        await turn()
        const {StatusBar: Bar} = native
        await run({show, SystemBars: Bars, StatusBar: Bar, told, colours, asked, askedColour})
      } finally {
        await unmountAsync()
        await turn()
      }
    })

  it('is what the native module hears, from the first SystemBars until after the last', () =>
    start({isEdgeToEdge: true}, async ({show, told, colours, SystemBars: Bars}) => {
      await show(<Bars style='light' />)
      expect(told()).toContain(true)
      expect(told()).not.toContain(false)

      await show(
        <>
          <Bars style='light' />
          <Bars hidden />
        </>
      )
      await show(<Bars style='dark' />)
      await show(<></>)
      expect(told()).not.toContain(false)
      expect(new Set(colours())).toEqual(new Set([0]))
    }))

  it('is asked for once, also by two SystemBars and by one that mounts again', () =>
    start({isEdgeToEdge: true}, async ({show, asked, askedColour, SystemBars: Bars}) => {
      await show(
        <>
          <Bars style='light' />
          <Bars hidden />
        </>
      )
      await show(<></>)
      await show(<Bars style='dark' />)

      expect(asked.mock.calls).toEqual([[true]])
      expect(askedColour.mock.calls).toEqual([['transparent']])
    }))

  it("is put right when the app's own StatusBar has said otherwise", () =>
    start({isEdgeToEdge: true}, async ({show, told, colours, SystemBars: Bars, StatusBar: Bar}) => {
      const screen = (withBars: boolean, barStyle: 'light-content' | 'dark-content') => (
        <>
          <Bar barStyle={barStyle} />
          {withBars && <Bars style='light' />}
        </>
      )
      await show(screen(false, 'light-content'))
      expect(told()).toEqual([false])
      expect(colours()).toEqual([OPAQUE_BLACK])

      await show(screen(true, 'light-content'))
      await show(screen(false, 'light-content'))
      await show(screen(false, 'dark-content'))
      const later = told().slice(1)
      expect(later).toContain(true)
      expect(later).not.toContain(false)
      expect(new Set(colours().slice(1))).toEqual(new Set([0]))
    }))

  // Since 0.87 React Native has neither.
  it.each<[NonNullable<Start['without']>]>([
    [['setTranslucent']],
    [['setBackgroundColor']],
    [['setTranslucent', 'setBackgroundColor']],
  ])('leaves both bars working in a React Native without %j', (without) =>
    start({isEdgeToEdge: true, without}, async ({show, SystemBars: Bars}) => {
      await show(<Bars style='light' hidden />)
      expect(topBar).toEqual({style: 'light-content', hidden: true})
      expect(await sent()).toEqual(['light'])

      await show(<Bars style='dark' hidden={false} />)
      expect(topBar).toEqual({style: 'dark-content', hidden: false})
      expect(await sent()).toEqual(['dark'])
    })
  )

  it('is not touched by an import', () =>
    start({isEdgeToEdge: true}, async ({told, colours, asked, askedColour}) => {
      expect(asked).not.toHaveBeenCalled()
      expect(askedColour).not.toHaveBeenCalled()
      expect(told()).toEqual([])
      expect(colours()).toEqual([])
    }))

  it.each<[string, Start]>([
    ['with edge to edge off', {isEdgeToEdge: false}],
    ['where the constant is missing', {isEdgeToEdge: undefined}],
    ['on iOS', {os: 'ios', isEdgeToEdge: true}],
  ])('is left to React Native %s', (_, how) =>
    start(how, async ({show, asked, askedColour, SystemBars: Bars}) => {
      await show(<Bars style='light' />)
      await show(<></>)

      expect(asked).not.toHaveBeenCalled()
      expect(askedColour).not.toHaveBeenCalled()
    })
  )
})

/**
 * React Native drops what StatusBar asks for while no activity is there, and believes that it was
 * done. `render` would mount a RottProvider as well, which RottProvider.newActivity.test.tsx covers.
 */
describe('the top bar in an activity that comes after SystemBars mounted', () => {
  const {currentState} = AppState
  let listeners: Set<(state: AppStateStatus) => void>
  let pushStackEntry: jest.SpyInstance

  /** What the app's state becomes, with every turn that follows from it. */
  const become = async (state: AppStateStatus) => {
    AppState.currentState = state
    act(() => [...listeners].forEach((listener) => listener(state)))
    for (let turns = 0; turns < 4; turns++) await turn()
  }

  /** The app comes to the front in a new window, which knows nothing of what was asked before. */
  const openNewActivity = async () => {
    delete topBar.style
    delete topBar.hidden
    pushStackEntry.mockClear()
    await become('active')
  }

  beforeEach(async () => {
    Platform.OS = 'android'
    for (let turns = 0; turns < 2; turns++) await turn()
    listeners = new Set()
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
      listeners.add(listener)

      return {remove: () => listeners.delete(listener)} as any
    })
    pushStackEntry = jest.spyOn(StatusBar, 'pushStackEntry')
    AppState.currentState = 'background'
  })

  afterEach(() => {
    AppState.currentState = currentState
    jest.restoreAllMocks()
  })

  it.each<[string, SystemBarsProps, object]>([
    ['hidden', {style: 'dark', hidden: true}, {style: 'dark-content', hidden: true}],
    ['visible', {style: 'light', hidden: false}, {style: 'light-content', hidden: false}],
  ])('is %s, as it was asked for', async (_, props, asked) => {
    await renderAsync(<SystemBars {...props} />)
    await become('background')
    expect(topBar).toEqual(asked)

    await openNewActivity()
    expect(topBar).toEqual(asked)
  })

  it('is told once for several SystemBars, also when one of them is gone by then', async () => {
    const screen = (withFirst: boolean) => (
      <>
        {withFirst && <SystemBars key='first' style='light' />}
        <SystemBars key='second' style='dark' hidden />
        <SystemBars key='third' />
      </>
    )
    const {rerenderAsync} = await renderAsync(screen(true))
    await rerenderAsync(screen(false))
    expect(listeners.size).toBe(1)

    await openNewActivity()
    expect(pushStackEntry).toHaveBeenCalledTimes(1)
    expect(topBar).toEqual({style: 'dark-content', hidden: true})
    expect(listeners.size).toBe(0)
  })

  it('is not told again by a return to the front without a mount', async () => {
    const {rerenderAsync} = await renderAsync(<SystemBars style='dark' hidden />)
    await openNewActivity()
    await become('background')
    await rerenderAsync(<SystemBars style='light' hidden />)
    await turn()

    await openNewActivity()
    expect(topBar).toEqual({})
  })

  it('is not told again after a mount in front', async () => {
    AppState.currentState = 'active'
    await renderAsync(<SystemBars style='dark' hidden />)
    await turn()
    expect(listeners.size).toBe(0)

    await become('background')
    await openNewActivity()
    expect(topBar).toEqual({})
  })

  it('is left alone when nobody is there any more', async () => {
    const {unmountAsync} = await renderAsync(<SystemBars style='dark' hidden />)
    await unmountAsync()
    await turn()
    expect(listeners.size).toBe(0)

    await openNewActivity()
    expect(topBar).toEqual({})
  })

  it('is left to React Native on iOS', async () => {
    Platform.OS = 'ios'
    await renderAsync(<SystemBars style='dark' hidden />)

    expect(listeners.size).toBe(0)
  })
})
