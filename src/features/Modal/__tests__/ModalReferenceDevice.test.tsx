import React from 'react'

import {Dimensions, PixelRatio, ScrollView, StyleSheet, Text} from 'react-native'

import {act} from '../../../__tests__/utils/testUtils'
import {RottProvider} from '../../../providers/RottProvider'
import display from '../../../utils/display'
import {ModalContentContainer} from '../components'
import {Modal, type ModalProps} from '../index'
import {PanResponderAnimation} from '../utils'

import {renderAsync} from '@testing-library/react-native'

jest.mock('../utils', () => {
  const actual = jest.requireActual('../utils')

  return {...actual, PanResponderAnimation: jest.fn(actual.PanResponderAnimation)}
})

const {width: WINDOW_WIDTH, height: WINDOW_HEIGHT} = Dimensions.get('window')

/** A reference-unit size in real pixels, derived from the window and the reference width. */
const scaled = (size: number, referenceWidth: number) =>
  Math.round(PixelRatio.roundToNearestPixel((size * WINDOW_WIDTH) / referenceWidth))

const flat = (element: any) => StyleSheet.flatten(element.props.style) ?? {}

/** The host view of the card: the one that carries the height. */
const containerHost = (screen: any) => {
  let node = screen.UNSAFE_getByType(ScrollView).parent
  while (node && typeof node.type !== 'string') node = node.parent

  return node
}

const lastPanDistance = () => {
  const calls = (PanResponderAnimation as jest.Mock).mock.calls

  return calls[calls.length - 1]![0] as number
}

const REFERENCES = [
  {name: '430x932', width: 430, height: 932},
  {name: '780x1688', width: 780, height: 1688},
]

const mount = (referenceDevice?: {width: number; height: number}) =>
  renderAsync(<RottProvider config={referenceDevice ? {referenceDevice} : undefined} />)

const show = (props: ModalProps) =>
  act(() => Modal.showModal({visible: true, children: <Text testID='content'>c</Text>, ...props}))

describe('Modal height -> reference device', () => {
  beforeEach(() => (PanResponderAnimation as jest.Mock).mockClear())

  describe.each(REFERENCES)('with the $name reference device', ({width, height}) => {
    it.each([
      ['fullScreen', {fullScreen: true}],
      ['height: 100', {height: 100}],
    ])('%s is drawn at the device height', async (_name, props) => {
      const screen = await mount({width, height})
      show({...props, slideToClose: true})

      const host = flat(containerHost(screen))
      expect(host.height).toBe(WINDOW_HEIGHT)
      expect(host.maxHeight).toBe(WINDOW_HEIGHT)
      expect(lastPanDistance()).toBe(WINDOW_HEIGHT)
    })

    it('height: 80 is 80% of the scaled reference height', async () => {
      const screen = await mount({width, height})
      show({height: 80, slideToClose: true})

      const expected = Math.min(WINDOW_HEIGHT, scaled(height * 0.8, width))
      // The case under test: a 0.8 * reference height that scales to less than the device.
      expect(expected).toBeLessThan(WINDOW_HEIGHT)
      const host = flat(containerHost(screen))
      expect(host.height).toBe(expected)
      expect(host.maxHeight).toBe(expected)
      // The slide and swipe distance is the drawn height.
      expect(lastPanDistance()).toBe(expected)
    })
  })

  it('draws height: 50 on the default reference device as before', async () => {
    const screen = await mount()
    show({height: 50})

    // Before: the reference-unit height was normalised once by the kit's height prop.
    const before = display.normalize(display.setHeight(50))
    expect(before).toBe(scaled(422, 390))
    const host = flat(containerHost(screen))
    expect(host.height).toBe(before)
    expect(host.maxHeight).toBe(before)
    expect(screen.UNSAFE_getByType(ModalContentContainer).props.height).toBe(before)
  })

  it('never draws taller than the device', async () => {
    const screen = await mount({width: 100, height: 844})
    show({height: 90})

    expect(flat(containerHost(screen)).height).toBe(WINDOW_HEIGHT)
  })
})
