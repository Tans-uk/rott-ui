import type {NotificationModel} from '../models'

export const MAX_OPEN_TOASTS = 3
export const TOAST_DURATION_MS = 3000
export const TOAST_MOTION_MS = 250

/** A little more than the motion, so that no toast goes while it is still moving. */
const LEAVE_AFTER_MS = TOAST_MOTION_MS + 50

export interface Toast {
  readonly id: string
  readonly notification: NotificationModel
  /** False once it is closing; it leaves the list when its motion is over. */
  readonly open: boolean
}

export interface ToastStore {
  show(notification: NotificationModel): string
  hide(id: string): void
  hideAll(): void
  /** Oldest first. The same array until something changes. */
  getToasts(): readonly Toast[]
  subscribe(listener: () => void): () => void
  /** A finger is on the toast: its time stands still. */
  hold(id: string): void
  release(id: string): void
  /** undefined: not known yet. */
  setScreenReader(on: boolean | undefined): void
  setTouchesBlocked(blocked: boolean): void
  /**
   * True once per toast: the first outlet that draws it plays the entrance. Never for a toast that
   * is closing already.
   */
  takeEntrance(id: string): boolean
  /** Adds an outlet above those with the same or a lower order (0); the function takes it away. */
  addOutlet(outlet: object, order?: number): () => void
  getActiveOutlet(): object | null
  /** Drops every toast and timer. */
  clear(): void
}

interface Entry {
  toast: Toast
  /** The time it had left when its clock last started or stopped. */
  timeLeft: number
  /** When its clock last started; null while its time stands still. */
  runningSince: number | null
  /** Closes the toast while it is open, takes it out of the list once it is closing. */
  timer: ReturnType<typeof setTimeout> | undefined
  held: boolean
  entranceTaken: boolean
}

interface OutletEntry {
  outlet: object
  order: number
}

/** Counts through all stores: an id kept from an earlier provider must not hide a later toast. */
let lastId = 0

export const createToastStore = (): ToastStore => {
  let entries: Entry[] = []
  let toasts: readonly Toast[] = []
  // Wrapped, so that a removal takes away its own addition and not a later one of the same outlet.
  let outlets: OutletEntry[] = []
  let screenReader: boolean | undefined
  let touchesBlocked = false
  const listeners = new Set<() => void>()

  const notify = () => listeners.forEach((listener) => listener())

  const publish = () => {
    toasts = entries.map(({toast}) => toast)
    notify()
  }

  const find = (id: string) => entries.find(({toast}) => toast.id === id)

  const startClosing = (entry: Entry) => {
    clearTimeout(entry.timer)
    entry.toast = {...entry.toast, open: false}
    entry.timer = setTimeout(() => {
      entries = entries.filter((other) => other !== entry)
      publish()
    }, LEAVE_AFTER_MS)
  }

  /** Closes those that are still open and tells about it once. */
  const close = (candidates: Entry[]) => {
    const open = candidates.filter(({toast}) => toast.open)
    if (open.length === 0) return

    open.forEach(startClosing)
    publish()
  }

  /** Without a known reader state a pressable toast waits: its user may need the time. */
  const mayRun = ({toast, held}: Entry) =>
    !held && (!toast.notification.onPress || screenReader === false || touchesBlocked)

  /** Starts or stops the clock of an open toast when what it depends on has changed. */
  const updateClock = (entry: Entry) => {
    if (!entry.toast.open || mayRun(entry) === (entry.runningSince !== null)) return

    if (entry.runningSince === null) {
      entry.runningSince = Date.now()
      entry.timer = setTimeout(() => close([entry]), entry.timeLeft)

      return
    }

    clearTimeout(entry.timer)
    // The device's clock can be set back meanwhile; that must not add time.
    const passed = Math.max(0, Date.now() - entry.runningSince)
    entry.timeLeft = Math.max(0, entry.timeLeft - passed)
    entry.runningSince = null
  }

  const setHeld = (id: string, held: boolean) => {
    const entry = find(id)
    if (!entry) return

    entry.held = held
    updateClock(entry)
  }

  const getActiveOutlet = () => outlets[outlets.length - 1]?.outlet ?? null

  const setOutlets = (next: OutletEntry[]) => {
    const before = getActiveOutlet()
    outlets = next
    if (getActiveOutlet() !== before) notify()
  }

  return {
    show: (notification) => {
      const entry: Entry = {
        toast: {id: `toast-${++lastId}`, notification, open: true},
        timeLeft: TOAST_DURATION_MS,
        runningSince: null,
        timer: undefined,
        held: false,
        entranceTaken: false,
      }

      entries = [...entries, entry]
      entries
        .filter(({toast}) => toast.open)
        .slice(0, -MAX_OPEN_TOASTS)
        .forEach(startClosing)
      updateClock(entry)
      publish()

      return entry.toast.id
    },
    hide: (id) => close(entries.filter(({toast}) => toast.id === id)),
    hideAll: () => close(entries),
    getToasts: () => toasts,
    subscribe: (listener) => {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    },
    hold: (id) => setHeld(id, true),
    release: (id) => setHeld(id, false),
    setScreenReader: (on) => {
      screenReader = on
      entries.forEach(updateClock)
    },
    setTouchesBlocked: (blocked) => {
      touchesBlocked = blocked
      entries.forEach(updateClock)
    },
    takeEntrance: (id) => {
      const entry = find(id)
      if (!entry?.toast.open || entry.entranceTaken) return false

      entry.entranceTaken = true

      return true
    },
    addOutlet: (outlet, order = 0) => {
      const added = {outlet, order}
      setOutlets([...outlets, added].sort((one, other) => one.order - other.order))

      return () => setOutlets(outlets.filter((other) => other !== added))
    },
    getActiveOutlet,
    clear: () => {
      if (entries.length === 0) return

      entries.forEach(({timer}) => clearTimeout(timer))
      entries = []
      publish()
    },
  }
}
