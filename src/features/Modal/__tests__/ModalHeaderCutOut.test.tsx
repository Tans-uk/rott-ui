import React from 'react'

import {Platform, StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {initialState} from '../../../contexts'
import {useSafeArea} from '../../../hooks/useSafeArea'
import {ordinaryPhones, resetPhone} from '../../../layout/__fixtures__/unchangedFullScreen'
import {display} from '../../../utils'
import {ModalComponent} from '../components'
import type {ModalProps} from '../models'

/** The space above the header, in real pixels, on a phone with this top inset. */
const headerSpace = async (
  phone: keyof typeof ordinaryPhones,
  top: number,
  props: Partial<ModalProps> = {}
) => {
  Object.assign(initialState, ordinaryPhones[phone])
  jest.mocked(useSafeArea).mockReturnValue({top, right: 0, bottom: 34, left: 0})
  const {getByTestId} = await render(
    <ModalComponent visible fullScreen header={{title: 'Title'}} {...props} />
  )
  let box = getByTestId('modal-header-test-id').parent!
  while (typeof box.type !== 'string') box = box.parent!

  return StyleSheet.flatten(box.props.style).paddingTop
}

const originalOS = Platform.OS
const originalIsPad = Object.getOwnPropertyDescriptor(Platform, 'isPad')!

afterEach(() => {
  resetPhone()
  Platform.OS = originalOS
  Object.defineProperty(Platform, 'isPad', originalIsPad)
})

describe('the space above the header of a fullScreen modal', () => {
  // react-native-device-info knows a cut-out by the model's name, so a newer phone has neither flag.
  it('is the measured inset on a phone with a cut-out that is not recognised', async () => {
    expect(await headerSpace('plain', 62)).toBe(62)
  })

  it.each([20, 24])('stays as it was below a plain status bar of %d', async (top) => {
    expect(await headerSpace('plain', top)).toBe(display.px(8))
  })

  it.each(['notch', 'dynamicIsland'] as const)(
    'stays as it was on a recognised phone (%s)',
    async (phone) => {
      expect(await headerSpace(phone, 59)).toBe(display.px(54))
    }
  )

  // An iPad has no cut-out; since iPadOS 26 its top inset is 32.
  it('stays as it was on an iPad', async () => {
    Object.defineProperty(Platform, 'isPad', {configurable: true, get: () => true})

    expect(await headerSpace('plain', 32)).toBe(display.px(8))
  })

  it('stays as it was on Android', async () => {
    Platform.OS = 'android'

    expect(await headerSpace('plain', 48)).toBe(display.px(8))
  })

  // These start below the status bar.
  it.each<[string, Partial<ModalProps>]>([
    ['a pageSheet', {presentationStyle: 'pageSheet'}],
    ['a formSheet', {presentationStyle: 'formSheet'}],
    ['a sheet', {fullScreen: false, height: 50}],
  ])('stays as it was in %s on a phone that is not recognised', async (_name, props) => {
    expect(await headerSpace('plain', 62, props)).toBe(display.px(8))
  })
})
