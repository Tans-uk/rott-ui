import React from 'react'

import {Modal as RNModal, StyleSheet, Text} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {useSafeArea} from '../../../hooks/useSafeArea'
import {cardBox} from '../../../layout/__fixtures__/overlays'
import {
  plainPhone,
  postures,
  resetPosture,
  setPosture,
  setPostureWithoutInsets,
  type PostureName,
} from '../../../layout/__fixtures__/postures'
import {getScreenLayout} from '../../../layout/screenStore'
import {Modal, type ModalProps} from '../index'

import {type EdgeInsets} from 'react-native-safe-area-context'

// The page behind a fullScreen modal is out of the window and reports no insets; the provider in the
// modal does. So this file has the real package and hooks, and sends the native events itself.
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context')
)
jest.unmock('../../../hooks/useSafeArea')
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const HEADER = 'modal-full-screen-header-test-id'
const CONTENT = 'modal-full-screen-content-test-id'
const FEED = 'modal-insets-feed-test-id'

type Rendered = Awaited<ReturnType<typeof render>>

const flat = (element: {props: {style?: unknown}}) =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Record<string, any>

/** What the native view of a SafeAreaProvider sends. */
const report = (provider: any, insets: EdgeInsets) =>
  act(async () =>
    fireEvent(provider, 'insetsChange', {
      nativeEvent: {insets, frame: {x: 0, y: 0, width: 1, height: 1}},
    })
  )

const page = (view: Rendered) =>
  view.UNSAFE_root.findAll(
    (node: any) => typeof node.type === 'string' && 'onInsetsChange' in node.props
  )[0]

const openPage = async (name: PostureName | 'plainPhone') => {
  setPosture(name)
  const view = await render(<Text>page</Text>)
  await report(page(view), (name === 'plainPhone' ? plainPhone : postures[name]).insets)

  return view
}

const show = (extra: Partial<ModalProps> = {}) =>
  act(async () =>
    Modal.showModal({
      id: 1,
      fullScreen: true,
      header: {title: 'Title'},
      children: <Text>content</Text>,
      ...extra,
    })
  )

/** UIKit has presented the modal: now the page is out of the window. */
const presented = (view: Rendered, index = 0) =>
  act(async () => view.UNSAFE_getAllByType(RNModal)[index]!.props.onShow?.({}))

const spaces = (view: Rendered) => {
  const header = flat(view.getByTestId(HEADER))
  const content = flat(view.getByTestId(CONTENT))
  expect(content.marginStart).toBe(header.paddingStart)
  expect(content.marginEnd).toBe(header.paddingEnd)

  return {top: header.paddingTop, left: header.paddingStart, right: header.paddingEnd}
}

const spaceIn = (name: PostureName) => {
  const {top, left, right} = postures[name].insets

  return {top, left, right}
}

afterEach(async () => {
  await act(async () => {
    Modal.hideAllModal(() => false)
    resetPosture()
  })
})

describe('a posture change while a fullScreen modal covers the page', () => {
  it.each([
    ['openLeft', 'upright'],
    ['upright', 'openLeft'],
    ['upright', 'closed'],
    ['closed', 'upright'],
    ['closedLandscapeLeft', 'closedLandscapeRight'],
    ['openLeft', 'splitLeft'],
    ['splitLeft', 'openLeft'],
  ] as [PostureName, PostureName][])('%s to %s', async (from, to) => {
    const view = await openPage(from)
    await show()
    await presented(view)
    expect(spaces(view)).toEqual(spaceIn(from))

    await act(async () => setPostureWithoutInsets(to))
    await report(view.getByTestId(FEED), postures[to].insets)

    expect(spaces(view)).toEqual(spaceIn(to))
    expect(getScreenLayout().insets).toEqual(postures[to].insets)
  })

  it('changed before the modal was presented, it is right once it is', async () => {
    const view = await openPage('openLeft')
    await show()
    await presented(view)
    await act(async () => Modal.hideModal(1))
    await show()

    // What the view reports on its way in is not used, the last of it is.
    await act(async () => setPostureWithoutInsets('upright'))
    expect(view.queryByTestId(FEED)).toBeNull()
    await presented(view)
    await report(view.getByTestId(FEED), postures.upright.insets)
    expect(spaces(view)).toEqual(spaceIn('upright'))
  })

  it('a sheet opened over it is beside the strip of the new posture', async () => {
    const seen: EdgeInsets[] = []
    const Probe = () => {
      seen.push(useSafeArea())

      return null
    }
    const view = await openPage('upright')
    await show()
    await presented(view)
    await show({id: 2, fullScreen: false, height: 50, children: <Probe />})

    await act(async () => setPostureWithoutInsets('closed'))
    await report(view.getByTestId(FEED), postures.closed.insets)

    expect(cardBox(view)).toMatchObject({left: 0, width: 382, height: 339})
    expect(seen.at(-1)).toEqual(postures.closed.insets)
  })

  it('keeps reporting for a sheet that takes over the native modal', async () => {
    const view = await openPage('upright')
    await show()
    await presented(view)
    await show({id: 2, fullScreen: false, height: 50})
    await act(async () => Modal.hideModal(1))

    await act(async () => setPostureWithoutInsets('closed'))
    await report(view.getByTestId(FEED), postures.closed.insets)

    expect(cardBox(view)).toMatchObject({left: 0, width: 382})
  })

  // Its provider also answers the keyboard's notifications, with what a view outside a window has.
  it('ignores what the covered page reports', async () => {
    const view = await openPage('upright')
    await show()
    await presented(view)

    await report(page(view), {top: 0, right: 0, bottom: 0, left: 0})
    expect(spaces(view)).toEqual(spaceIn('upright'))

    await act(async () => Modal.hideModal(1))
    await report(page(view), postures.upright.insets)
    expect(getScreenLayout().insets).toEqual(postures.upright.insets)
  })

  it('of two, only the one in front reports', async () => {
    const view = await openPage('upright')
    await show()
    await presented(view)
    await show({id: 2, header: undefined})
    await presented(view, 1)
    const [behind, front] = view.getAllByTestId(FEED)

    await act(async () => setPostureWithoutInsets('closed'))
    await report(front, postures.closed.insets)
    await report(behind, {top: 0, right: 0, bottom: 0, left: 0})
    expect(getScreenLayout().insets).toEqual(postures.closed.insets)

    await act(async () => Modal.hideModal(2))
    await report(view.getByTestId(FEED), postures.closed.insets)
    expect(spaces(view)).toEqual(spaceIn('closed'))
  })

  it('the page takes over again when it closes, and the last insets stay until then', async () => {
    const view = await openPage('openLeft')
    await show()
    await presented(view)
    await act(async () => setPostureWithoutInsets('upright'))
    await report(view.getByTestId(FEED), postures.upright.insets)

    await act(async () => Modal.hideModal(1))
    expect(view.queryByTestId(FEED)).toBeNull()
    expect(getScreenLayout().insets).toEqual(postures.upright.insets)

    await report(page(view), postures.upright.insets)
    await act(async () => setPostureWithoutInsets('closed'))
    await report(page(view), postures.closed.insets)
    expect(getScreenLayout().insets).toEqual(postures.closed.insets)

    // A sheet does not cover the page.
    await show({fullScreen: false, height: 50})
    await presented(view)
    expect(view.queryByTestId(FEED)).toBeNull()
  })

  it("calls the app's onShow, and leaves a presentation that keeps the page to the page", async () => {
    const onShow = jest.fn()
    const view = await openPage('openLeft')
    await show({onShow, presentationStyle: 'pageSheet'})
    await presented(view)

    expect(onShow).toHaveBeenCalledTimes(1)
    expect(view.queryByTestId(FEED)).toBeNull()

    await act(async () => Modal.hideModal(1))
    await show({onShow})
    await presented(view)
    expect(onShow).toHaveBeenCalledTimes(2)
    expect(view.getByTestId(FEED)).toBeTruthy()
  })
})

it.each(['pageSheet', 'formSheet'] as const)(
  'a %s leaves the page in the window, and takes the side from what the page reports',
  async (presentationStyle) => {
    const view = await openPage('closedLandscapeLeft')
    await show({presentationStyle})
    await presented(view)
    expect(view.queryByTestId(FEED)).toBeNull()
    expect(spaces(view)).toMatchObject({left: 84, right: 0})

    await act(async () => setPostureWithoutInsets('closedLandscapeRight'))
    await report(page(view), postures.closedLandscapeRight.insets)
    expect(spaces(view)).toMatchObject({left: 0, right: 84})
  }
)

it('off a Duo a fullScreen modal reports nothing of its own', async () => {
  const view = await openPage('plainPhone')
  await show()
  expect(view.UNSAFE_getByType(RNModal).props).not.toHaveProperty('onShow')
  await presented(view)

  expect(view.queryByTestId(FEED)).toBeNull()
  expect(view.queryByTestId(CONTENT)).toBeNull()
  expect(
    view.UNSAFE_root.findAll(
      (node: any) => typeof node.type === 'string' && 'onInsetsChange' in node.props
    )
  ).toHaveLength(1)
})
