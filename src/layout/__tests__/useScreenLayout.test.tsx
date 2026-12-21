import React from 'react'

import {Dimensions, TurboModuleRegistry} from 'react-native'

import {layoutOf, plainPhone, postures, resetScreenStore} from '../__fixtures__/postures'
import {RottProvider} from '../../providers/RottProvider'
import {type NativeScreenState, type ScreenLayout} from '../screenLayout'
import {ScreenMetricsFeed} from '../ScreenMetricsFeed'
import {getScreenLayout, setNativeState, setWindowMetrics, subscribe} from '../screenStore'
import {useScreenLayout} from '../useScreenLayout'

import {act, renderAsync} from '@testing-library/react-native'

import {useSafeAreaInsets} from 'react-native-safe-area-context'

jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const zero = {top: 0, right: 0, bottom: 0, left: 0}
const initialWindow = Dimensions.get('window')
const initialScreen = Dimensions.get('screen')

/** Records every layout a subscriber renders with. */
const createProbe = () => {
  const layouts: ScreenLayout[] = []
  const Probe = () => {
    layouts.push(useScreenLayout())

    return null
  }

  return {layouts, Probe}
}

const setWindow = (window: {width: number; height: number}) =>
  Dimensions.set({window: {...initialWindow, ...window}, screen: initialScreen})

afterEach(async () => {
  await act(async () => {
    Dimensions.set({window: initialWindow, screen: initialScreen})
    resetScreenStore()
  })
})

describe('screen store', () => {
  it('gives the plain layout when the native module is missing', async () => {
    expect(TurboModuleRegistry.get('RottScreen') ?? null).toBeNull()

    const {layouts, Probe} = createProbe()
    await renderAsync(<Probe />)

    expect(layouts).toEqual([
      {
        isDuo: false,
        window: {width: initialWindow.width, height: initialWindow.height},
        insets: zero,
        sideBarEdge: null,
        statusReserve: 0,
        fold: null,
      },
    ])
  })

  it('reads the live window until window metrics are set', () => {
    setWindow({width: 500, height: 600})
    expect(getScreenLayout().window).toEqual({width: 500, height: 600})

    setWindowMetrics({window: plainPhone.window, insets: plainPhone.insets})
    expect(getScreenLayout().window).toEqual(plainPhone.window)
    expect(getScreenLayout().insets).toEqual(plainPhone.insets)
  })

  it('returns the same object while nothing changed', () => {
    const before = getScreenLayout()
    expect(getScreenLayout()).toBe(before)

    setNativeState(postures.halfOpen.native)
    const open = getScreenLayout()
    expect(open).not.toBe(before)

    setNativeState({
      ...postures.halfOpen.native!,
      fold: {...postures.halfOpen.native!.fold!},
    })
    expect(getScreenLayout()).toBe(open)
  })

  it('notifies subscribers only when the layout changed', () => {
    const listener = jest.fn()
    const unsubscribe = subscribe(listener)
    const {native, window, insets} = postures.openLeft

    setNativeState(native)
    setNativeState({...native!, fold: {...native!.fold!}})
    expect(listener).toHaveBeenCalledTimes(1)

    setWindowMetrics({window, insets})
    setWindowMetrics({window: {...window}, insets: {...insets}})
    expect(listener).toHaveBeenCalledTimes(2)
    expect(getScreenLayout()).toEqual(layoutOf('openLeft'))

    setNativeState(postures.halfOpen.native)
    expect(listener).toHaveBeenCalledTimes(3)

    unsubscribe()
    setNativeState(null)
    expect(listener).toHaveBeenCalledTimes(3)
  })
})

describe('native module', () => {
  type Handler = (state: unknown) => void

  /** Loads a fresh store against a stand-in for the native module. */
  const loadStore = (initial: unknown) => {
    let emit: Handler = () => {}
    let store!: typeof import('../screenStore')
    const module = {
      getState: jest.fn(() => initial),
      onScreenChange: jest.fn((handler: Handler) => {
        emit = handler

        return {remove() {}}
      }),
    }

    jest.isolateModules(() => {
      const registry = require('react-native').TurboModuleRegistry
      jest.spyOn(registry, 'get').mockReturnValue(module)
      store = require('../screenStore')
      expect(registry.get).toHaveBeenCalledWith('RottScreen')
    })

    return {store, emit: (state: NativeScreenState) => emit(state)}
  }

  it('has the initial state as soon as the store exists', () => {
    const {store} = loadStore(postures.closed.native)

    expect(store.getScreenLayout()).toMatchObject({
      isDuo: true,
      sideBarEdge: 'right',
      statusReserve: 174,
    })
  })

  it('follows the change event', () => {
    const {store, emit} = loadStore(null)
    expect(store.getScreenLayout().isDuo).toBe(false)

    emit(postures.halfOpen.native!)
    expect(store.getScreenLayout()).toMatchObject({
      isDuo: true,
      fold: {axis: 'vertical', active: true},
    })
  })

  it('treats an unknown side as no side bar', () => {
    const {store} = loadStore({...postures.closed.native, sideBarEdge: 'top'})

    expect(store.getScreenLayout().sideBarEdge).toBeNull()
  })
})

describe('useScreenLayout', () => {
  it('re-renders exactly once per native change', async () => {
    const {layouts, Probe} = createProbe()
    await renderAsync(<Probe />)
    expect(layouts).toHaveLength(1)

    await act(async () => setNativeState(postures.halfOpen.native))
    expect(layouts).toHaveLength(2)
    expect(layouts[1]).toMatchObject({isDuo: true, fold: {active: true}})

    await act(async () => setNativeState({...postures.halfOpen.native!}))
    expect(layouts).toHaveLength(2)
  })
})

describe('RottProvider', () => {
  const mockedInsets = jest.mocked(useSafeAreaInsets)

  afterEach(() => {
    mockedInsets.mockImplementation(() => zero)
  })

  it('feeds the window and the insets, and follows them', async () => {
    mockedInsets.mockImplementation(() => postures.closed.insets)
    setWindow(postures.closed.window)
    setNativeState(postures.closed.native)

    const {layouts, Probe} = createProbe()
    const {rerenderAsync} = await renderAsync(
      <RottProvider>
        <Probe />
      </RottProvider>
    )

    // The first render has the native state and the window; the insets arrive with the first feed.
    expect(layouts[0]).toEqual({...layoutOf('closed'), insets: zero})
    expect(layouts.at(-1)).toEqual(layoutOf('closed'))
    expect(layouts).toHaveLength(2)

    await act(async () => setWindow({width: 678, height: 466}))
    expect(getScreenLayout().window).toEqual({width: 678, height: 466})

    mockedInsets.mockImplementation(() => postures.closedLandscapeLeft.insets)
    await rerenderAsync(
      <RottProvider>
        <Probe />
      </RottProvider>
    )
    expect(getScreenLayout().insets).toEqual(postures.closedLandscapeLeft.insets)
  })

  it('adds nothing to the rendered tree', async () => {
    const {toJSON} = await renderAsync(<ScreenMetricsFeed />)

    expect(toJSON()).toBeNull()
  })
})
