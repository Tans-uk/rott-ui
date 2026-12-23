import React, {useEffect, useLayoutEffect, useState, type ReactNode} from 'react'

import {Dimensions, I18nManager, Modal, StyleSheet, Text, View} from 'react-native'

import {act, fireEvent, render, within} from '../../../__tests__/utils/testUtils'
import {
  barOffPostures,
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../../../layout/__fixtures__/postures'
import {getScreenLayout, setInsets, setNativeState} from '../../../layout/screenStore'
import {RottProvider, themeConfig} from '../../../providers'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {ActionMenuComponent} from '../../ActionMenu'
import {AlertDialogComponent} from '../../AlertDialog'
import {BottomMenu, type BottomMenuItemModel} from '../../BottomMenu'
import {Content} from '../../Content'
import {Header} from '../../Header'
import {ModalComponent} from '../../Modal'
import {TwoPane} from '../../TwoPane'
import {Container} from '../components'
import {SideBarContext, useSideBarHost, type SideBarContextValue} from '../contexts'

import {useSafeAreaInsets} from 'react-native-safe-area-context'

// Header, Container and this file must share the live themeConfig, not the setup's static copies.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

type TestNode = {
  type: unknown
  props: Record<string, any>
  findAll: (matches: (node: TestNode) => boolean) => TestNode[]
}
// Installed without types; only the parts used here.
const {create} = require('react-test-renderer') as {
  create: (element: ReactNode) => {root: TestNode; toJSON: () => unknown; unmount: () => void}
}

const {white: whiteStyle} = StyleSheet.create({white: {backgroundColor: 'white'}})

const LEFT = 'header-left-pressable-test-id'
const RIGHT = 'header-right-pressable-test-id'
const MORE = 'side-bar-more-test-id'

const menu = (count: number, prefix = 'menu'): BottomMenuItemModel[] =>
  Array.from({length: count}, (_, index) => ({
    testID: `${prefix}-${index}`,
    title: `Item ${index}`,
    icon: {name: 'user'},
    onPress: jest.fn(),
  }))

type Rendered = Awaited<ReturnType<typeof render>>

const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, any>
const bar = ({getByTestId}: Rendered) => getByTestId('side-bar')
const buttonIds = (element: Parameters<typeof within>[0]) =>
  within(element)
    .getAllByRole('button')
    .map((button) => button.props.testID)
const containerStyle = ({getByTestId}: Rendered, testID = 'container') =>
  flat(getByTestId(testID).props.contentContainerStyle)

const Screen = ({items = 3, children}: {items?: number; children?: ReactNode}) => (
  <Container testID='container'>
    <Header back title='Title' />
    {children}
    <BottomMenu menuItems={menu(items)} />
  </Container>
)

/** The new window and insets with the native values of the previous posture. */
const setStale = (from: PostureName, to: PostureName) => {
  setPosture(to)
  setNativeState(postures[from].native)
}

beforeEach(() => {
  // The provider feeds the store from this hook; the setup's stand-in would report no insets.
  jest.mocked(useSafeAreaInsets).mockImplementation(() => getScreenLayout().insets)
})

afterEach(async () => {
  await act(async () => resetPosture())
  I18nManager.isRTL = false
  jest.restoreAllMocks()
})

describe('side bar, closed', () => {
  beforeEach(() => setPosture('closed'))

  it('holds the header button and then the menu items; the title stays outside', async () => {
    const view = await render(<Screen />)

    expect(buttonIds(bar(view))).toEqual([LEFT, 'menu-0', 'menu-1', 'menu-2'])
    expect(view.getAllByRole('button')).toHaveLength(4)
    expect(within(bar(view)).queryByText('Title')).toBeNull()
    expect(view.getByText('Title')).toBeOnTheScreen()
    expect(view.queryByTestId('bottom-menu-container')).toBeNull()
  })

  it('is as wide as the strip, fills its height and keeps clear of the status area', async () => {
    const view = await render(<Screen />)

    expect(flat(bar(view).props.style)).toMatchObject({
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 84,
      end: -84,
      paddingTop: 180,
      paddingBottom: 34,
      backgroundColor: themeConfig.colors.secondary,
    })
    expect(containerStyle(view)).toMatchObject({borderEndWidth: 84, borderEndColor: 'transparent'})
  })

  it('gives every button a target of at least 44 by 44, whatever the reference device', async () => {
    const view = await render(<Screen />, {
      wrapper: ({children}: {children: ReactNode}) => (
        <RottProvider config={{referenceDevice: {width: 1000, height: 2000}}}>
          {children}
        </RottProvider>
      ),
    })

    within(bar(view))
      .getAllByRole('button')
      .forEach((button) => {
        const {width, height, minWidth, maxHeight} = flat(button.props.style)
        expect(width).toBeGreaterThanOrEqual(44)
        expect(height).toBeGreaterThanOrEqual(44)
        expect(minWidth ?? 0).toBeLessThanOrEqual(width)
        expect(maxHeight ?? height).toBeGreaterThanOrEqual(44)
      })
  })

  it('draws a menu item 68 by 56 with the icon above an 11-point title', async () => {
    const view = await render(<Screen />)

    expect(flat(view.getByTestId('menu-0').props.style)).toMatchObject({
      width: 68,
      height: 56,
      borderRadius: 16,
      flex: 0,
    })
    expect(flat(view.getByText('Item 0').props.style).fontSize).toBe(11)
  })

  it('calls the handlers once', async () => {
    const goBack = jest.fn()
    const items = menu(1)
    const view = await render(
      <Container>
        <Header back goBackFunction={goBack} />
        <BottomMenu menuItems={items} />
      </Container>
    )

    fireEvent.press(view.getByTestId(LEFT))
    fireEvent.press(view.getByTestId('menu-0'))

    expect(goBack).toHaveBeenCalledTimes(1)
    expect(items[0]!.onPress).toHaveBeenCalledTimes(1)
  })

  it('keeps role, label, hint and state', async () => {
    const view = await render(
      <Container>
        <Header
          back
          rightIcon={{
            name: 'search',
            onPress: () => {},
            accessibilityLabel: 'Search',
            accessibilityHint: 'Opens the search',
          }}
        />
        <BottomMenu
          menuItems={[
            {testID: 'home', title: 'Home', accessibilityState: {selected: true}},
            {testID: 'scan', accessibilityLabel: 'Scan', accessibilityState: {disabled: true}},
          ]}
        />
      </Container>
    )
    const inBar = within(bar(view))

    expect(buttonIds(bar(view))).toEqual([LEFT, RIGHT, 'home', 'scan'])
    expect(inBar.getByRole('button', {name: 'Back'})).toBeOnTheScreen()
    expect(inBar.getByRole('button', {name: 'Search'}).props.accessibilityHint).toBe(
      'Opens the search'
    )
    expect(inBar.getByRole('button', {name: 'Home', selected: true})).toBeOnTheScreen()
    expect(inBar.getByRole('button', {name: 'Scan', disabled: true})).toBeOnTheScreen()
  })

  it('leaves custom elements in the top row', async () => {
    const view = await render(
      <Container>
        <Header
          leftElement={<Text testID='custom'>Left</Text>}
          rightIcon={{name: 'search', accessibilityLabel: 'Search', onPress: () => {}}}
        />
      </Container>
    )

    expect(within(view.getByTestId('header-test-id')).getByTestId('custom')).toBeOnTheScreen()
    expect(buttonIds(bar(view))).toEqual([RIGHT])
  })

  it('does not draw a top row that would be empty', async () => {
    const view = await render(
      <Container>
        <Header back />
      </Container>
    )

    expect(view.queryByTestId('header-test-id')).toBeNull()
    expect(buttonIds(bar(view))).toEqual([LEFT])
  })

  it('keeps the children of a header whose row is empty', async () => {
    const view = await render(
      <Container>
        <Header back>
          <Text>Child</Text>
        </Header>
      </Container>
    )

    expect(view.getByText('Child')).toBeOnTheScreen()
    expect(flat(view.getByTestId('header-test-id').props.style).minHeight).toBeUndefined()
  })

  it('takes the header background, and readable icons, without a menu', async () => {
    const view = await render(
      <Container>
        <Header back backgroundColor='primary' />
      </Container>
    )

    expect(flat(bar(view).props.style).backgroundColor).toBe(themeConfig.colors.primary)
    expect(within(bar(view)).getByTestId('mock-icon').props.fill).toBe(themeConfig.colors.white)
  })

  it('draws header icons so they can be read on the menu background', async () => {
    const view = await render(
      <Container>
        <Header back backgroundColor='primary' />
        <BottomMenu menuItems={[]} />
      </Container>
    )

    expect(flat(bar(view).props.style).backgroundColor).toBe(themeConfig.colors.secondary)
    expect(within(bar(view)).getByTestId('mock-icon').props.fill).toBe(
      themeConfig.colors['grey-900']
    )
  })

  it('puts a raised item in line', async () => {
    const view = await render(
      <Container>
        <BottomMenu
          menuItems={[
            {
              testID: 'raised',
              image: {name: 'rott-happy', width: 56, height: 56},
              accessibilityLabel: 'Scan',
              containerStyle: {top: -24, width: 90, height: 90, backgroundColor: 'red'},
            },
          ]}
        />
      </Container>
    )
    const style = flat(view.getByTestId('raised').props.style)

    expect(style).toMatchObject({width: 68, height: 56, backgroundColor: 'red'})
    expect(style.top).toBeUndefined()
  })

  it('keeps the strip free and draws no bar when nothing goes there', async () => {
    const view = await render(
      <Container testID='container'>
        <Header title='Title' />
      </Container>
    )

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(containerStyle(view).borderEndWidth).toBe(84)
  })

  it('is complete in the first commit, before anything is painted', async () => {
    // Without act(), as in an app: what layout effects change is there when the commit is over,
    // and what an effect that waits for the paint would change is not.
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
        <Screen>
          <Content testID='content' hasBottomMenu />
          <Probe />
        </Screen>
      )
      await commit

      const ids = renderer.root
        .findAll((node) => node.type === 'View' && node.props.testID === 'side-bar')[0]
        ?.findAll((node) => node.type === 'View' && !!node.props.accessibilityRole)
        .map((node) => node.props.testID)
      expect(ids).toEqual([LEFT, 'menu-0', 'menu-1', 'menu-2'])
      expect(JSON.stringify(renderer.toJSON())).not.toContain('"paddingBottom":88')
    } finally {
      environment.IS_REACT_ACT_ENVIRONMENT = before
      await act(async () => renderer?.unmount())
    }
  })
})

describe('side bar in each posture', () => {
  it.each([
    ['closed', {end: -84, width: 84, paddingTop: 180, paddingBottom: 34}],
    ['closedLandscapeLeft', {start: -84, width: 84, paddingTop: 88, paddingBottom: 34}],
    ['closedLandscapeRight', {end: -84, width: 84, paddingTop: 6, paddingBottom: 82}],
    ['openLeft', {end: -84, width: 84, paddingTop: 130, paddingBottom: 34}],
    ['openRight', {end: -84, width: 84, paddingTop: 130, paddingBottom: 34}],
    ['halfOpen', {end: -84, width: 84, paddingTop: 130, paddingBottom: 34}],
    ['splitLeft', {start: -84, width: 84, paddingTop: 6, paddingBottom: 34}],
    ['splitRight', {end: -84, width: 84, paddingTop: 130, paddingBottom: 34}],
  ] as const)('%s', async (name, style) => {
    setPosture(name)
    const view = await render(<Screen />)

    expect(flat(bar(view).props.style)).toMatchObject(style)
  })

  it.each(['closedLandscapeLeft', 'openRight'] as const)(
    'stays on the same physical side in a right-to-left language: %s',
    async (name) => {
      I18nManager.isRTL = true
      setPosture(name)
      const view = await render(<Screen />)
      const style = flat(bar(view).props.style)

      // In a right-to-left layout `start` is the right side and `end` the left one.
      const [near, far] = name === 'openRight' ? ['start', 'end'] : ['end', 'start']
      expect(style[near]).toBe(-84)
      expect(style[far]).toBeUndefined()
    }
  )

  it('takes the last seen strip width where the system reserves none', async () => {
    setPosture('closed')
    setInsets({top: 0, right: 90, bottom: 34, left: 0})
    setPosture('splitLeft')
    const view = await render(<Screen />)

    expect(flat(bar(view).props.style).width).toBe(90)
    expect(containerStyle(view).borderStartWidth).toBe(90)
  })

  it('makes no room in the left Split View app when nothing goes there', async () => {
    setPosture('splitLeft')
    const view = await render(<Container testID='container' />)

    expect(containerStyle(view).borderStartWidth).toBeUndefined()
  })

  it('moves bars both ways and keeps the state and the elements of the content', async () => {
    const mounted = jest.fn()
    const Counter = () => {
      const [count, setCount] = useState(0)
      useEffect(() => mounted(), [])

      return <Text onPress={() => setCount(count + 1)}>{`count ${count}`}</Text>
    }
    setPosture('closed')
    const view = await render(
      <Screen>
        <Counter />
      </Screen>
    )
    fireEvent.press(view.getByText('count 0'))

    await act(async () => setPosture('upright'))
    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(view.getByTestId('bottom-menu-container')).toBeOnTheScreen()
    expect(within(view.getByTestId('header-test-id')).getByTestId(LEFT)).toBeOnTheScreen()

    await act(async () => setPosture('openLeft'))
    expect(buttonIds(bar(view))).toEqual([LEFT, 'menu-0', 'menu-1', 'menu-2'])
    expect(view.getByText('count 1')).toBeOnTheScreen()
    expect(mounted).toHaveBeenCalledTimes(1)
  })
})

describe('while the native values are still those of the previous posture', () => {
  it.each([
    ['openLeft', 'upright'],
    ['closed', 'upright'],
    ['closedLandscapeLeft', 'upright'],
    ['splitLeft', 'upright'],
  ] as const)('draws no bar and keeps no strip: %s to %s', async (from, to) => {
    setStale(from, to)
    const view = await render(<Screen />)

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(view.getByTestId('bottom-menu-container')).toBeOnTheScreen()
    const style = containerStyle(view)
    expect(style.borderStartWidth ?? style.borderEndWidth).toBeUndefined()
  })

  it('draws the bar on the side of the strip when it changed sides', async () => {
    setStale('closedLandscapeLeft', 'closedLandscapeRight')
    const view = await render(<Screen />)

    expect(flat(bar(view).props.style).end).toBe(-84)
    expect(containerStyle(view).borderStartWidth).toBeUndefined()
  })

  it('keeps a new strip free at once and moves the bars when the system says so', async () => {
    setStale('upright', 'openLeft')
    const view = await render(<Screen />)
    expect(containerStyle(view).borderEndWidth).toBe(84)
    expect(view.queryByTestId('side-bar')).toBeNull()

    await act(async () => setPosture('openLeft'))
    expect(bar(view)).toBeOnTheScreen()
  })
})

describe('the ground of the bar', () => {
  beforeEach(() => setPosture('closed'))

  const chevron = (view: Rendered) => within(bar(view)).getByTestId('mock-icon').props.fill
  const ground = (view: Rendered) => flat(bar(view).props.style).backgroundColor

  it.each(['transparent', 'primary-outline', undefined])(
    "is the Container's when the Header has none of its own (%s)",
    async (backgroundColor) => {
      const view = await render(
        <Container backgroundColor='white'>
          <Header back backgroundColor={backgroundColor} />
        </Container>
      )

      expect(ground(view)).toBe(themeConfig.colors.white)
      expect(chevron(view)).toBe(themeConfig.colors['grey-900'])
    }
  )

  it('is the default Container colour, with light icons, when nothing sets one', async () => {
    const view = await render(
      <Container>
        <Header back />
      </Container>
    )

    expect(ground(view)).toBe(themeConfig.colors['grey-800'])
    expect(chevron(view)).toBe(themeConfig.colors.white)
  })

  it('is what the style of the Container paints', async () => {
    const view = await render(
      <Container backgroundColor='grey-900' style={whiteStyle}>
        <Header back />
      </Container>
    )

    expect(chevron(view)).toBe(themeConfig.colors['grey-900'])
  })

  it("keeps an app's own icon colour", async () => {
    const view = await render(
      <Container backgroundColor='white'>
        <Header back leftIcon={{name: 'user', variant: 'danger'}} />
      </Container>
    )

    expect(chevron(view)).toBe(themeConfig.colors.danger)
  })

  it('leaves the icon of a button that brings its own background', async () => {
    const view = await render(
      <Container backgroundColor='white'>
        <Header leftIcon={{name: 'user', rounded: true, backgroundColor: 'neutral-alpha-700'}} />
      </Container>
    )

    // The icon cannot be pressed, so it is hidden from screen readers.
    const icon = within(bar(view)).getByTestId('mock-icon', {includeHiddenElements: true})
    expect(icon.props.fill).toBe(themeConfig.colors.white)
  })

  it('leaves the title for its own ground', async () => {
    const view = await render(
      <Container backgroundColor='white'>
        <Header back title='Title' backgroundColor='transparent' />
      </Container>
    )

    expect(flat(view.getByText('Title').props.style).color).toBe(themeConfig.colors.white)
  })

  it('takes the first Header that has one, for the buttons of every Header', async () => {
    const view = await render(
      <Container backgroundColor='grey-900'>
        <Header back />
        <Header
          rightIcon={{name: 'search', accessibilityLabel: 'Search', onPress: () => {}}}
          backgroundColor='white'
        />
      </Container>
    )

    expect(ground(view)).toBe(themeConfig.colors.white)
    expect(
      within(bar(view))
        .getAllByTestId('mock-icon')
        .map(({props}) => props.fill)
    ).toEqual([themeConfig.colors['grey-900'], themeConfig.colors['grey-900']])
  })
})

describe('the closeOnClick scrim', () => {
  // In a right-to-left layout React Native moves left and right onto start and end, over them.
  it.each([
    [false, 'end'],
    [true, 'start'],
  ] as const)('covers the strip too, right-to-left %s', async (isRTL, side) => {
    I18nManager.isRTL = isRTL
    setPosture('closed')
    const view = await render(<Container closeOnClick />)
    const style = flat(view.getByTestId('pressable-test-id').props.style)

    expect(style).toMatchObject({
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      [side]: -84,
    })
    expect(style).not.toHaveProperty('left')
    expect(style).not.toHaveProperty('right')
  })
})

describe('a mounted screen going through late native values', () => {
  const steps = async (from: PostureName, to: PostureName) => {
    const mounted = jest.fn()
    const Body = () => {
      useEffect(() => mounted(), [])

      return null
    }
    setPosture(from)
    const view = await render(
      <Screen>
        <Body />
      </Screen>
    )
    const drawn = () => {
      const side = view.queryByTestId('side-bar')
      const {borderStartWidth, borderEndWidth} = containerStyle(view)
      const {start, end, paddingTop, paddingBottom} = flat(side?.props.style) ?? {}

      return {
        bar: side && {side: start === undefined ? 'right' : 'left', offset: start ?? end},
        space: side && [paddingTop, paddingBottom],
        horizontal: view.queryByTestId('bottom-menu-container') !== null,
        strip: [borderStartWidth ?? 0, borderEndWidth ?? 0],
      }
    }
    const rest = drawn()
    await act(async () => setStale(from, to))
    const late = drawn()
    await act(async () => setPosture(to))
    const settled = drawn()
    expect(mounted).toHaveBeenCalledTimes(1)

    return {rest, late, settled}
  }
  const none = {bar: null, space: null, horizontal: true, strip: [0, 0]}
  const right = (top: number, bottom = 34) => ({
    bar: {side: 'right', offset: -84},
    space: [top, bottom],
    horizontal: false,
    strip: [0, 84],
  })

  it('closed to open sideways: the bar stays, the first button moves when the reserve arrives', async () => {
    expect(await steps('closed', 'openLeft')).toEqual({
      rest: right(180),
      late: right(180),
      settled: right(130),
    })
  })

  it('open sideways to upright: horizontal at once', async () => {
    expect(await steps('openLeft', 'upright')).toEqual({
      rest: right(130),
      late: none,
      settled: none,
    })
  })

  it('upright to sideways: the strip is free at once, the bars move when the edge arrives', async () => {
    expect(await steps('upright', 'openLeft')).toEqual({
      rest: none,
      late: {...none, strip: [0, 84]},
      settled: right(130),
    })
  })

  it('open sideways to the left Split View app: no bar on either side until the edge arrives', async () => {
    expect(await steps('openLeft', 'splitLeft')).toEqual({
      rest: right(130),
      late: none,
      settled: {
        bar: {side: 'left', offset: -84},
        space: [6, 34],
        horizontal: false,
        strip: [84, 0],
      },
    })
  })
})

describe('More', () => {
  beforeEach(() => setPosture('closed'))

  it('is last and opens an ActionMenu with the items that did not fit', async () => {
    const items = menu(9)
    items[8]!.accessibilityState = {selected: true}
    const view = await render(
      <Container>
        <Header back />
        <BottomMenu menuItems={items} />
      </Container>
    )
    // 678 - 180 - 34 = 464 high; the button and its gap take 48, and seven 56-high items with
    // gaps of 2 fit in the 416 left: six items and More.
    expect(buttonIds(bar(view))).toEqual([
      LEFT,
      ...[0, 1, 2, 3, 4, 5].map((index) => `menu-${index}`),
      MORE,
    ])
    const more = view.getByRole('button', {name: 'More'})
    expect(more.props.accessibilityState.selected).toBe(true)

    await act(async () => {
      fireEvent.press(more)
    })
    const actions = within(view.getByTestId('action-menu-test-id')).getAllByRole('button')
    expect(actions.map(({props}) => props.accessibilityLabel)).toEqual([
      'Item 6',
      'Item 7',
      'Item 8',
    ])

    await act(async () => {
      fireEvent.press(actions[1]!)
    })
    expect(items[7]!.onPress).toHaveBeenCalledTimes(1)
    expect(view.queryByTestId('action-menu-test-id')).toBeNull()
  })

  it('is named in the language of the app', async () => {
    const view = await render(
      <RottProvider config={{options: {language: {name: 'tr-TR'}}}}>
        <Screen items={9} />
      </RottProvider>,
      {wrapper: undefined}
    )

    expect(view.getByRole('button', {name: 'Diğer'})).toBeOnTheScreen()
  })

  it('is not there when everything fits exactly', async () => {
    const view = await render(<Screen items={7} />)

    expect(view.queryByTestId(MORE)).toBeNull()
    expect(within(bar(view)).getAllByRole('button')).toHaveLength(8)
  })

  it('follows the height the bar really has', async () => {
    const view = await render(<Screen items={7} />)
    const layout = (height: number) =>
      act(async () => {
        fireEvent(bar(view), 'layout', {nativeEvent: {layout: {x: 0, y: 0, width: 84, height}}})
      })

    await layout(600)
    expect(buttonIds(bar(view))).toEqual([LEFT, 'menu-0', 'menu-1', 'menu-2', 'menu-3', MORE])

    // A height measured in one posture says nothing about the next one.
    await act(async () => setPosture('openLeft'))
    expect(view.queryByTestId(MORE)).toBeNull()
  })

  // Two buttons and their gaps take 44 + 4 + 44 + 4 = 96; a column of n items 58n - 2.
  // Strip on the left: 466 - (82 + 6) - 34 - 96 = 248, room for 4. On the right:
  // 466 - 6 - 82 - 96 = 282, also 4 (5 need 288). Five items do not fit: three and More.
  it.each(['closedLandscapeLeft', 'closedLandscapeRight'] as const)(
    '%s, 466 high: five items and two header buttons give three items and More',
    async (name) => {
      setPosture(name)
      const view = await render(
        <Container>
          <Header
            back
            rightIcon={{name: 'search', accessibilityLabel: 'Search', onPress: () => {}}}
          />
          <BottomMenu menuItems={menu(5)} />
        </Container>
      )

      expect(buttonIds(bar(view))).toEqual([LEFT, RIGHT, 'menu-0', 'menu-1', 'menu-2', MORE])
    }
  )

  it.each(['closedLandscapeLeft', 'closedLandscapeRight'] as const)(
    '%s, 466 high: five items fit beside one header button',
    async (name) => {
      setPosture(name)
      const view = await render(<Screen items={5} />)

      expect(buttonIds(bar(view))).toHaveLength(6)
      expect(view.queryByTestId(MORE)).toBeNull()
    }
  )

  it('keeps every header button when there is hardly any room', async () => {
    setPosture('closedLandscapeLeft')
    const view = await render(
      <Container>
        <Header
          back
          rightIcon={{name: 'search', accessibilityLabel: 'Search', onPress: () => {}}}
        />
        <BottomMenu menuItems={menu(9)} />
      </Container>
    )
    const ids = buttonIds(bar(view))

    expect(ids.slice(0, 2)).toEqual([LEFT, RIGHT])
    expect(ids.at(-1)).toBe(MORE)
  })

  it('presses an item with the event of its row', async () => {
    const items = menu(9)
    const view = await render(
      <Container>
        <BottomMenu menuItems={items} />
      </Container>
    )
    await act(async () => {
      fireEvent.press(view.getByTestId(MORE))
    })
    const event = {nativeEvent: {pageX: 12, pageY: 34}}
    await act(async () => {
      fireEvent.press(view.getByTestId('action-menu-data-menu-8-test-id'), event)
    })

    expect(items[8]!.onPress).toHaveBeenCalledTimes(1)
    expect(jest.mocked(items[8]!.onPress!).mock.calls[0]![0]).toBe(event)
  })

  describe('with room for three of five items', () => {
    /** Five items, those at `unnamed` with neither a title nor a label; what is in the bar and in More. */
    const drawn = async (unnamed: Record<number, Partial<BottomMenuItemModel>>) => {
      const items = menu(5).map((item, index) => ({...item, ...unnamed[index]}))
      const view = await render(
        <Container>
          <BottomMenu menuItems={items} />
        </Container>
      )
      // 180 above and 34 below leave 236: three items and More take 230.
      await act(async () => {
        fireEvent(bar(view), 'layout', {
          nativeEvent: {layout: {x: 0, y: 0, width: 84, height: 450}},
        })
      })
      const inBar = buttonIds(bar(view))
      await act(async () => {
        fireEvent.press(view.getByTestId(MORE))
      })

      return {inBar, inMore: buttonIds(view.getByTestId('action-menu-test-id'))}
    }
    const row = (index: number) => `action-menu-data-menu-${index}-test-id`
    const none = {title: undefined}

    let warn: jest.SpyInstance

    beforeEach(() => {
      resetWarnUnnamed()
      warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    })

    afterEach(() => warn.mockRestore())

    const expectUnnamedItem = () =>
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('[rott-ui] BottomMenu: an item has neither title')
      )

    it.each([
      ['no title', none],
      ['a blank title', {title: '  '}],
    ])('keeps an item with %s in the bar', async (_, item) => {
      expect(await drawn({4: item})).toEqual({
        inBar: ['menu-0', 'menu-1', 'menu-4', MORE],
        inMore: [row(2), row(3)],
      })
      expectUnnamedItem()
    })

    it('moves an item that has only a label', async () => {
      expect(await drawn({4: {title: undefined, accessibilityLabel: 'Scan'}})).toEqual({
        inBar: ['menu-0', 'menu-1', 'menu-2', MORE],
        inMore: [row(3), row(4)],
      })
    })

    it('moves an unnamed item only when there are too few named ones', async () => {
      expect(await drawn({0: none, 2: none, 3: none, 4: none})).toEqual({
        inBar: ['menu-0', 'menu-2', 'menu-3', MORE],
        inMore: [row(1), row(4)],
      })
      expectUnnamedItem()
    })

    it.each([
      ['named', {}],
      ['unnamed', {0: none, 1: none, 2: none, 3: none, 4: none}],
    ])('moves the last items when all are %s', async (kind, unnamed) => {
      expect(await drawn(unnamed)).toEqual({
        inBar: ['menu-0', 'menu-1', 'menu-2', MORE],
        inMore: [row(3), row(4)],
      })
      if (kind === 'unnamed') expectUnnamedItem()
    })
  })
})

describe('registration', () => {
  beforeEach(() => setPosture('closed'))

  it('keeps two mounted Containers apart', async () => {
    const view = await render(
      <View>
        <View testID='first'>
          <Container>
            <Header back />
            <BottomMenu menuItems={menu(1, 'a')} />
          </Container>
        </View>
        <View testID='second'>
          <Container>
            <BottomMenu menuItems={menu(2, 'b')} />
          </Container>
        </View>
      </View>
    )
    const barIn = (testID: string) =>
      buttonIds(within(view.getByTestId(testID)).getByTestId('side-bar'))

    expect(barIn('first')).toEqual([LEFT, 'a-0'])
    expect(barIn('second')).toEqual(['b-0', 'b-1'])
  })

  it('drops the items of a BottomMenu or Header that unmounts', async () => {
    const App = ({header = true, items = true}) => (
      <Container>
        {header && <Header back />}
        <Content testID='content' hasBottomMenu />
        {items && <BottomMenu menuItems={menu(2)} />}
      </Container>
    )
    const view = await render(<App />)
    const paddingBottom = () => flat(view.getByTestId('content').props.style).paddingBottom
    expect(paddingBottom()).toBe(0)

    await view.rerenderAsync(<App items={false} />)
    expect(buttonIds(bar(view))).toEqual([LEFT])
    expect(paddingBottom()).toBe(88)

    await view.rerenderAsync(<App header={false} items={false} />)
    expect(view.queryByTestId('side-bar')).toBeNull()
  })

  it('shows new items and handlers, and keeps the order of two headers', async () => {
    const first = jest.fn()
    const second = jest.fn()
    let setHandler: (handler: () => void) => void = () => {}
    const Changing = () => {
      const [handler, set] = useState<() => void>(() => first)
      setHandler = (next) => set(() => next)

      return <Header leftIcon={{name: 'user', accessibilityLabel: 'One', onPress: handler}} />
    }
    const view = await render(
      <Container>
        <Changing />
        <Header leftIcon={{name: 'user', accessibilityLabel: 'Two', onPress: () => {}}} />
      </Container>
    )
    await act(async () => setHandler(second))
    fireEvent.press(view.getByRole('button', {name: 'One'}))

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    expect(
      within(bar(view))
        .getAllByRole('button')
        .map((button) => button.props.accessibilityLabel)
    ).toEqual(['One', 'Two'])
  })

  it('does not take the bar or the strip twice in a nested Container', async () => {
    const view = await render(
      <Container testID='container'>
        <Container testID='inner'>
          <Header back title='Inner' />
        </Container>
      </Container>
    )

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(containerStyle(view).borderEndWidth).toBe(84)
    expect(containerStyle(view, 'inner').borderEndWidth).toBeUndefined()
    expect(within(view.getByTestId('header-test-id')).getByTestId(LEFT)).toBeOnTheScreen()
  })

  it('hosts the bars of the outermost Container only', async () => {
    const view = await render(
      <Container>
        <Header back title='Outer' />
        <View testID='inner'>
          <Container>
            <Header back title='Inner' />
            <BottomMenu menuItems={menu(1, 'inner')} />
          </Container>
        </View>
        <BottomMenu menuItems={menu(1, 'outer')} />
      </Container>
    )

    expect(view.getAllByTestId('side-bar')).toHaveLength(1)
    expect(buttonIds(bar(view))).toEqual([LEFT, 'outer-0'])
    expect(buttonIds(view.getByTestId('inner'))).toEqual([LEFT, 'inner-0'])
  })

  it('leaves bars inside a Content where they are', async () => {
    const view = await render(
      <Container>
        <Header back title='Page' />
        <Content testID='content' scrollEnabled>
          <Header back title='Example' />
          <BottomMenu menuItems={menu(1, 'example')} />
        </Content>
        <BottomMenu menuItems={menu(1, 'page')} />
      </Container>
    )

    expect(buttonIds(bar(view))).toEqual([LEFT, 'page-0'])
    expect(buttonIds(view.getByTestId('content'))).toEqual([LEFT, 'example-0'])
    expect(view.getAllByTestId('bottom-menu-container')).toHaveLength(1)
  })

  it('draws no bar for a page whose only bars are inside its Content', async () => {
    const view = await render(
      <Container testID='container'>
        <Content>
          <Header back />
          <BottomMenu menuItems={menu(1)} />
        </Content>
      </Container>
    )

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(containerStyle(view).borderEndWidth).toBe(84)
  })

  it('takes nothing in a Container inside a Content', async () => {
    const view = await render(
      <Content>
        <Container testID='container'>
          <Header back />
        </Container>
      </Content>
    )

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(containerStyle(view).borderEndWidth).toBeUndefined()
  })

  it('tells a Content inside a Content that the menu is in the bar', async () => {
    const view = await render(
      <Container>
        <Content>
          <Content testID='content' hasBottomMenu />
        </Content>
        <BottomMenu menuItems={menu(1)} />
      </Container>
    )

    expect(flat(view.getByTestId('content').props.style).paddingBottom).toBe(0)
  })

  it('lets another component add a button through useSideBarHost', async () => {
    const Adder = () => {
      const host = useSideBarHost()
      useLayoutEffect(
        () => host?.register('headerLeft', [{key: 'x', element: <Text>{host.edge}</Text>}], 'red'),
        [host]
      )

      return null
    }
    const view = await render(
      <Container>
        <Adder />
      </Container>
    )

    expect(within(bar(view)).getByText('right')).toBeOnTheScreen()
    expect(flat(bar(view).props.style).backgroundColor).toBe('red')
  })
})

describe('bars that stay horizontal', () => {
  beforeEach(() => setPosture('closed'))

  it('a Header and a BottomMenu outside a Container', async () => {
    const view = await render(
      <View>
        <Header back />
        <BottomMenu menuItems={menu(1)} />
      </View>
    )

    expect(within(view.getByTestId('header-test-id')).getByTestId(LEFT)).toBeOnTheScreen()
    expect(view.getByTestId('bottom-menu-container')).toBeOnTheScreen()
  })

  it("with layout.sideBar 'off'; the strip is still kept free", async () => {
    const App = ({sideBar}: {sideBar: 'auto' | 'off'}) => (
      <RottProvider config={{layout: {sideBar}}}>
        <Screen>
          <Content testID='content' hasBottomMenu />
        </Screen>
      </RottProvider>
    )
    const view = await render(<App sideBar='off' />, {wrapper: undefined})

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(view.getByTestId('bottom-menu-container')).toBeOnTheScreen()
    expect(containerStyle(view).borderEndWidth).toBe(84)
    expect(flat(view.getByTestId('content').props.style).paddingBottom).toBe(88)

    await view.rerenderAsync(<App sideBar='auto' />)
    expect(bar(view)).toBeOnTheScreen()
  })

  const contextIn = async (wrap: (children: ReactNode) => ReactNode) => {
    const seen: SideBarContextValue[] = []
    const Probe = () => {
      seen.push(React.useContext(SideBarContext))

      return null
    }
    const view = await render(
      <Container>
        <BottomMenu menuItems={menu(1)} />
        {wrap(<Probe />)}
      </Container>
    )

    return {view, value: seen.at(-1)}
  }

  it.each([
    ['a sheet', false],
    ['a fullScreen modal', true],
  ] as const)('the header and the content of %s', async (_, fullScreen) => {
    const {view, value} = await contextIn((children) => (
      <ModalComponent visible fullScreen={fullScreen} header={{title: 'Sheet', back: true}}>
        {children}
      </ModalComponent>
    ))

    expect(value).toEqual({host: null, menuInBar: false, scope: 'enclosed'})
    expect(within(view.getByTestId('modal-header-test-id')).getByTestId(LEFT)).toBeOnTheScreen()
    expect(buttonIds(bar(view))).toEqual(['menu-0'])
  })

  it("a Header in an app's own modal, in a Container of the modal", async () => {
    const view = await render(
      <Container>
        <Header back />
        <Modal visible>
          <View testID='own-modal'>
            <Container>
              <Header back />
            </Container>
          </View>
        </Modal>
      </Container>
    )

    expect(buttonIds(bar(view))).toEqual([LEFT])
    expect(buttonIds(view.getByTestId('own-modal'))).toEqual([LEFT])
  })

  it('a Container in a fullScreen modal, which keeps the strip free itself', async () => {
    const view = await render(
      <ModalComponent visible fullScreen>
        <Container testID='container'>
          <Header back />
        </Container>
      </ModalComponent>
    )

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(containerStyle(view).borderEndWidth).toBeUndefined()
    expect(flat(view.getByTestId('modal-full-screen-content-test-id').props.style).marginEnd).toBe(
      84
    )
  })

  it('what an AlertDialog shows, both ways it can render', async () => {
    const texts = {title: 'T', text: 'X', buttons: {}}
    const plain = await contextIn((children) => (
      <AlertDialogComponent {...texts} content={children} />
    ))
    const sheet = await contextIn((children) => (
      <AlertDialogComponent {...texts} presentation='sheet' content={children} />
    ))

    const none = {host: null, menuInBar: false, scope: 'enclosed'}
    expect(plain.value).toEqual(none)
    expect(sheet.value).toEqual(none)
  })

  it('what is inside an ActionMenu', async () => {
    const {value} = await contextIn((children) => (
      <ActionMenuComponent
        data={[{name: 'x', title: children as string, action: () => {}}]}
        itemHeight={56}
        maxItem={4}
        separatorTotalHeight={0}
      />
    ))

    expect(value).toEqual({host: null, menuInBar: false, scope: 'enclosed'})
  })
})

describe("a bar with sideBar 'off'", () => {
  const search = {name: 'search', accessibilityLabel: 'Search', onPress: () => {}} as const

  it("keeps the buttons of a Header in its row, also in React Native's own Modal", async () => {
    setPosture('closed')
    const view = await render(
      <Container>
        <Header sideBar='off' back rightIcon={search} title='Page' />
        <Modal visible>
          <View testID='own-modal'>
            <Header sideBar='off' back rightIcon={search} title='In the modal' />
          </View>
        </Modal>
      </Container>
    )

    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(buttonIds(view.getByTestId('own-modal'))).toEqual([LEFT, RIGHT])
    expect(view.getAllByTestId('header-test-id').map(buttonIds)).toEqual([
      [LEFT, RIGHT],
      [LEFT, RIGHT],
    ])
  })

  it('leaves the bar, and its background, to the others', async () => {
    setPosture('closed')
    const view = await render(
      <Container>
        <Header sideBar='off' back backgroundColor='primary' />
        <Header back backgroundColor='secondary' />
      </Container>
    )

    expect(buttonIds(bar(view))).toEqual([LEFT])
    expect(flat(bar(view).props.style).backgroundColor).toBe(themeConfig.colors.secondary)
  })

  it.each([
    ['closed', 'two-pane-side-bar-back'],
    ['plainPhone', 'two-pane-back'],
  ] as const)('gives a TwoPane neither its back button nor a free side: %s', async (name, back) => {
    setPosture(name)
    const [own, onBack] = [jest.fn(), jest.fn()]
    const view = await render(
      <Container>
        <Header sideBar='off' back goBackFunction={own} title='Own back' />
        <Header sideBar='off' title='Free side' />
        <TwoPane first={null} second={<Text>Detail</Text>} showSecond onBack={onBack} />
      </Container>
    )

    if (name === 'closed') expect(buttonIds(bar(view))).toEqual([back])
    expect(view.getAllByTestId(LEFT)).toHaveLength(1)
    fireEvent.press(view.getByTestId(LEFT))
    expect(own).toHaveBeenCalledTimes(1)
    expect(onBack).not.toHaveBeenCalled()

    fireEvent.press(view.getByTestId(back))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('draws the horizontal BottomMenu, which still covers the bottom of the content', async () => {
    setPosture('closed')
    const view = await render(
      <Container>
        <Header back />
        <Content testID='content' hasBottomMenu />
        <BottomMenu sideBar='off' menuItems={menu(2)} />
      </Container>
    )

    expect(buttonIds(bar(view))).toEqual([LEFT])
    expect(buttonIds(view.getByTestId('bottom-menu-container'))).toEqual(['menu-0', 'menu-1'])
    expect(flat(view.getByTestId('content').props.style).paddingBottom).toBe(88)
    // The bar has the colour of the Container, not of the menu.
    expect(flat(bar(view).props.style).backgroundColor).toBe(themeConfig.colors['grey-800'])
  })

  it('takes the buttons out of the bar and puts them back when it changes', async () => {
    setPosture('closed')
    const screen = (sideBar?: 'auto' | 'off') => (
      <Container>
        <Header sideBar={sideBar} back title='Title' />
        <BottomMenu sideBar={sideBar} menuItems={menu(1)} />
      </Container>
    )
    const view = await render(screen('auto'))
    expect(buttonIds(bar(view))).toEqual([LEFT, 'menu-0'])

    await view.rerenderAsync(screen('off'))
    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(view.getAllByRole('button').map(({props}) => props.testID)).toEqual([LEFT, 'menu-0'])

    await view.rerenderAsync(screen())
    expect(buttonIds(bar(view))).toEqual([LEFT, 'menu-0'])
    expect(view.queryByTestId('bottom-menu-container')).toBeNull()
  })

  it('changes nothing on another device, and reaches no native view', async () => {
    setPosture('plainPhone')
    const items = menu(2)
    const screen = (props: {sideBar?: 'off'}) => (
      <Container>
        <Header {...props} back rightIcon={search} title='Title' />
        <BottomMenu {...props} menuItems={items} />
      </Container>
    )
    // As text: functions are left out, everything else a native view gets is compared.
    const drawn = async (props: {sideBar?: 'off'}) =>
      JSON.stringify((await render(screen(props))).toJSON())

    const [without, off] = [await drawn({}), await drawn({sideBar: 'off'})]
    expect(without).toContain('bottom-menu-container')
    expect(off).toBe(without)
  })
})

describe("with the system's vertical bar turned off", () => {
  // The bars follow what the system reports, so the config that turned its bar off is not needed.
  it.each(['closed', 'openSideways'] as const)(
    '%s: the bars are horizontal and no strip is reserved',
    async (name) => {
      const {native, window, insets} = barOffPostures[name]
      Dimensions.set({window: {...Dimensions.get('window'), ...window}})
      setNativeState(native)
      setInsets(insets)

      const view = await render(<Screen />)

      expect(view.queryByTestId('side-bar')).toBeNull()
      expect(view.getByTestId('bottom-menu-container')).toBeOnTheScreen()
      expect(containerStyle(view).borderStartWidth).toBeUndefined()
      expect(containerStyle(view).borderEndWidth).toBeUndefined()
    }
  )
})
