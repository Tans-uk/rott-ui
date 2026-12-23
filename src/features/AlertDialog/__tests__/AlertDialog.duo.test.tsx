import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {cardBox, flat, followPostureInsets} from '../../../layout/__fixtures__/overlays'
import {resetPosture, setPosture} from '../../../layout/__fixtures__/postures'
import {RottProvider} from '../../../providers'
import {AlertDialog, type AlertDialogModel} from '../index'

// The components and this file must share the live themeConfig, not the setup's static copies.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const show = (extra: Partial<AlertDialogModel> = {}) =>
  act(async () => void AlertDialog.show({title: 'Title', text: 'Text', ...extra}))

beforeEach(followPostureInsets)

afterEach(async () => {
  await act(async () => resetPosture())
  jest.restoreAllMocks()
})

describe.each(['dialog', 'sheet'] as const)('AlertDialog on a Duo, presentation %s', (kind) => {
  it.each([
    ['halfOpen', 495.5, 867, 669],
    ['openLeft', 475.5, 867, 669],
    ['closed', 0, 382, 678],
    ['upright', 0, 669, 475.5],
  ] as const)('%s: is laid out in its area', async (name, left, right, height) => {
    setPosture(name)
    const view = await render(<></>)
    await show({presentation: kind, dismissible: true})

    expect(cardBox(view)).toMatchObject({left, right, height, bottom: 0})
    expect(flat(view.getByTestId('outside-tap-area-test-id'))).toMatchObject(
      StyleSheet.absoluteFillObject
    )
  })

  it('stays open and moves when the phone folds', async () => {
    setPosture('openLeft')
    const view = await render(<></>)
    await show({presentation: kind, content: <Text>content</Text>})
    await act(async () => setPosture('closed'))

    expect(view.getByText('content')).toBeOnTheScreen()
    expect(cardBox(view)).toMatchObject({left: 0, width: 382, height: 678})
  })

  it('closes on a tap beside its area only when it is dismissible', async () => {
    setPosture('halfOpen')
    const view = await render(<></>)
    // The scrim that closes nothing is hidden from screen readers, and so from a plain query.
    const tapOutside = () =>
      act(async () =>
        fireEvent.press(view.getByTestId('outside-tap-area-test-id', {includeHiddenElements: true}))
      )

    await show({presentation: kind})
    await tapOutside()
    expect(view.getByText('Text')).toBeOnTheScreen()
    await act(async () => AlertDialog.hide())

    await show({presentation: kind, dismissible: true})
    await tapOutside()
    expect(view.queryByText('Text')).toBeNull()
  })
})

describe('the card of a centred dialog on a Duo', () => {
  it.each([undefined, {width: 320, height: 568}, {width: 1000, height: 2000}])(
    'is 312 wide and centred, whatever the reference device (%j)',
    async (referenceDevice) => {
      setPosture('halfOpen')
      const view = await render(<></>, {
        wrapper: ({children}: {children: React.ReactNode}) => (
          <RottProvider config={referenceDevice && {referenceDevice}}>{children}</RottProvider>
        ),
      })
      await show({dismissible: true})

      expect(flat(view.getByTestId('alert-dialog-test-id')).width).toBe(312)
      expect(flat(view.getByTestId('alert-dialog-anchor-test-id'))).toMatchObject({
        alignItems: 'center',
        justifyContent: 'center',
      })
    }
  )
})
