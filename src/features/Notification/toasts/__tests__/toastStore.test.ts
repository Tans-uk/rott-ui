import {createToastStore, type ToastStore} from '../toastStore'

let store: ToastStore
let added = 0

/** Shows `count` plain toasts, titled '1', '2' and so on through the whole test. */
const add = (count: number): string[] =>
  Array.from({length: count}, () => store.show({title: `${++added}`, variant: 'info'}))

const showPressable = (title = 'a'): string =>
  store.show({title, variant: 'info', onPress: () => {}})

const titles = () =>
  store
    .getToasts()
    .filter(({open}) => open)
    .map(({notification}) => notification.title)

beforeEach(() => {
  jest.useFakeTimers()
  store = createToastStore()
  added = 0
})

afterEach(() => {
  store.clear()
  jest.useRealTimers()
})

describe('the time of a toast', () => {
  it('closes after 3 seconds and leaves the list after its motion', () => {
    store.show({title: 'a', variant: 'info'})
    jest.advanceTimersByTime(2999)
    expect(store.getToasts()).toMatchObject([{open: true}])
    jest.advanceTimersByTime(1)
    expect(store.getToasts()).toMatchObject([{open: false}])
    jest.advanceTimersByTime(300)
    expect(store.getToasts()).toEqual([])
  })

  it('goes on with the rest of its time after a finger', () => {
    const id = store.show({title: 'a', variant: 'info'})
    jest.advanceTimersByTime(2000)
    store.hold(id)
    jest.advanceTimersByTime(10_000)
    store.release(id)
    jest.advanceTimersByTime(999)
    expect(titles()).toEqual(['a'])
    jest.advanceTimersByTime(1)
    expect(titles()).toEqual([])
  })

  it('adds up the time between several touches', () => {
    const id = store.show({title: 'a', variant: 'info'})
    jest.advanceTimersByTime(1000)
    store.hold(id)
    store.release(id)
    jest.advanceTimersByTime(1000)
    store.hold(id)
    jest.advanceTimersByTime(1000)
    store.release(id)
    jest.advanceTimersByTime(999)
    expect(titles()).toEqual(['a'])
    jest.advanceTimersByTime(1)
    expect(titles()).toEqual([])
  })

  it('stands still only for the toast under the finger', () => {
    const [first] = add(2)
    store.hold(first!)
    jest.advanceTimersByTime(3000)
    expect(titles()).toEqual(['1'])
  })

  it('does not start again when held twice or released without a finger', () => {
    const id = store.show({title: 'a', variant: 'info'})
    jest.advanceTimersByTime(1000)
    store.release(id)
    store.hold(id)
    store.hold(id)
    store.release(id)
    store.release(id)
    jest.advanceTimersByTime(2000)
    expect(titles()).toEqual([])
  })

  it('gets no longer when the clock of the device is set back', () => {
    const id = store.show({title: 'a', variant: 'info'})
    jest.setSystemTime(Date.now() - 3_600_000)
    store.hold(id)
    store.release(id)
    jest.advanceTimersByTime(3000)
    expect(titles()).toEqual([])
  })

  it.each([
    // onPress, screen reader, touches blocked, closes by itself
    [false, true, false, true],
    [false, undefined, false, true],
    [true, false, false, true],
    [true, true, false, false],
    [true, undefined, false, false],
    [true, true, true, true],
  ])('onPress %s, screen reader %s, blocked %s', (pressable, reader, blocked, closes) => {
    store.setScreenReader(reader)
    store.setTouchesBlocked(blocked)
    store.show({title: 'a', variant: 'info', onPress: pressable ? () => {} : undefined})
    jest.advanceTimersByTime(3000)
    expect(titles()).toEqual(closes ? [] : ['a'])
  })

  it('gives a waiting toast its 3 seconds when the screen reader goes off', () => {
    store.setScreenReader(true)
    showPressable()
    jest.advanceTimersByTime(60_000)
    store.setScreenReader(false)
    jest.advanceTimersByTime(2999)
    expect(titles()).toEqual(['a'])
    jest.advanceTimersByTime(1)
    expect(titles()).toEqual([])
  })

  it('gives a waiting toast its 3 seconds when touches become blocked', () => {
    store.setScreenReader(true)
    showPressable()
    jest.advanceTimersByTime(60_000)
    store.setTouchesBlocked(true)
    jest.advanceTimersByTime(2999)
    expect(titles()).toEqual(['a'])
    jest.advanceTimersByTime(1)
    expect(titles()).toEqual([])
  })

  it('keeps the time that has passed while the screen reader goes on and off', () => {
    store.setScreenReader(false)
    showPressable()
    jest.advanceTimersByTime(2000)
    store.setScreenReader(true)
    jest.advanceTimersByTime(60_000)
    expect(titles()).toEqual(['a'])
    store.setScreenReader(false)
    jest.advanceTimersByTime(999)
    expect(titles()).toEqual(['a'])
    jest.advanceTimersByTime(1)
    expect(titles()).toEqual([])
  })

  it('stands still under a finger when the screen reader goes off', () => {
    store.setScreenReader(true)
    const id = showPressable()
    store.hold(id)
    store.setScreenReader(false)
    jest.advanceTimersByTime(60_000)
    expect(titles()).toEqual(['a'])
    store.release(id)
    jest.advanceTimersByTime(3000)
    expect(titles()).toEqual([])
  })
})

describe('the limit', () => {
  it('closes the oldest when a fourth comes', () => {
    add(4)
    expect(titles()).toEqual(['2', '3', '4'])
  })

  it('closes a waiting one too when a fourth comes', () => {
    store.setScreenReader(true)
    showPressable('waiting')
    add(3)
    expect(titles()).toEqual(['1', '2', '3'])
  })

  it('does not count a closing toast', () => {
    const [first] = add(3)
    store.hide(first!)
    add(1)
    expect(titles()).toHaveLength(3)
  })

  it('keeps the oldest when a newer one is closing', () => {
    const [, second] = add(3)
    store.hide(second!)
    add(1)
    expect(titles()).toEqual(['1', '3', '4'])
  })
})

describe('closing', () => {
  it('hides a toast in the tick of show', () => {
    const [first] = add(2)
    store.hide(first!)
    expect(titles()).toEqual(['2'])
    jest.advanceTimersByTime(299)
    expect(store.getToasts()).toHaveLength(2)
    jest.advanceTimersByTime(1)
    expect(store.getToasts()).toMatchObject([{notification: {title: '2'}}])
  })

  it('does nothing when a toast is hidden twice or is unknown', () => {
    const [first] = add(2)
    store.hide(first!)
    jest.advanceTimersByTime(200)
    const before = store.getToasts()
    store.hide(first!)
    store.hide('unknown')
    expect(store.getToasts()).toBe(before)
    jest.advanceTimersByTime(100)
    expect(store.getToasts()).toHaveLength(1)
  })

  it('takes a toast out of the list although a finger is on it', () => {
    const [first] = add(1)
    store.hold(first!)
    store.hide(first!)
    store.release(first!)
    store.hold(first!)
    jest.advanceTimersByTime(300)
    expect(store.getToasts()).toEqual([])
    expect(jest.getTimerCount()).toBe(0)
  })

  it('leaves a closing toast alone when the screen reader goes on and off', () => {
    store.setScreenReader(false)
    store.hide(showPressable())
    store.setScreenReader(true)
    store.setScreenReader(false)
    expect(jest.getTimerCount()).toBe(1)
    jest.advanceTimersByTime(300)
    expect(store.getToasts()).toEqual([])
  })

  it('hides all toasts, a waiting and a held one too', () => {
    store.setScreenReader(true)
    showPressable()
    const [first] = add(2)
    store.hold(first!)
    store.hideAll()
    expect(titles()).toEqual([])
    expect(store.getToasts()).toHaveLength(3)
    jest.advanceTimersByTime(300)
    expect(store.getToasts()).toEqual([])
  })

  it('drops every toast and timer on clear', () => {
    const [first] = add(3)
    store.hide(first!)
    store.clear()
    expect(store.getToasts()).toEqual([])
    expect(jest.getTimerCount()).toBe(0)
    const listener = jest.fn()
    store.subscribe(listener)
    jest.advanceTimersByTime(10_000)
    expect(listener).not.toHaveBeenCalled()
  })

  it('shows toasts again after clear', () => {
    add(1)
    store.clear()
    add(1)
    expect(titles()).toEqual(['2'])
    jest.advanceTimersByTime(3000)
    expect(titles()).toEqual([])
  })
})

describe('what an outlet reads', () => {
  it('gives every toast an id of its own, in another store too', () => {
    const ids = add(5)
    jest.advanceTimersByTime(4000)
    ids.push(...add(2))
    store.clear()
    store = createToastStore()
    ids.push(...add(2))
    expect(new Set(ids).size).toBe(9)
  })

  it('names the entrance of a toast once', () => {
    const [first, second] = add(2)
    expect(store.takeEntrance(first!)).toBe(true)
    expect(store.takeEntrance(first!)).toBe(false)
    expect(store.takeEntrance(second!)).toBe(true)
    expect(store.takeEntrance('unknown')).toBe(false)
  })

  it('has no entrance for a toast that is closing before anything drew it', () => {
    const [id] = add(1)
    store.hide(id!)
    expect(store.takeEntrance(id!)).toBe(false)
  })

  it('keeps the list and its toasts until something changes', () => {
    const [first, second] = add(2)
    const before = store.getToasts()
    store.hold(first!)
    store.release(first!)
    store.takeEntrance(first!)
    store.setScreenReader(true)
    store.setTouchesBlocked(true)
    store.addOutlet({})
    expect(store.getToasts()).toBe(before)
    store.hide(second!)
    expect(store.getToasts()).not.toBe(before)
    expect(store.getToasts()[0]).toBe(before[0])
  })

  it('makes the last added outlet the active one', () => {
    const page = {}
    const sheet = {}
    const dialog = {}
    expect(store.getActiveOutlet()).toBeNull()
    const removePage = store.addOutlet(page)
    const removeSheet = store.addOutlet(sheet)
    const removeDialog = store.addOutlet(dialog)
    expect(store.getActiveOutlet()).toBe(dialog)
    removeSheet()
    expect(store.getActiveOutlet()).toBe(dialog)
    removeDialog()
    expect(store.getActiveOutlet()).toBe(page)
    removePage()
    expect(store.getActiveOutlet()).toBeNull()
  })

  it('keeps an outlet of a higher order above those that are added after it', () => {
    const sheet = {}
    const dialog = {}
    const removeDialog = store.addOutlet(dialog, 2)
    store.addOutlet(sheet, 1)
    expect(store.getActiveOutlet()).toBe(dialog)
    removeDialog()
    expect(store.getActiveOutlet()).toBe(sheet)
  })

  it('takes an outlet away only once, also when it came back since', () => {
    const page = {}
    const sheet = {}
    store.addOutlet(page)
    const removeSheet = store.addOutlet(sheet)
    removeSheet()
    store.addOutlet(sheet)
    removeSheet()
    expect(store.getActiveOutlet()).toBe(sheet)
  })

  it('keeps the outlets on clear', () => {
    const page = {}
    store.addOutlet(page)
    store.clear()
    expect(store.getActiveOutlet()).toBe(page)
  })
})

describe('subscribe', () => {
  it('tells about every change of the list, once each', () => {
    const listener = jest.fn()
    add(3)
    store.subscribe(listener)
    // The fourth and the closing of the first are one change.
    const [fourth] = add(1)
    expect(listener).toHaveBeenCalledTimes(1)
    store.hide(fourth!)
    expect(listener).toHaveBeenCalledTimes(2)
    store.hideAll()
    expect(listener).toHaveBeenCalledTimes(3)
    store.clear()
    expect(listener).toHaveBeenCalledTimes(4)
    add(1)
    jest.advanceTimersByTime(3000)
    expect(listener).toHaveBeenCalledTimes(6)
    jest.advanceTimersByTime(300)
    expect(listener).toHaveBeenCalledTimes(7)
  })

  it('tells about every change of the active outlet', () => {
    const listener = jest.fn()
    store.subscribe(listener)
    const removePage = store.addOutlet({})
    const removeSheet = store.addOutlet({})
    expect(listener).toHaveBeenCalledTimes(2)
    // The sheet stays the active one.
    removePage()
    expect(listener).toHaveBeenCalledTimes(2)
    removeSheet()
    removeSheet()
    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('says nothing when nothing changed', () => {
    const [first] = add(1)
    store.hide(first!)
    const listener = jest.fn()
    store.subscribe(listener)
    store.hide(first!)
    store.hide('unknown')
    store.hideAll()
    store.hold('unknown')
    store.release('unknown')
    store.setScreenReader(true)
    store.setTouchesBlocked(true)
    store.takeEntrance(first!)
    expect(listener).not.toHaveBeenCalled()
    store.clear()
    expect(listener).toHaveBeenCalledTimes(1)
    store.clear()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('has the new list ready when it tells, and stops when told to', () => {
    const seen: number[] = []
    const unsubscribe = store.subscribe(() => seen.push(store.getToasts().length))
    add(2)
    unsubscribe()
    add(1)
    expect(seen).toEqual([1, 2])
  })

  it('takes a show and a hide from inside a listener', () => {
    const seen: string[][] = []
    let answered = false
    store.subscribe(() => {
      if (answered) return

      answered = true
      const [first] = store.getToasts()
      add(1)
      store.hide(first!.id)
    })
    store.subscribe(() => seen.push(titles()))
    add(1)
    expect(titles()).toEqual(['2'])
    // Whoever is told last sees the end of it, not the state that the listener answered to.
    expect(seen.at(-1)).toEqual(['2'])
    jest.advanceTimersByTime(3300)
    expect(store.getToasts()).toEqual([])
    expect(jest.getTimerCount()).toBe(0)
  })
})
