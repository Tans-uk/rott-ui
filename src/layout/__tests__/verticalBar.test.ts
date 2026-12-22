/** What the store tells the native module about the system's vertical bar when it is imported. */
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

type SideBar = 'auto' | 'off'
type Store = typeof import('../screenStore')

/** Loads a fresh store with this rott.config, against a stand-in for the native module. */
const loadStore = (sideBar: SideBar, module: object | null) => {
  let store!: Store

  jest.isolateModules(() => {
    jest.doMock('rott.config', () => ({config: {layout: {sideBar}}}), {virtual: true})
    jest.spyOn(require('react-native').TurboModuleRegistry, 'get').mockReturnValue(module)
    store = require('../screenStore')
  })

  return store
}

const createModule = () => {
  const calls: string[] = []

  return {
    calls,
    getState: jest.fn(() => {
      calls.push('getState')

      return null
    }),
    onScreenChange: jest.fn(() => ({remove() {}})),
    setVerticalBarDisabled: jest.fn((disabled: boolean) => {
      calls.push(`setVerticalBarDisabled ${disabled}`)
    }),
  }
}

afterEach(() => jest.restoreAllMocks())

describe('importing the store', () => {
  it("turns the system's bar off for 'off', before it reads the state", () => {
    const module = createModule()
    loadStore('off', module)

    expect(module.calls).toEqual(['setVerticalBarDisabled true', 'getState'])
  })

  // Native remembers 'off' from the last run. A RottProvider may be about to ask for it again, and
  // turning the bar on in between would move the status area at every launch.
  it("leaves 'auto' to RottProvider, whose config is not known yet", () => {
    const module = createModule()
    loadStore('auto', module)

    expect(module.setVerticalBarDisabled).not.toHaveBeenCalled()
  })

  it('does not throw without the method, and still reads the state', () => {
    const module = {...createModule(), setVerticalBarDisabled: undefined}
    const store = loadStore('off', module)

    expect(module.getState).toHaveBeenCalledTimes(1)
    expect(() => store.setVerticalBarDisabled(false)).not.toThrow()
  })

  it('does not throw without the module', () => {
    const store = loadStore('off', null)

    expect(() => store.setVerticalBarDisabled(false)).not.toThrow()
  })
})

describe('setVerticalBarDisabled', () => {
  it('calls native only when the value changed', () => {
    const module = createModule()
    const {setVerticalBarDisabled} = loadStore('off', module)

    setVerticalBarDisabled(true)
    expect(module.setVerticalBarDisabled).toHaveBeenCalledTimes(1)

    setVerticalBarDisabled(false)
    setVerticalBarDisabled(false)
    expect(module.setVerticalBarDisabled.mock.calls).toEqual([[true], [false]])
  })

  it("passes on the first value also when it is 'enabled': native may remember another", () => {
    const module = createModule()
    loadStore('auto', module).setVerticalBarDisabled(false)

    expect(module.setVerticalBarDisabled.mock.calls).toEqual([[false]])
  })
})
