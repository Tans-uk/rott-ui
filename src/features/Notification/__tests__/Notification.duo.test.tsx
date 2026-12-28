import React from 'react'

import {I18nManager} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {flat, followPostureInsets, setStalePosture} from '../../../layout/__fixtures__/overlays'
import {resetPosture, setPosture} from '../../../layout/__fixtures__/postures'
import {RottProvider} from '../../../providers'
import {display} from '../../../utils'
import {Notification} from '../index'

// The components and this file must share the live themeConfig, not the setup's static copies.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

/** What holds the toasts; its top is the top of the first one. */
const TOASTS = 'toast-outlet-test-id'

const mount = (referenceDevice?: {width: number; height: number}) =>
  render(<></>, {
    wrapper: ({children}: {children: React.ReactNode}) => (
      <RottProvider config={referenceDevice && {referenceDevice}}>{children}</RottProvider>
    ),
  })

const show = () => act(async () => void Notification.info('Title', 'Text'))

const cardWidth = (view: Awaited<ReturnType<typeof mount>>) => {
  let node = view.getByTestId('notification-title-test-id').parent!
  while (typeof node.type !== 'string' || flat(node).width === undefined) node = node.parent!

  return flat(node).width
}

beforeEach(followPostureInsets)

afterEach(async () => {
  await act(async () => resetPosture())
  I18nManager.isRTL = false
  jest.restoreAllMocks()
})

describe('toasts on a Duo', () => {
  it.each([
    ['halfOpen', {start: 495.5, top: 0, width: 371.5}],
    ['closed', {start: 0, top: 0, width: 382}],
    ['upright', {start: 0, top: 475.5, width: 669}],
  ] as const)('%s: appear 30 below the top of the area', async (name, {top, ...column}) => {
    setPosture(name)
    const view = await mount()
    await show()

    const toasts = view.getByTestId(TOASTS)
    expect(flat(toasts)).toMatchObject({position: 'absolute', ...column, top: top + 30})
    expect(toasts.props.pointerEvents).toBe('box-none')
    expect(cardWidth(view)).toBe(342)
  })

  it('stay on the physical side of the strip in a right-to-left language', async () => {
    I18nManager.isRTL = true
    setPosture('halfOpen')
    const view = await mount()
    await show()

    const toasts = flat(view.getByTestId(TOASTS))
    expect(toasts).toMatchObject({end: 495.5, width: 371.5})
    expect(toasts.start).toBeUndefined()
  })

  it('leaves the screen as it is while there is no toast', async () => {
    setPosture('halfOpen')

    expect((await mount()).queryByTestId(TOASTS)).toBeNull()
  })

  it('a toast on screen stays and moves when the phone folds', async () => {
    setPosture('halfOpen')
    const view = await mount()
    await show()

    await act(async () => setStalePosture('halfOpen', 'closed'))
    expect(flat(view.getByTestId(TOASTS)).width).toBe(382)
    await act(async () => setPosture('closed'))
    expect(view.getByText('Title')).toBeOnTheScreen()
  })

  it('is no wider than the area with a reference device that draws it larger', async () => {
    setPosture('halfOpen')
    const view = await mount({width: 320, height: 568})
    await show()

    expect(cardWidth(view)).toBe(371.5)
  })
})

it('uses the whole width on any other device, and keeps its 342', async () => {
  setPosture('plainPhone')
  const view = await mount()
  await show()

  const toasts = flat(view.getByTestId(TOASTS))
  expect(toasts).toMatchObject({left: 0, right: 0})
  expect(toasts.width).toBeUndefined()
  expect(cardWidth(view)).toBe(display.px(342))
})
