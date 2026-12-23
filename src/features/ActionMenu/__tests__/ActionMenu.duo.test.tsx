import React from 'react'

import {act, render} from '../../../__tests__/utils/testUtils'
import {
  cardBox,
  flat,
  followPostureInsets,
  settleLists,
} from '../../../layout/__fixtures__/overlays'
import {resetPosture, setPosture} from '../../../layout/__fixtures__/postures'
import {RottProvider} from '../../../providers'
import {display} from '../../../utils'
import {ActionMenu, type ActionMenuProps} from '../index'

// The components and this file must share the live themeConfig, not the setup's static copies.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const actions = (count: number) =>
  Array.from({length: count}, (_, index) => ({
    name: `a${index}`,
    title: `Action ${index}`,
    action: () => {},
  }))

const narrow = {width: 320, height: 568}

const mount = (referenceDevice?: typeof narrow) =>
  render(<></>, {
    wrapper: ({children}: {children: React.ReactNode}) => (
      <RottProvider config={referenceDevice && {referenceDevice}}>{children}</RottProvider>
    ),
  })

const show = (extra: Partial<ActionMenuProps> = {}) =>
  settleLists(() => ActionMenu.showActionMenu({title: 'Title', data: actions(4), ...extra}))

const list = (view: Awaited<ReturnType<typeof mount>>) => {
  let node = view.getByTestId('action-menu-test-id')
  while (typeof node.type !== 'string' || flat(node).minHeight !== 2) node = node.parent!

  return {box: flat(node), scrolls: view.getByTestId('action-menu-test-id').props.scrollEnabled}
}
const header = (view: Awaited<ReturnType<typeof mount>>) =>
  flat(view.getByTestId('action-menu-header-test-id'))

beforeEach(followPostureInsets)

afterEach(async () => {
  await act(async () => resetPosture())
  jest.restoreAllMocks()
})

describe('ActionMenu on a Duo', () => {
  it('half open: stands at the bottom between the fold and the strip, 342 wide', async () => {
    setPosture('halfOpen')
    const view = await mount()
    await show()

    // 4 rows of 56, 4 separators, the title's 56, the button's 56 and 16, and 24 below.
    expect(cardBox(view)).toMatchObject({left: 495.5, right: 867, bottom: 0, height: 380})
    expect(list(view).box.width).toBe(342)
    expect(header(view).width).toBe(342)
  })

  it('is no wider than its area with a reference device that draws it larger', async () => {
    setPosture('halfOpen')
    const view = await mount(narrow)
    await show()

    expect(display.px(342)).toBe(417)
    expect(list(view).box.width).toBe(371.5)
    expect(header(view).width).toBe(371.5)

    await act(async () => setPosture('closed'))
    expect(list(view).box.width).toBe(382)
    expect(header(view).width).toBe(382)
  })

  it.each(['closed', 'closedLandscapeLeft', 'openLeft', 'upright', 'splitRight'] as const)(
    '%s: is as tall as its content, as on another phone',
    async (name) => {
      setPosture(name)
      const view = await mount()
      await show()

      expect(cardBox(view).height).toBe(380)
      expect(list(view)).toMatchObject({box: {height: 228}, scrolls: false})
    }
  )

  it('gives the rows less room and lets them scroll when the menu does not fit', async () => {
    setPosture('closedLandscapeRight')
    const view = await mount()
    await show({data: actions(8), maxItem: 8})

    // 466 less the title, the button and their spaces (152), instead of 8 rows (456).
    expect(cardBox(view).height).toBe(466)
    expect(list(view)).toMatchObject({box: {height: 314, maxHeight: 314}, scrolls: true})

    await act(async () => setPosture('closed'))
    expect(cardBox(view).height).toBe(608)
    expect(list(view)).toMatchObject({box: {height: 456}, scrolls: false})
  })
})

it('keeps its 342 on any other device, wider than the window or not', async () => {
  const view = await mount(narrow)
  await show()

  expect(list(view).box.width).toBe(display.px(342))
  expect(header(view).width).toBe(display.px(342))
})
