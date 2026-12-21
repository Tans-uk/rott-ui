import React from 'react'

import {
  plainPhone,
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../../layout/__fixtures__/postures'
import {useOptionalSafeArea, useSafeArea} from '../useSafeArea'

import {act, renderAsync} from '@testing-library/react-native'

import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  type EdgeInsets,
} from 'react-native-safe-area-context'

// The setup replaces the hooks with stand-ins; this file needs the real ones.
jest.unmock('../useSafeArea')

// Like the real package: both contexts, and hooks that read them.
jest.mock('react-native-safe-area-context', () => {
  const {createContext, useContext} = require('react')
  const SafeAreaFrameContext = createContext(null)
  const SafeAreaInsetsContext = createContext(null)

  return {
    SafeAreaFrameContext,
    SafeAreaInsetsContext,
    useSafeAreaFrame: () => useContext(SafeAreaFrameContext),
    useSafeAreaInsets: () => useContext(SafeAreaInsetsContext),
  }
})

const names = Object.keys(postures) as PostureName[]

/** Renders both hooks under a provider that reports the insets with a frame. */
const createScreen = () => {
  const results: {required: EdgeInsets; optional: EdgeInsets}[] = []
  const Probe = () => {
    results.push({required: useSafeArea(), optional: useOptionalSafeArea()})

    return null
  }
  const Screen = ({
    insets,
    frame,
  }: {
    insets: EdgeInsets
    frame: {x: number; y: number; width: number; height: number}
  }) => (
    <SafeAreaFrameContext.Provider value={frame}>
      <SafeAreaInsetsContext.Provider value={insets}>
        <Probe />
      </SafeAreaInsetsContext.Provider>
    </SafeAreaFrameContext.Provider>
  )

  return {results, Screen}
}

/**
 * A provider that starts 100 points down the window. Its frame never equals the screen's size, not
 * even when closed, so the screen-based correction would change the insets in every posture.
 */
const frameOf = (name: PostureName) => {
  const {width, height} = postures[name].window

  return {x: 0, y: 100, width, height: height - 100}
}

afterEach(async () => {
  await act(async () => resetPosture())
})

describe('useSafeArea on a Duo', () => {
  it.each(names)('returns the live insets in %s', async (name) => {
    setPosture(name)
    const {results, Screen} = createScreen()
    await renderAsync(<Screen insets={postures[name].insets} frame={frameOf(name)} />)

    expect(results.at(-1)).toEqual({
      required: postures[name].insets,
      optional: postures[name].insets,
    })
  })

  it('returns all four edges when closed', async () => {
    setPosture('closed')
    const {results, Screen} = createScreen()
    await renderAsync(<Screen insets={postures.closed.insets} frame={frameOf('closed')} />)

    expect(results.at(-1)?.required).toEqual({top: 0, right: 84, bottom: 34, left: 0})
  })

  it('follows a fold in a mounted component', async () => {
    setPosture('closed')
    const {results, Screen} = createScreen()
    const {rerenderAsync} = await renderAsync(
      <Screen insets={postures.closed.insets} frame={frameOf('closed')} />
    )

    await act(async () => setPosture('upright'))
    await rerenderAsync(<Screen insets={postures.upright.insets} frame={frameOf('upright')} />)

    expect(results.at(-1)).toEqual({
      required: postures.upright.insets,
      optional: postures.upright.insets,
    })
  })
})

describe('useSafeArea on other devices', () => {
  it('still corrects the first render from the frame and the screen', async () => {
    setPosture('plainPhone')
    const {results, Screen} = createScreen()
    const zero = {top: 0, right: 0, bottom: 0, left: 0}
    const {rerenderAsync} = await renderAsync(
      <Screen insets={zero} frame={{x: 0, y: 47, width: 390, height: 763}} />
    )
    const corrected = {top: 47, right: 0, bottom: 34, left: 0}
    expect(results.at(-1)).toEqual({required: corrected, optional: corrected})

    await rerenderAsync(
      <Screen insets={plainPhone.insets} frame={{x: 0, y: 0, ...plainPhone.window}} />
    )
    expect(results.at(-1)).toEqual({required: plainPhone.insets, optional: plainPhone.insets})
  })
})
