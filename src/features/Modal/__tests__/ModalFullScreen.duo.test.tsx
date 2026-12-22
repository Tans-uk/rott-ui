import React, {useEffect, useState} from 'react'

import {I18nManager, StyleSheet, Text, TextInput} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {initialState} from '../../../contexts'
import {useSafeArea} from '../../../hooks/useSafeArea'
import {captureKeyboard, cardBox} from '../../../layout/__fixtures__/overlays'
import {
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../../../layout/__fixtures__/postures'
import {ordinaryPhones, resetPhone} from '../../../layout/__fixtures__/unchangedFullScreen'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Container} from '../../Container'
import {Header} from '../../Header'
import {ModalComponent, ModalContentContainer} from '../components'
import {Modal, type ModalProps} from '../index'

import {type EdgeInsets} from 'react-native-safe-area-context'

jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

// The real hooks, and a provider that reports the posture's insets as the package's does.
jest.unmock('../../../hooks/useSafeArea')
jest.mock('react-native-safe-area-context', () => {
  const {createContext, createElement, useContext} = require('react')
  const SafeAreaFrameContext = createContext(null)
  const SafeAreaInsetsContext = createContext(null)
  const SafeAreaProvider = ({children}: {children: unknown}) => {
    const {insets, window} = require('../../../layout/useScreenLayout').useScreenLayout()

    return createElement(
      SafeAreaFrameContext.Provider,
      {value: {x: 0, y: 0, ...window}},
      createElement(SafeAreaInsetsContext.Provider, {value: insets}, children)
    )
  }

  return {
    SafeAreaFrameContext,
    SafeAreaInsetsContext,
    SafeAreaProvider,
    useSafeAreaFrame: () => useContext(SafeAreaFrameContext),
    useSafeAreaInsets: () => useContext(SafeAreaInsetsContext),
  }
})

const HEADER = 'modal-full-screen-header-test-id'
const CONTENT = 'modal-full-screen-content-test-id'

type Rendered = Awaited<ReturnType<typeof render>>

const flat = (element: {props: {style?: unknown}}) =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Record<string, any>

const show = (extra: Partial<ModalProps> = {}) =>
  act(async () =>
    Modal.showModal({
      fullScreen: true,
      header: {title: 'Title'},
      children: <Text>content</Text>,
      ...extra,
    })
  )

/** The space on each physical side, from the logical styles; left to right unless told otherwise. */
const spaceOf = (style: Record<string, any>, kind: 'padding' | 'margin', rightToLeft = false) => {
  const [left, right] = rightToLeft ? ['End', 'Start'] : ['Start', 'End']

  return {top: style[`${kind}Top`], left: style[`${kind}${left}`], right: style[`${kind}${right}`]}
}

const headerSpace = (view: Rendered) => spaceOf(flat(view.getByTestId(HEADER)), 'padding')
const contentSpace = (view: Rendered) => spaceOf(flat(view.getByTestId(CONTENT)), 'margin')

/** The view with the modal's background, and its scroll view, which pads the bottom. */
const card = (view: Rendered) => {
  const [background] = view
    .UNSAFE_getByType(ModalContentContainer)
    .findAll((node: any) => typeof node.type === 'string')
  const [scroll] = background!.findAll((node: any) => node.props.contentContainerStyle)

  return {
    background: flat(background!),
    paddingBottom: scroll!.props.contentContainerStyle.paddingBottom,
  }
}

const sides = ({top, left, right}: EdgeInsets) => ({top, left, right})

const names = Object.keys(postures) as PostureName[]

afterEach(async () => {
  await act(async () => resetPosture())
  I18nManager.isRTL = false
  jest.restoreAllMocks()
})

describe('a fullScreen modal on a Duo', () => {
  it.each(names)('%s: header and content keep clear of the insets', async (name) => {
    const {insets, window} = postures[name]
    setPosture(name)
    const view = await render(<></>)
    await show()

    expect(headerSpace(view)).toEqual(sides(insets))
    // The header is above the content and has the top inset.
    expect(contentSpace(view)).toEqual({...sides(insets), top: 0})

    const {background, paddingBottom} = card(view)
    expect(background).toMatchObject({
      height: window.height,
      backgroundColor: themeConfig.colors['grey-900'],
    })
    expect(paddingBottom).toBe(insets.bottom)
    // Nothing narrows the header's own ground or the modal's.
    expect(flat(view.getByTestId(HEADER))).toMatchObject({
      width: '100%',
      backgroundColor: themeConfig.colors['grey-800'],
    })
    for (const side of ['Start', 'End', 'Left', 'Right', 'Horizontal']) {
      expect(background[`margin${side}`]).toBeUndefined()
      expect(background[`padding${side}`]).toBeUndefined()
      expect(flat(view.getByTestId(HEADER))[`margin${side}`]).toBeUndefined()
    }
  })

  it.each(names)('%s: without a header the content has the top inset', async (name) => {
    setPosture(name)
    const view = await render(<></>)
    await show({header: undefined})

    expect(view.queryByTestId(HEADER)).toBeNull()
    expect(contentSpace(view)).toEqual(sides(postures[name].insets))
  })

  it('keeps the content as wide as the space beside the strip when it centres it', async () => {
    setPosture('closed')
    const view = await render(<></>)
    await show({alignItemsCenter: true, justifyContentCenter: true})

    expect(flat(view.getByTestId(CONTENT))).toMatchObject({
      flex: 1,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
    })
  })

  it('keeps the physical side in a right-to-left language', async () => {
    I18nManager.isRTL = true
    setPosture('closed')
    const view = await render(<></>)
    await show()

    const {top, left, right} = postures.closed.insets
    expect(spaceOf(flat(view.getByTestId(HEADER)), 'padding', true)).toEqual({top, left, right})
    expect(spaceOf(flat(view.getByTestId(CONTENT)), 'margin', true)).toEqual({top: 0, left, right})
  })

  it('follows a fold while it is open, and keeps the text', async () => {
    const mounts = jest.fn()
    const Field = () => {
      const [text, setText] = useState('')
      useEffect(() => mounts(), [])

      return <TextInput testID='field' value={text} onChangeText={setText} />
    }
    setPosture('upright')
    const view = await render(<></>)
    await show({children: <Field />})
    await act(async () => fireEvent.changeText(view.getByTestId('field'), 'typed'))
    expect(headerSpace(view)).toEqual({top: 82, left: 0, right: 0})
    expect(contentSpace(view)).toEqual({top: 0, left: 0, right: 0})

    await act(async () => setPosture('closed'))
    expect(headerSpace(view)).toEqual({top: 0, left: 0, right: 84})
    expect(contentSpace(view)).toEqual({top: 0, left: 0, right: 84})
    expect(card(view).background.height).toBe(678)
    expect(view.getByTestId('field').props.value).toBe('typed')
    expect(mounts).toHaveBeenCalledTimes(1)
  })

  it.each([undefined, 'fullScreen', 'overFullScreen'] as const)(
    'keeps clear of the insets when presented over the whole window (%s)',
    async (presentationStyle) => {
      setPosture('closed')
      const view = await render(<></>)
      await show({presentationStyle})

      expect(headerSpace(view)).toEqual(sides(postures.closed.insets))
      expect(contentSpace(view)).toEqual({...sides(postures.closed.insets), top: 0})
    }
  )

  it('leaves a sheet over it alone', async () => {
    setPosture('upright')
    const seen: EdgeInsets[] = []
    const Probe = () => {
      seen.push(useSafeArea())

      return null
    }
    const view = await render(<></>)
    await show({id: 1})
    await show({id: 2, fullScreen: false, height: 50, children: <Probe />})

    expect(view.getAllByTestId(HEADER)).toHaveLength(1)
    expect(view.getAllByTestId(CONTENT)).toHaveLength(1)
    expect(seen.at(-1)).toEqual(postures.upright.insets)
  })
})

describe('what is inside a fullScreen modal on a Duo', () => {
  /** What a Container in the modal adds itself: the strip as a border, the top as a first view. */
  const added = (view: Rendered) => {
    const container = view.getByTestId('container')
    const {borderStartWidth, borderEndWidth} = StyleSheet.flatten(
      container.props.contentContainerStyle
    )
    const top = container
      .findAll((node: any) => typeof node.type === 'string' && node !== container)
      .map((node: any) => flat(node))
      .find((style: object) => Object.keys(style).join() === 'height')

    return {start: borderStartWidth, end: borderEndWidth, top: top?.height}
  }

  it.each(names)('%s: a Container with a Header does not pad again', async (name) => {
    setPosture(name)
    const view = await render(<></>)
    await show({
      header: undefined,
      children: (
        <Container testID='container'>
          <Header back title='Page' />
          <Text>content</Text>
        </Container>
      ),
    })

    expect(contentSpace(view)).toEqual(sides(postures[name].insets))
    expect(added(view)).toEqual({start: undefined, end: undefined, top: 0})
    expect(view.queryByTestId('side-bar')).toBeNull()
    expect(view.getByTestId('header-left-pressable-test-id')).toBeOnTheScreen()
  })

  // As the same test for a modal on a page: its area rises up to the top safe area, 951 - 82.
  it("a modal rendered in it keeps clear of the window's top", async () => {
    const setKeyboard = captureKeyboard()
    setPosture('upright')
    const view = await render(<></>)
    await show({children: <ModalComponent visible height={100} transparent />})

    await setKeyboard(420)
    expect(cardBox(view).height).toBe(869)
  })

  it.each(names)('%s: useSafeArea has only the bottom left', async (name) => {
    const seen: EdgeInsets[] = []
    const Probe = () => {
      seen.push(useSafeArea())

      return null
    }
    setPosture(name)
    await render(<></>)
    await show({children: <Probe />})

    expect(seen.at(-1)).toEqual({top: 0, right: 0, bottom: postures[name].insets.bottom, left: 0})
  })
})

/**
 * UIKit draws these two as a card that starts below the status area. As measured on the simulator it
 * is as wide as the window, the strip included, except in the open window held sideways, where it is
 * centred clear of the strip.
 */
describe.each(['pageSheet', 'formSheet'] as const)(
  'a fullScreen modal on a Duo presented as a %s',
  (presentationStyle) => {
    const SIDES: Record<PostureName, {left: number; right: number}> = {
      closed: {left: 0, right: 84},
      closedLandscapeLeft: {left: 84, right: 0},
      closedLandscapeRight: {left: 0, right: 84},
      openLeft: {left: 0, right: 0},
      openRight: {left: 0, right: 0},
      halfOpen: {left: 0, right: 0},
      upright: {left: 0, right: 0},
      splitLeft: {left: 0, right: 0},
      splitRight: {left: 0, right: 84},
    }

    afterEach(resetPhone)

    it.each(names)('%s: keeps clear of the strip where the card reaches it', async (name) => {
      setPosture(name)
      const view = await render(<></>)
      await show({presentationStyle})

      expect(headerSpace(view)).toMatchObject(SIDES[name])
      expect(contentSpace(view)).toEqual({top: 0, ...SIDES[name]})
    })

    it.each(names)('%s: without a header the content has no top inset either', async (name) => {
      setPosture(name)
      const view = await render(<></>)
      await show({presentationStyle, header: undefined})

      expect(contentSpace(view)).toEqual({top: 0, ...SIDES[name]})
    })

    it.each([
      ['plain', 8],
      ['notch', 54],
      ['dynamicIsland', 54],
    ] as const)("the header has a sheet's usual space at the top (%s)", async (phone, top) => {
      Object.assign(initialState, ordinaryPhones[phone])
      setPosture('upright')
      const view = await render(<></>)
      await show({presentationStyle})

      expect(headerSpace(view).top).toBe(display.px(top))
    })

    it.each(names)('%s: what is inside adds neither the strip nor the top again', async (name) => {
      const seen: EdgeInsets[] = []
      const Probe = () => {
        seen.push(useSafeArea())

        return null
      }
      setPosture(name)
      const view = await render(<></>)
      await show({
        presentationStyle,
        children: (
          <Container testID='container'>
            <Probe />
          </Container>
        ),
      })

      expect(seen.at(-1)).toEqual({top: 0, right: 0, bottom: postures[name].insets.bottom, left: 0})
      const {borderStartWidth, borderEndWidth} = StyleSheet.flatten(
        view.getByTestId('container').props.contentContainerStyle
      )
      expect([borderStartWidth, borderEndWidth]).toEqual([undefined, undefined])
    })

    it('keeps the physical side in a right-to-left language', async () => {
      I18nManager.isRTL = true
      setPosture('closed')
      const view = await render(<></>)
      await show({presentationStyle})

      expect(spaceOf(flat(view.getByTestId(HEADER)), 'padding', true)).toMatchObject(SIDES.closed)
      expect(spaceOf(flat(view.getByTestId(CONTENT)), 'margin', true)).toMatchObject(SIDES.closed)
    })

    it('follows a fold while it is open, and keeps the text', async () => {
      const mounts = jest.fn()
      const Field = () => {
        const [text, setText] = useState('')
        useEffect(() => mounts(), [])

        return <TextInput testID='field' value={text} onChangeText={setText} />
      }
      setPosture('closed')
      const view = await render(<></>)
      await show({presentationStyle, children: <Field />})
      await act(async () => fireEvent.changeText(view.getByTestId('field'), 'typed'))

      for (const name of ['openLeft', 'upright', 'closedLandscapeLeft'] as const) {
        await act(async () => setPosture(name))
        expect(headerSpace(view)).toMatchObject(SIDES[name])
        expect(contentSpace(view)).toEqual({top: 0, ...SIDES[name]})
      }
      expect(view.getByTestId('field').props.value).toBe('typed')
      expect(mounts).toHaveBeenCalledTimes(1)
    })
  }
)
