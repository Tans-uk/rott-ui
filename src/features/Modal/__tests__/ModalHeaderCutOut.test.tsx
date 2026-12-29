import React, {type PropsWithChildren} from 'react'

import {Platform, StatusBar, StyleSheet} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {followPostureInsets} from '../../../layout/__fixtures__/overlays'
import {resetPosture} from '../../../layout/__fixtures__/postures'
import {ordinaryPhones} from '../../../layout/__fixtures__/unchangedFullScreen'
import {setInsets} from '../../../layout/screenStore'
import {RottProvider} from '../../../providers'
import {display} from '../../../utils'
import {ModalComponent} from '../components'
import type {ModalProps} from '../models'

import {type EdgeInsets} from 'react-native-safe-area-context'

// Jest's own Modal draws nothing once hidden; the real one draws its content on iOS until it is gone.
jest.mock('react-native/Libraries/Modal/Modal', () =>
  jest.requireActual('react-native/Libraries/Modal/Modal')
)

const {plain, notch, dynamicIsland} = ordinaryPhones

const phonesWithCutOut: [string, EdgeInsets][] = [
  ['a notch, 47', notch],
  ['a Dynamic Island, 59', dynamicIsland],
  ['a Dynamic Island, 62', {...dynamicIsland, top: 62}],
]

/** These start below the status bar. */
const cards: [string, Partial<ModalProps>][] = [
  ['a pageSheet', {presentationStyle: 'pageSheet'}],
  ['a formSheet', {presentationStyle: 'formSheet'}],
]
const sheet: Partial<ModalProps> = {fullScreen: false, height: 50}
const everyModal: [string, Partial<ModalProps>][] = [
  ['a fullScreen modal', {}],
  ...cards,
  ['a sheet', sheet],
]

const modal = (props: Partial<ModalProps> = {}) => (
  <ModalComponent visible fullScreen header={{title: 'Title'}} {...props} />
)

/**
 * Jest's window is 750 wide. With this reference device sizes scale in it as on an iPhone 402 wide:
 * 54 points are 56 real pixels, and an inset that went through display.px would be too large.
 */
const PhoneScale = ({children}: PropsWithChildren) => (
  <RottProvider config={{referenceDevice: {width: 728, height: 1334}}}>{children}</RottProvider>
)

const open = (insets: EdgeInsets, props?: Partial<ModalProps>) => {
  setInsets(insets)

  return render(modal(props), {wrapper: PhoneScale})
}

/** The space above the header of a rendered modal, in real pixels. */
const spaceIn = ({getByTestId}: Awaited<ReturnType<typeof render>>) => {
  let box = getByTestId('modal-header-test-id', {includeHiddenElements: true}).parent!
  while (typeof box.type !== 'string') box = box.parent!

  return StyleSheet.flatten(box.props.style).paddingTop
}

const headerSpace = async (...phoneAndModal: Parameters<typeof open>) =>
  spaceIn(await open(...phoneAndModal))

const originalOS = Platform.OS
const originalIsPad = Object.getOwnPropertyDescriptor(Platform, 'isPad')!
const originalStatusBarHeight = StatusBar.currentHeight

beforeEach(followPostureInsets)

afterEach(async () => {
  Platform.OS = originalOS
  Object.defineProperty(Platform, 'isPad', originalIsPad)
  StatusBar.currentHeight = originalStatusBarHeight
  await act(async () => resetPosture())
})

describe('the space above the header of a modal', () => {
  describe.each(everyModal)('%s', (_name, props) => {
    it.each([20, 24])('is the usual one below a plain status bar of %d', async (top) => {
      expect(await headerSpace({...plain, top}, props)).toBe(display.px(8))
    })

    // An iPad has no cut-out; since iPadOS 26 its top inset is 32.
    it('is the usual one on an iPad', async () => {
      Object.defineProperty(Platform, 'isPad', {configurable: true, get: () => true})

      expect(await headerSpace({...plain, top: 32, bottom: 20}, props)).toBe(display.px(8))
    })

    it('is the usual one on Android below a plain status bar', async () => {
      Platform.OS = 'android'
      StatusBar.currentHeight = 24

      expect(await headerSpace({...plain, top: 24, bottom: 48}, props)).toBe(display.px(8))
    })
  })

  describe.each(phonesWithCutOut)('on a phone with %s', (_name, insets) => {
    it('is the inset in a fullScreen modal, but at least 54 points', async () => {
      expect(await headerSpace(insets)).toBe(Math.max(insets.top, display.px(54)))
    })

    it.each(cards)('is 54 points in %s', async (_card, props) => {
      expect(await headerSpace(insets, props)).toBe(display.px(54))
    })

    it('is nothing in a sheet', async () => {
      expect(await headerSpace(insets, sheet)).toBe(0)
    })

    describe('when the inset changes', () => {
      const change = async (
        view: Awaited<ReturnType<typeof render>>,
        top: number,
        props?: Partial<ModalProps>
      ) => {
        await act(async () => setInsets({...insets, top}))
        await view.rerenderAsync(modal(props))
      }
      const space = (top: number) => Math.max(top, display.px(54))

      it('keeps the inset when it drops while the modal is open', async () => {
        const view = await open(insets)
        await change(view, 0)

        expect(spaceIn(view)).toBe(space(insets.top))
      })

      it('takes over a larger inset', async () => {
        const view = await open(insets)
        await change(view, 68)

        expect(spaceIn(view)).toBe(68)
      })

      it('keeps the inset while the modal closes', async () => {
        const view = await open(insets)
        await change(view, 0, {visible: false})

        expect(spaceIn(view)).toBe(space(insets.top))
      })

      it('starts again from the inset of the moment when the modal is shown again', async () => {
        const view = await open(insets)
        await view.rerenderAsync(modal({visible: false}))
        await change(view, 20)

        expect(spaceIn(view)).toBe(display.px(54))
      })
    })
  })

  // As on a phone 430 wide: 54 points are 60 there, one more than its inset.
  it('is 54 points in real pixels where those are more than the inset', async () => {
    setInsets(dynamicIsland)
    const space = spaceIn(await render(modal()))

    expect(display.px(54)).toBeGreaterThan(dynamicIsland.top)
    expect(space).toBe(display.px(54))
  })

  describe('on an Android phone with a high status bar', () => {
    beforeEach(() => {
      Platform.OS = 'android'
      StatusBar.currentHeight = 62
    })

    const insets = {...plain, top: 62, bottom: 48}

    it('is the inset in a fullScreen modal', async () => {
      expect(await headerSpace(insets)).toBe(62)
    })

    it('is at least 54 points in a fullScreen modal', async () => {
      expect(await headerSpace({...insets, top: 30})).toBe(display.px(54))
    })

    it.each(cards)('is 54 points in %s', async (_card, props) => {
      expect(await headerSpace(insets, props)).toBe(display.px(54))
    })

    it('is nothing in a sheet', async () => {
      expect(await headerSpace(insets, sheet)).toBe(0)
    })
  })
})
