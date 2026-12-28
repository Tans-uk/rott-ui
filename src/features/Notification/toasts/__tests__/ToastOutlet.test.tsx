import React from 'react'

import {View} from 'react-native'

import {act, render, screen, within} from '../../../../__tests__/utils/testUtils'
import {flat} from '../../../../layout/__fixtures__/overlays'
import {ToastOutlet} from '../ToastOutlet'
import {createToastStore, type ToastStore} from '../toastStore'
import {ToastStoreContext} from '../ToastStoreContext'

const TOAST = 'toast-test-id'
const OUTLET = 'toast-outlet-test-id'

let store: ToastStore

interface Windows {
  /** `presented` of the outlet in a first and a second modal; undefined: no such modal. */
  first?: boolean
  second?: boolean
  inset?: number
}

// One view around them all: Testing Library searches from the root it found first.
const tree = ({first, second, inset}: Windows = {}) => (
  <ToastStoreContext.Provider value={store}>
    <View>
      <View testID='page'>
        <ToastOutlet />
      </View>
      {first !== undefined && (
        <View testID='first'>
          <ToastOutlet presented={first} inset={inset} />
        </View>
      )}
      {second !== undefined && (
        <View testID='second'>
          <ToastOutlet presented={second} inset={inset} />
        </View>
      )}
    </View>
  </ToastStoreContext.Provider>
)

const mount = (windows?: Windows) => render(tree(windows), {wrapper: undefined})
const show = () => act(() => void store.show({title: 'Saved', variant: 'success'}))

/** The windows that draw the toast: one, or the user sees it twice or not at all. */
const drawnIn = () =>
  ['page', 'first', 'second'].filter((name) => {
    const window = screen.queryByTestId(name)

    return window && within(window).queryByTestId(TOAST)
  })

beforeEach(() => {
  store = createToastStore()
})

afterEach(async () => {
  await act(async () => store.clear())
})

describe('ToastOutlet', () => {
  it('draws nothing without toasts, and nothing without a provider above', async () => {
    await mount()
    expect(screen.queryByTestId(OUTLET)).toBeNull()

    await render(<ToastOutlet />, {wrapper: undefined})
    expect(screen.toJSON()).toBeNull()
  })

  it('draws in the page while no modal is presented', async () => {
    await mount({first: false})
    show()

    expect(drawnIn()).toEqual(['page'])
  })

  it('draws in the modal that was presented last, and in the one below when that goes', async () => {
    await mount({first: true})
    show()
    expect(drawnIn()).toEqual(['first'])

    await screen.rerenderAsync(tree({first: true, second: false}))
    expect(drawnIn()).toEqual(['first'])
    await screen.rerenderAsync(tree({first: true, second: true}))
    expect(drawnIn()).toEqual(['second'])
    await screen.rerenderAsync(tree({first: true, second: false}))
    expect(drawnIn()).toEqual(['first'])
    await screen.rerenderAsync(tree())
    expect(drawnIn()).toEqual(['page'])
  })

  it('plays no second entrance in the next window', async () => {
    await mount()
    show()
    expect(flat(screen.getByTestId(TOAST)).opacity).toBe(0)

    await screen.rerenderAsync(tree({first: true}))
    expect(drawnIn()).toEqual(['first'])
    expect(flat(screen.getByTestId(TOAST)).opacity).toBe(1)
  })

  it('stands below the inset it is given', async () => {
    await mount({first: true, inset: 62})
    show()

    expect(flat(screen.getByTestId(OUTLET)).top).toBe(62)
  })

  it('takes no touches itself, only its toasts do', async () => {
    await mount()
    show()

    expect(screen.getByTestId(OUTLET).props.pointerEvents).toBe('box-none')
    expect(screen.getByTestId(TOAST).props.pointerEvents).toBe('box-none')
  })
})
