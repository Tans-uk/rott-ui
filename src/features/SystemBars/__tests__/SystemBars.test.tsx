import React, {useState} from 'react'

import {Appearance, NativeModules, Platform, StatusBar} from 'react-native'

import {SystemBars, type SystemBarsProps, type SystemBarStyle} from '..'
import {act, render} from '../../../__tests__/utils/testUtils'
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

  /** Lets both turns end: the library's, and the one React Native then sends its stack in. */
  const settled = async () => {
    await turn()
    await turn()
  }
  const theme = (scheme: 'light' | 'dark' | null) =>
    jest.spyOn(Appearance, 'getColorScheme').mockReturnValue(scheme)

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
