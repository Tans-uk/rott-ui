import React from 'react'

import {StyleSheet} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {
  captureKeyboard,
  cardBox,
  flat,
  followPostureInsets,
  settleLists,
} from '../../../layout/__fixtures__/overlays'
import {resetPosture, setPosture, type PostureName} from '../../../layout/__fixtures__/postures'
import {RottProvider} from '../../../providers'
import {DateInput, SelectInput, ToggleInput} from '../components'

// The components and this file must share the live themeConfig, not the setup's static copies.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

type ReferenceDevice = {width: number; height: number}

const mount = (ui: React.ReactElement, referenceDevice?: ReferenceDevice) =>
  render(ui, {
    wrapper: ({children}: {children: React.ReactNode}) => (
      <RottProvider config={referenceDevice && {referenceDevice}}>{children}</RottProvider>
    ),
  })

const options = (count: number) =>
  Array.from({length: count}, (_, index) => ({label: `Option ${index}`, value: `${index}`}))

const openSelect = async (count: number, searchable = false, referenceDevice?: ReferenceDevice) => {
  const view = await mount(
    <SelectInput name='s' label='Label' list={options(count)} searchable={searchable} />,
    referenceDevice
  )
  await settleLists(() => fireEvent.press(view.getByTestId('select-input-selection-test-id')))

  return view
}

const listScrolls = (view: Awaited<ReturnType<typeof mount>>) =>
  view.getByTestId('select-list-test-id').props.scrollEnabled

beforeEach(followPostureInsets)

afterEach(async () => {
  await act(async () => resetPosture())
  jest.restoreAllMocks()
})

describe('SelectInput sheet on a Duo', () => {
  // Two options: 147 + 152 + 40 = 339 points, and 1% of 844 more: 347.4, which Jest's two pixels
  // per point round up. On an ordinary 390 x 844 iPhone the sheet is the same.
  it.each(['closed', 'closedLandscapeLeft', 'openLeft', 'upright', 'splitLeft'] as PostureName[])(
    '%s: is as tall as on an ordinary iPhone',
    async (name) => {
      setPosture(name)
      expect(cardBox(await openSelect(2, true)).height).toBe(348)
    }
  )

  it('keeps that height with a reference device of its own', async () => {
    setPosture('upright')

    // The device's 390 x 844 in other units: every size doubles before it is scaled back.
    expect(cardBox(await openSelect(2, true, {width: 780, height: 1688})).height).toBe(179)
  })

  it.each([
    ['closed', 678],
    ['closedLandscapeRight', 466],
    ['openLeft', 669],
    ['upright', 475.5],
  ] as const)('%s: a longer one stops at its area and scrolls', async (name, height) => {
    setPosture(name)
    const view = await openSelect(8)

    expect(cardBox(view).height).toBe(height)
    expect(listScrolls(view)).toBe(true)
  })

  it('half open: stays between the fold and the strip, and moves when the phone folds', async () => {
    setPosture('halfOpen')
    const view = await openSelect(2)
    expect(cardBox(view)).toMatchObject({left: 495.5, right: 867})
    expect(flat(view.getByTestId('outside-tap-area-test-id'))).toMatchObject(
      StyleSheet.absoluteFillObject
    )

    const {height} = cardBox(view)
    await act(async () => setPosture('closedLandscapeLeft'))
    expect(cardBox(view)).toMatchObject({left: 84, right: 678, height})
  })

  it('stays inside the window while the keyboard holds it up', async () => {
    const setKeyboard = captureKeyboard()
    setPosture('closedLandscapeRight')
    const view = await openSelect(2, true)
    await setKeyboard(200)

    expect(cardBox(view).height).toBe(266)
  })

  // 93% of an ordinary iPhone: there the keyboard may cover the end of the list. Upright only 139.5
  // points of the sheet would be above a keyboard of 336.
  it('upright: a searchable sheet of eight options rises above the keyboard as a whole', async () => {
    const setKeyboard = captureKeyboard()
    setPosture('upright')
    const view = await openSelect(8, true)
    await setKeyboard(336)

    expect(view.getByTestId('modal-frame-test-id').props.enabled).toBe(true)
    expect(cardBox(view).height).toBe(475.5)
  })

  it('does not scroll a short list on any other device', async () => {
    setPosture('plainPhone')

    expect(listScrolls(await openSelect(8))).toBe(false)
  })
})

describe('DateInput sheets on a Duo', () => {
  it.each(['closed', 'closedLandscapeLeft', 'upright'] as const)(
    '%s: the date wheel has the room it has on an ordinary iPhone',
    async (name) => {
      setPosture(name)
      const view = await mount(
        <DateInput name='d' mode='date' label='Date' onDateChange={() => {}} />
      )
      await act(async () => fireEvent.press(view.getByTestId('date-input-value-container')))

      expect(cardBox(view).height).toBe(253)
    }
  )
})

describe('ToggleInput on a Duo', () => {
  const toggle = <ToggleInput testID='toggle' name='t' label='Label' onToggle={() => {}} />

  it('is 342 wide, and no wider than what holds it', async () => {
    setPosture('halfOpen')

    expect(flat((await mount(toggle)).getByTestId('toggle'))).toMatchObject({
      width: 342,
      maxWidth: '100%',
    })
  })

  it('keeps a maxWidth of its own', async () => {
    setPosture('halfOpen')
    const view = await mount(
      <ToggleInput testID='toggle' name='t' label='Label' onToggle={() => {}} maxWidth={200} />
    )

    expect(flat(view.getByTestId('toggle')).maxWidth).toBe(200)
  })

  it('has no such limit on any other device', async () => {
    setPosture('plainPhone')

    expect(flat((await mount(toggle)).getByTestId('toggle')).maxWidth).toBeUndefined()
  })
})
