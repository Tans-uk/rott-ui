import type {TabViewModule} from '../utils/loadTabView'

type Loader = {
  loadTabView: () => TabViewModule | null
  warnTabViewMissing: () => void
}

const WARNING =
  'TabWidget: install react-native-tab-view (and react-native-pager-view) for swipeable pages. Falling back to plain tab switching.'

const isolated = (setup?: () => void): Loader => {
  let mod!: Loader
  jest.isolateModules(() => {
    setup?.()
    mod = require('../utils/loadTabView')
  })

  return mod
}

describe('loadTabView', () => {
  afterEach(() => {
    jest.dontMock('react-native-tab-view')
    jest.restoreAllMocks()
  })

  it('returns the module when installed', () => {
    const {loadTabView} = isolated()
    expect(loadTabView()?.TabView).toBeDefined()
  })

  it('returns null when the package cannot be resolved', () => {
    const {loadTabView} = isolated(() => {
      jest.doMock('react-native-tab-view', () => {
        throw new Error('missing')
      })
    })
    expect(loadTabView()).toBeNull()
  })

  it('warns once across calls', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const {warnTabViewMissing} = isolated()
    warnTabViewMissing()
    warnTabViewMissing()
    warnTabViewMissing()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(WARNING)
  })

  it('does not warn outside __DEV__', () => {
    const original = (global as any).__DEV__
    ;(global as any).__DEV__ = false
    try {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
      const {warnTabViewMissing} = isolated()
      warnTabViewMissing()
      expect(warn).not.toHaveBeenCalled()
    } finally {
      ;(global as any).__DEV__ = original
    }
  })
})
