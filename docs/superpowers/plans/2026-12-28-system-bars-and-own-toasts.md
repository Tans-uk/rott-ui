# System Bars and Own Toasts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`)
> syntax for tracking.

**Goal:** Release 0.20.0: the library sets the system bars and draws its toasts itself, and three
packages leave the peer dependencies.

**Architecture:** `SystemBars` renders React Native's `StatusBar` for the top bar and tells a small
Kotlin module (`RottSystemBars`) the colour of Android's bottom one. The toasts live in a plain store
with its own timers; outlets draw them, one in the app's window and one in every open modal, and the
last presented outlet wins. The cut-out flags come from the window's insets.

**Tech Stack:** React Native 0.81, TypeScript, ts-jest, Reanimated 4, Kotlin, React Native codegen.

**Spec:** `docs/superpowers/specs/2026-12-28-system-bars-and-own-toasts-design.md`

## Global Constraints

- Branch `feature/0-20-0`. One pull request, separate commits. No push without the maintainer.
- Gone at the end: `react-native-edge-to-edge`, `react-native-toast-notifications`,
  `react-native-device-info`. Peer dependencies: 12 entries. `examples/consumer-app-external` stays
  as it is.
- New public exports: `SystemBars`, `SystemBarsProps`, `SystemBarStyle`. Nothing else new. Internal
  files are imported by path; the `index.ts` of a feature and of `src/hooks` is public.
- `Notification`, `useNotification`, `NotificationProvider`, `NotificationComponent` keep their
  methods, parameters and return values. `ToasterNotificationProvider` goes.
- Toasts: at most 3 open, 3 seconds, 250 ms in and out, 20 points of slide, newest at the bottom.
- Write our own code from the rules here. Do not copy from the packages that go.
- Snapshots change in three ways only: the element of the old `SystemBars` goes (Task 2), the two
  empty containers the old toast package always drew go from nearly every component's snapshot (Task
  5), and a modal gains `onShow` (Task 6). Each task proves that nothing else changed.
- Existing tests keep their expectations unless a task names the change. A test file that mocks a
  package that goes is rewritten against the real code; each behaviour it checks stays checked.
- All code, comments, tests and docs in English; Turkish only in `tr-TR.json` and `docs/i18n/tr`. No
  names of apps that use the library.
- Conventional commits in English, body lines at most 100 characters, no attribution lines. Stage by
  path, never `git add -A`. No bare `git stash`.
- Jest only as `NODE_OPTIONS=--max-old-space-size=2048 yarn jest --maxWorkers=2
  --workerIdleMemoryLimit=1GB <paths>`, one run at a time on the machine. No single test over 1.5
  seconds here: CI is more than twice as slow and stops at 5.
- Before every native build run `df -h /`; stop and report below 5 GB free. One of these at a time: a
  Gradle build, an Xcode build, Jest, a simulator or emulator with Metro.
- Simulators: only `iPhone 18 Pro`, `iPhone 18 Pro Max`, `iPhone Duo` (27.3), `iPhone SE (3rd
  generation)` (18.6), `iPhone 17` (26.0), named by UDID. Never create, clone or download one. Put
  every changed emulator setting back.
- The gate for every task that touches `src`: its own tests, `yarn typecheck`, `yarn lint` (0
  errors), `yarn format:check`; with the example app touched also `yarn typecheck:examples` and its
  changed tests. The full suites run in Task 9.

## Review Focus

- A finger rests on a toast while a sheet opens or closes: the toast changes windows, and its time
  must go on. (Task 6)
- A toast is shown in the same tick in which the sheet is hidden, as after a saved form: it appears
  in the app's window. (Task 6)
- A pressable toast is tapped twice quickly: `onPress` runs once. (Task 5)
- An app renders React Native's own `StatusBar` on a screen with a `Container`: the last mounted of
  the two wins, and leaving gives the bar back. (Task 2)
- `SystemBars` mounts before Android has an activity: the colour is there when the app comes to the
  front. (Task 3)

---

### Task 1: The cut-out flags without `react-native-device-info`

**Files:**

- Create: `src/layout/cutOut.ts`, `src/layout/__tests__/cutOut.test.ts`,
  `src/contexts/__tests__/rottUiContext.test.ts`
- Modify: `src/contexts/rottUiContext.ts`, `src/models/deviceInfoModel.interface.ts`,
  `src/providers/RottProvider.tsx`, `src/features/Modal/components/ModalComponent.tsx`,
  `src/global.d.ts`, `jest.setup.ts`, `package.json`, `yarn.lock`; in `examples/consumer-app`:
  `package.json`, `babel.config.js`, `jest.setup.js`, `ios/Podfile.lock`
- Test: `src/features/Modal/__tests__/ModalHeaderCutOut.test.tsx`,
  `src/features/Modal/__tests__/ModalFullScreen.duo.test.tsx`,
  `src/layout/__fixtures__/unchangedFullScreen.{tsx,json}`

**Interfaces:**

- Consumes: `getScreenLayout().insets`, `subscribe`, `isDuo`, `setInsets` from
  `src/layout/screenStore.ts`. The store starts with the launch insets, so the first render is right.
- Produces, all in `src/layout/cutOut.ts` and internal:

```ts
export interface CutOut {hasNotch: boolean; hasDynamicIsland: boolean}
export const cutOutOf: (insets: EdgeInsets) => CutOut   // an iPhone's insets, nothing else
export const getCutOut: () => CutOut                    // this device, latched
export const useCutOut: () => CutOut                    // re-renders only when the answer changes
export const resetCutOut: () => void                    // for tests
```

**Decisions:** `getCutOut` on Android: `hasNotch` is `StatusBar.currentHeight > 24`. On an iPad and a
Duo both are false. An iPhone without a bottom inset has a home button, so its double-height call bar
(40) is no cut-out. `initialState` keeps its shape and takes its flags from `getCutOut()`;
`RottProvider` puts `useCutOut()` over it.

- [ ] **Step 1: Write the failing tests**

```ts
it.each([
  // top, side, bottom, hasNotch, hasDynamicIsland
  [20, 0, 0, false, false],
  [24, 0, 34, false, false],
  [40, 0, 0, false, false],
  [44, 0, 34, true, false],
  [50, 0, 34, true, false],
  [51, 0, 34, true, true],
  [59, 0, 34, true, true],
  [68, 0, 34, true, true],
  [0, 47, 21, true, false],
  [0, 62, 21, true, true],
])('top %d, side %d, bottom %d', (top, side, bottom, hasNotch, hasDynamicIsland) => {
  expect(cutOutOf({top, left: side, right: side, bottom})).toEqual({hasNotch, hasDynamicIsland})
})
```

  In the same file, through `setInsets` and `getCutOut`: `'stays true when the insets drop to 0'`,
  `'is false on an iPad'`, `'is false on a Duo'`, `'on Android follows the height of the status bar'`
  (24 false, 25 true, with iPhone insets set). In `rottUiContext.test.ts`: `deviceInfo` equals
  `{operatingSystemVersion: Platform.Version, apiLevel: -1}` on iOS and `{operatingSystemVersion:
  Platform.constants.Release, apiLevel: Platform.Version}` on Android, with no other key.

- [ ] **Step 2:** Run them. Expected: FAIL, the module is missing and `totalMemory` is there.
- [ ] **Step 3:** Implement `cutOut.ts`, the context and `RottProvider`. `src/theme` must not come to
  import `src/contexts`, or the two load each other.
- [ ] **Step 4: Change the header tests.** The phones are now made with `setInsets`, not by writing
  to `initialState`: `plain` top 20 bottom 0, `notch` top 47, `dynamicIsland` top 59, both bottom 34.
  Expected space above a full-screen header, in real pixels:

| Phone | `fullScreen` | `pageSheet`, `formSheet` | ordinary sheet |
|---|---|---|---|
| plain, iPad | `display.px(8)` | `display.px(8)` | `display.px(8)` |
| top 47 | `display.px(54)` | `display.px(54)` | 0 |
| top 59 | the larger of 59 and `display.px(54)` | `display.px(54)` | 0 |
| top 62 | the larger of 62 and `display.px(54)` | `display.px(54)` | 0 |

  The four tests about an inset that changes while the modal is open stay, for every phone with a
  cut-out. An Android phone with `hasNotch` follows the rows with a cut-out, with its own inset.
- [ ] **Step 5:** In `ModalComponent` replace `unknownCutOut` and the two flags in the header's
  padding by this table; `largestTop` stays. Run the Modal and layout tests. Expected: PASS, and in
  `unchangedFullScreen.json` only the header padding of `dynamicIsland` changes.
- [ ] **Step 6:** Remove the package from both `package.json` files, the mocks, the alias and
  `global.d.ts`; `yarn install`; `pod install` in `examples/consumer-app/ios`. Run the example app's
  `ButtonContract.test.tsx` and `App.test.tsx`. Expected: PASS.
- [ ] **Step 7:** Commit: `feat!: read the cut-out from the insets, without device-info`.

### Task 2: `SystemBars`, and `Container` on top of it

**Files:**

- Create: `src/specs/NativeRottSystemBars.ts`; `src/features/SystemBars/index.ts`,
  `models/systemBarsProps.ts`, `components/SystemBars.tsx`, `hooks/useNavigationBarStyle.ts`,
  `__tests__/SystemBars.test.tsx`; `src/utils/warnWithoutEdgeToEdge.ts`,
  `src/utils/__tests__/warnWithoutEdgeToEdge.test.ts`
- Modify: `src/features/index.ts`, `src/features/Container/components/Container.tsx`,
  `src/providers/RottProvider.tsx`, `src/__tests__/publicApi.test.ts`, `jest.setup.ts`,
  `package.json`, `yarn.lock`; the fixtures that hold the old element
  (`Container/__fixtures__/unchangedScreen.json`, `Header/__fixtures__/titleOnlyScreen.json`,
  `src/layout/__fixtures__/unchangedFullScreen.json`) and `ResultScreen.test.tsx.snap`; in
  `examples/consumer-app`: `package.json`, `babel.config.js`, `jest.setup.js` (comment), `src/ui/ScreenStatusBar.tsx`,
  `__tests__/themeTab.test.tsx`, `__tests__/timerSwitch.test.ts` (comment)
- Test: `Container.statusBar.test.tsx`, `Container.palette.test.tsx`

**Interfaces:**

- Produces: `SystemBars: FC<SystemBarsProps>` with the types in the spec's section 1. Internal:
  `useNavigationBarStyle(style: SystemBarStyle | undefined): void`,
  `warnWithoutEdgeToEdge(): void`, and the codegen spec with one method
  `setNavigationBarStyle(style: string): void`, looked up with `TurboModuleRegistry.get`.

**Decisions:** `SystemBars` renders `<StatusBar animated barStyle hidden />`, with `undefined` for what
was not given; React Native then takes the value from the one before. The hook keeps a list of mounted entries, does nothing on iOS, and tells the module once per
turn of the event loop, only when the value changed. With no entry that names a colour it sends
`'default'`, the system's own. It never calls `clearImmediate`: on Node 20 that breaks Jest's timers.

- [ ] **Step 1: Write the failing tests** for `SystemBars`, with `NativeRottSystemBars` mocked and
  `sent()` giving the module's calls after one `setImmediate`:

```tsx
it.each([
  [{style: 'light'}, 'light-content', undefined, 'light'],
  [{style: {statusBar: 'dark', navigationBar: 'light'}}, 'dark-content', undefined, 'light'],
  [{style: {statusBar: 'dark'}}, 'dark-content', undefined, 'default'],
  [{hidden: true}, undefined, true, 'default'],
  [{hidden: {statusBar: false}}, undefined, false, 'default'],
])('%j', async (props, barStyle, hidden, navigation) => {
  Platform.OS = 'android'
  const {UNSAFE_getByType} = await render(<SystemBars {...props} />)

  expect(UNSAFE_getByType(StatusBar).props).toMatchObject({animated: true, barStyle, hidden})
  expect(await lastSentOrDefault()).toBe(navigation)
})
```

  `lastSentOrDefault()` is the last value the module got, or `'default'` when it got none.

  Then, on Android, one test each: the last mounted wins; a value it leaves out comes from the one
  before; removing the first of two changes nothing; removing the last brings the first back;
  changing the props of the first of two changes nothing; two changes in one tick send one value; the
  module missing (`null`) throws nothing. On iOS: nothing is sent. With React Native's native status
  bar module spied on: a `StatusBar` of React Native mounted after a `Container` sets the bar, and
  unmounting it gives the `Container`'s values back; mounted before it, the `Container` wins.
- [ ] **Step 2: Write the failing tests** for the warning: with `isEdgeToEdge` `false` on Android it
  warns once for two calls; with `true`, with the constant missing, on iOS, and with `__DEV__` false
  it does not. The text, through `warnOnce('RottProvider', …)`:

> Edge to edge is off. Set edgeToEdgeEnabled=true in android/gradle.properties and rebuild the app.
> Without it the space beside the keyboard and at the bottom of the screen is measured wrong.

- [ ] **Step 3:** Run them. Expected: FAIL, the modules are missing.
- [ ] **Step 4:** Implement both. `RottProvider` calls the warning in an effect on mount.
- [ ] **Step 5:** `Container` renders `SystemBars` with the same two props. Its two tests mock
  `../../SystemBars` instead of the package and keep every expectation. In the fixtures and the
  snapshot only the element with `style` and `hidden.statusBar` goes. Add to `publicApi.test.ts`: `SystemBars` is a
  function; `useNavigationBarStyle` and `warnWithoutEdgeToEdge` are not exposed.
- [ ] **Step 6:** Example app: `ScreenStatusBar` imports from `@tansuk/rott-ui` and changes nothing
  else. `themeTab.test.tsx` reads what React Native's native status bar module was last told, and
  keeps its expectations. React Native sends only changes, so the helper has to remember the last
  value across tests.
- [ ] **Step 7:** Remove the package from both `package.json` files, the mock and the alias;
  `yarn install`. Run the tests of this task and the example app's `themeTab`, `navigation`,
  `timerSwitch`. Expected: PASS.
- [ ] **Step 8:** Commit: `feat!: set the system bars with a component of our own`.

### Task 3: The Android module, and edge to edge in the example app

**Files:**

- Create: `android/src/main/java/com/tansuk/rottui/RottSystemBarsModule.kt`
- Modify: `RottUIPackage.kt` in the same folder; `examples/consumer-app/android/gradle.properties`,
  `examples/consumer-app/README.md`

**Interfaces:**

- Consumes: the codegen spec of Task 2, generated as `NativeRottSystemBarsSpec`.
- Produces: the module `RottSystemBars`.

```kotlin
internal class RottSystemBarsModule(reactContext: ReactApplicationContext) :
    NativeRottSystemBarsSpec(reactContext), LifecycleEventListener {
  override fun setNavigationBarStyle(style: String)   // "light", "dark" or "default"
}
```

**Rules:**

- The style is kept before the activity is looked for, so without one nothing is lost: it is applied
  when the app next comes to the front.
- Applying, on the UI thread, on Android 8.1 (API 27) and later: transparent bar, from API 29
  `isNavigationBarContrastEnforced = false`, and `isAppearanceLightNavigationBars` true for `"dark"`,
  false for `"light"`, and for `"default"` true unless the system is in night mode. Below 27 nothing.
- On pause it notes the activity, whether its top bar is visible and which icons it has. On a resume
  with another activity it applies the bottom style and puts the top bar back as noted, hidden with
  `BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE`. An app's own `StatusBar` counts, because this reads what
  the window shows. On a resume with the same activity it only applies a style that was not applied.
- `invalidate` removes the listener.

The spec names "sent again for a new activity" under Jest. It happens in Kotlin here, so Step 4 checks
it instead.

- [ ] **Step 1: Pictures of today.** Build the example app's release APK from `e604c3f8` in a folder
  outside the repository. On the Android 15 emulator (`RottUI_API35`) take pictures of Home, Flows, a product, the
  library checks menu, an open sheet and a focused text field: with three buttons and with gestures,
  each in the light and the dark system theme.
  `adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton` (or `.gestural`),
  `adb shell cmd uimode night yes|no`.
- [ ] **Step 2:** Write the module, add it to the package, set `edgeToEdgeEnabled=true`. Build the
  release APK. Expected: it builds without a new dependency in `android/build.gradle`.
- [ ] **Step 3:** The same pictures. Expected: the colours of both bars equal those of Step 1 on every
  one. A difference is a defect, not a new look.
- [ ] **Step 4:** On the new build, for a screen with a hidden top bar and one with a visible one:

| Do | Expect |
|---|---|
| Home, wait, back into the app | Both bars as before |
| Turn the phone and back | The same |
| `settings put global always_finish_activities 1`, leave and return | Both bars as the screen asks |
| Change the font size in the system settings and return (new activity) | The same |
| Toggle night mode while the app is open | A screen that names a colour keeps it |
| A debug build with `edgeToEdgeEnabled=false` | One warning; with `true` none |

- [ ] **Step 5:** Put the emulator's settings back. Commit:
  `feat(android): colour the navigation bar for SystemBars`.

### Task 4: The toast store

**Files:**

- Create: `src/features/Notification/toasts/toastStore.ts`,
  `src/features/Notification/toasts/__tests__/toastStore.test.ts`

**Interfaces:**

- Consumes: `NotificationModel`.
- Produces (internal; no React in this file):

```ts
export const MAX_OPEN_TOASTS = 3
export const TOAST_DURATION_MS = 3000
export const TOAST_MOTION_MS = 250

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
  /** True once per toast: the first outlet that draws it plays the entrance. */
  takeEntrance(id: string): boolean
  /** Adds an outlet above the others; the function takes it away. */
  addOutlet(outlet: object): () => void
  getActiveOutlet(): object | null
  /** Drops every toast and timer. */
  clear(): void
}
export const createToastStore: () => ToastStore
```

**Decisions:** the store takes a closing toast out of the list 300 ms after it began to close, whoever
draws it, so an outlet that disappears cannot leave one behind. A toast's time runs while it is open,
no finger is on it, and it has no `onPress`, or the screen reader is known to be off, or touches are
blocked. Time that has passed is kept: `release` goes on with the rest.

- [ ] **Step 1: Write the failing tests** with fake timers. `add(n)` shows `n` plain toasts; `titles()`
  gives the open ones.

```ts
it('closes after 3 seconds and leaves the list after its motion', () => {
  store.show({title: 'a', variant: 'info'})
  jest.advanceTimersByTime(2999)
  expect(store.getToasts()).toMatchObject([{open: true}])
  jest.advanceTimersByTime(1)
  expect(store.getToasts()).toMatchObject([{open: false}])
  jest.advanceTimersByTime(300)
  expect(store.getToasts()).toEqual([])
})

it('closes the oldest when a fourth comes', () => {
  add(4)
  expect(titles()).toEqual(['2', '3', '4'])
})

it('does not count a closing toast', () => {
  const [first] = add(3)
  store.hide(first!)
  add(1)
  expect(titles()).toHaveLength(3)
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
```

  One test each: a waiting toast gets its 3 seconds when the reader goes off; a fourth closes a
  waiting one too; `hide` in the tick of `show`; `hide` twice and of an unknown id; `hideAll`; ids are
  unique; `takeEntrance` is true once; `getToasts` keeps its identity without a change; the last added
  outlet is active, and taking it or an earlier one away leaves the right one; after `clear` nothing
  fires and `jest.getTimerCount()` is 0.
- [ ] **Step 2:** Run them. Expected: FAIL, the module is missing.
- [ ] **Step 3:** Implement `createToastStore`.
- [ ] **Step 4:** Run them. Expected: PASS. Commit:
  `feat(notification): keep the toasts in a store of our own`.

### Task 5: Our own toasts in the app's window

**Files:**

- Create, in `src/features/Notification/toasts/`: `ToastStoreContext.ts`, `ToastOutlet.tsx`,
  `ToastItem.tsx`, `toastLook.ts`, `toastTop.ts`, `swipe.ts` and `__tests__` for the last three and
  for `ToastItem`
- Modify: `providers/NotificationProvider.tsx`, `providers/index.ts`,
  `components/NotificationComponent.tsx`, `README.md` in `src/features/Notification`;
  `jest.setup.ts`, `package.json`, `yarn.lock`; in `examples/consumer-app`: `package.json`,
  `babel.config.js`, `jest.setup.js` (the `warnOnce` mock goes)
- Delete: `providers/ToasterNotificationProvider.tsx`, `__tests__/ToasterOffset.test.tsx`
- Test: `NotificationProvider.test.tsx`, `NotificationSafeArea.test.tsx`,
  `Notification.duo.test.tsx`

**Interfaces:**

- Consumes: `createToastStore`, `Toast`, `ToastStore` (Task 4).
- Produces, all internal:

```ts
export const ToastStoreContext: Context<ToastStore | null>
/** Without `presented`: the app's own window. Nothing is drawn without a store above. */
export const ToastOutlet: FC<{presented?: boolean; inset?: number}>
export const toastLook: (variant: unknown) => {color: string; icon: IconKeys}
export const toastTop: (o: {os: string; inset: number; frameTop: number}) => number
export const swipeOutcome: (dx: number, dy: number) => 'left' | 'right' | 'up' | null
export const swipeOffset: (dx: number, dy: number) => {x: number; y: number}
```

**Decisions:**

- The provider creates one store, clears it on unmount, and reads `notifications` as
  `getToasts().length`. The outlet stands inside the view that blocks touches, after the children, as
  the old container did, with `zIndex` and `elevation` 999999.
- `ToastItem` moves with Reanimated and a `PanResponder`, as the sheets do. It claims the gesture after
  10 points. `onTouchStart` holds the toast; `onTouchEnd`, `onTouchCancel` and unmounting release it.
- A swiped toast leaves in its direction, any other fades and slides back 20 points. While it closes
  it takes no touches. With `useReduceMotion()`, read in the outlet, it only fades.
- `NotificationComponent` keeps its output when nothing new is passed.
- An outlet without toasts draws nothing. Its `inset` is `useOptionalSafeArea().top` unless given.

- [ ] **Step 1: Write the failing tests** of the three functions.

```ts
it.each([
  ['ios', 0, 0, 30], ['ios', 24, 0, 30], ['ios', 59, 0, 59],
  ['android', 0, 0, 30], ['android', 24, 0, 32], ['android', 52, 0, 60],
  ['ios', 20, 400, 430],
])('%s, inset %d, frame %d', (os, inset, frameTop, top) => {
  expect(toastTop({os, inset, frameTop})).toBe(top)
})

it.each([
  [51, 0, 'right'], [-51, 10, 'left'], [50, 0, null], [0, -31, 'up'], [0, -30, null],
  [0, 200, null], [40, -45, 'up'], [60, -40, 'right'],
])('%d, %d', (dx, dy, outcome) => expect(swipeOutcome(dx, dy)).toBe(outcome))

it.each([[30, -10, 30, 0], [5, -40, 0, -40], [0, 60, 0, 0]])('%d, %d', (dx, dy, x, y) =>
  expect(swipeOffset(dx, dy)).toEqual({x, y})
)
```

  `toastLook`: the four kinds give their `*-notification` colour with the fallback the current tests
  check, `success` with `check-fill` and the others with `information-circle`; `'primary'` gives
  `themeConfig.colors.primary` with `information-circle`; `'nope'`, `undefined` and `'toString'` give
  what `info` gives.
- [ ] **Step 2:** Rewrite `NotificationProvider.test.tsx` against real toasts. Kept: the app stays
  pressable; blocking and its release; blocking until the last one closes, also when one is hidden
  twice; `hideAll`; `onPress` runs and the toast closes; the colours. New: a toast from a first-mount
  effect is shown; a provider mounted again shows in the new one; the description and `onPress` of
  `variant: 'primary'` work; five calls show the last three, newest last; two taps in a row run
  `onPress` once; `useNotification().notifications` counts open and closing ones; nothing is logged
  when the tree unmounts with a toast on screen.
- [ ] **Step 3:** `ToastItem.test.tsx`, with `PanResponder.create` spied on as in
  `SelectInput.test.tsx`: a release at (60, 0), (-60, 0) and (0, -40) hides the toast, at (20, 0) and
  (0, 80) it stays; a touch start stops the time and a touch end lets it go on. Move the cases of
  `NotificationSafeArea` and `Notification.duo` to the drawn position of the toast; expected values
  are the ones they have.
- [ ] **Step 4:** Run all. Expected: FAIL.
- [ ] **Step 5:** Implement. Remove the package from both `package.json` files, the mocks and the alias;
  `yarn install`.
- [ ] **Step 6:** Run the Notification and layout tests and the example app's `pages`, `shop`,
  `account` and `DuoScenariosScreen` tests. Expected: PASS. Where an example test waits for the old
  container's frame, only the waiting may change.
- [ ] **Step 7: Snapshots.** Run the library suite once, also `yarn test:flashlist-v1`. Before updating
  anything, prove with a throwaway script over every changed snapshot and fixture: the old text without
  the two empty containers (the views with `zIndex: 999999` and what is in them) equals the new text.
  Expected: equal for every file; then update them.
- [ ] **Step 8:** Side by side on the Android emulator and the iPhone 18 Pro, a toast with a title and
  one with a description, still: position, size and colours equal those of `e604c3f8`.
- [ ] **Step 9:** Commit: `feat!: draw the toasts ourselves`.

### Task 6: Toasts above an open modal

**Files:**

- Modify: `src/features/Modal/components/ModalComponent.tsx`,
  `src/layout/__fixtures__/unchangedOverlays.json`, `unchangedFullScreen.json`
- Create: `src/features/Modal/__tests__/ModalToasts.test.tsx`

**Interfaces:**

- Consumes: `<ToastOutlet presented inset />` (Task 5).

**Decisions:** the outlet is the last child of React Native's `Modal`, outside what slides. It is
`presented` from `onShow` until `visible` turns false; an `onShow` the app passes still runs. `inset`
is `largestTop.current` where a full-screen modal fills the window, 0 in a `pageSheet` or `formSheet`,
and `top` otherwise. The fixtures gain an `onShow` on the modal element and nothing else.

- [ ] **Step 1: Write the failing tests.** `show(modal)` fires `onShow`; `drawnIn()` names the window
  that holds the toast.

| Test | Expect |
|---|---|
| a toast while a sheet is presented | drawn once, in the sheet's modal |
| the same for `AlertDialog`, `ActionMenu` and an open `SelectInput` | in their modal |
| a toast before `onShow` | in the page, then in the modal after it, without a second entrance |
| a sheet hidden while a toast is up | in the page at once, closing 3 seconds after it was shown |
| a toast shown in the tick of `Modal.hideModal` | in the page |
| a second modal above the first | in the second; when it goes, in the first |
| the first modal goes while the second stays | in the second |
| a finger on the toast while the modal is hidden | the toast still closes |
| a sheet with `sheetAnimation: 'slide-fade'` while it slides out | in the modal, then in the page |
| a full-screen modal with the insets at 0 behind it, 62 before | 62 from the top |
| a `pageSheet` | 30 from the top of the card |
| the sheet's own button while a toast is above it | still pressable |
| `ModalComponent` without a `NotificationProvider` | renders as before |

- [ ] **Step 2:** Run them. Expected: FAIL, every toast is in the page.
- [ ] **Step 3:** Implement. Run the Modal, AlertDialog, ActionMenu, Input and layout tests. Expected:
  PASS, and the two fixtures differ from before by `onShow` alone.
- [ ] **Step 4:** On the iPhone 18 Pro and the Android emulator: a toast shown from a button inside a
  sheet, a dialog, a full-screen modal and a select, and one that is up while each of them opens and
  closes. Expected: always readable, no jump, no flash of a second one, the sheet still scrolls and
  its fields still take text.
- [ ] **Step 5:** Commit: `feat(notification): show toasts above an open modal`.

### Task 7: Screen readers

**Files:**

- Modify: `src/features/Notification/providers/NotificationProvider.tsx`, `toasts/ToastItem.tsx`,
  `components/NotificationComponent.tsx`
- Create: `src/features/Notification/toasts/toastText.ts`,
  `src/features/Notification/__tests__/NotificationAccessibility.test.tsx`

**Interfaces:**

- Consumes: `store.setScreenReader`, `store.setTouchesBlocked`; `useScreenReaderEnabled(enabled)` from
  `src/features/Alert/hooks/useScreenReaderEnabled.ts`.
- Produces: `toastText(notification: NotificationModel): string`, title and description joined with
  `, `.

**Decisions:** the announcement is `AccessibilityInfo.announceForAccessibilityWithOptions(text, {queue:
true})`, as the phone field does it, made when `show` is called. The reader is asked only while a toast
with `onPress` is open. The card gets `accessible`, `accessibilityLabel` (the text),
`accessibilityRole: 'button'` only with `onPress`, and the action `{name: 'dismiss', label:
formatMessage('COMMON.CLOSE')}`.

- [ ] **Step 1: Write the failing tests:** announced once with `'Saved, All changes stored'`, and with
  `'Saved'` without a description; not again when the toast moves into a modal; found with
  `getByRole('button', {name: 'Saved'})` only with `onPress`; the action closes it and does not run
  `onPress`; its label is `Kapat` in Turkish; with the reader on, a toast with `onPress` is still there
  after 60 seconds and one without is gone after 3; `screenReaderChanged` to off starts its 3 seconds;
  with `blockTouchesWhileVisible` and the reader on it closes; with the reader never answering it stays
  and one without `onPress` closes.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement. Run the Notification and Modal tests. Expected: PASS;
  `unchangedOverlays.json` does not change.
- [ ] **Step 4:** On the emulator read the tree of a toast (`uiautomator dump`), on the simulator with
  `inspect`: the name, the role and the action are there, in the page and in a sheet.
- [ ] **Step 5:** Commit: `feat(notification): announce toasts and let pressable ones wait`.

### Task 8: Docs

**Files:** `README.md`, `DEPLOYMENT_GUIDE.md`, `examples/consumer-app/README.md`, `docs/sidebars.ts`;
in `docs/docs` and the same files in `docs/i18n/tr/docusaurus-plugin-content-docs/current`:
`guides/system-bars.md` (new), `guides/iphone-duo.md`, `getting-started/installation.md`,
`getting-started/configuration.md`, `components/container.md`, `components/notification.md`,
`components/modal.md`, `components/overview.md`, `release-notes.md`

- [ ] **Step 1:** The new page is a guide, because `SystemBars` draws nothing; the count of 33
  components stays. It has what the spec's section "Packages and docs" names, and a `description` of
  70 to 160 characters. The tab sample is the example app's `ScreenStatusBar`.
- [ ] **Step 2:** Change the other pages as that section lists. Check each statement against the code
  of Tasks 1 to 7, not against this plan. `notification.md` says: toasts stand above the library's own
  sheets, not above an app's own `Modal` or Android's date dialog; at most three; how to close one;
  what a screen reader user gets.
- [ ] **Step 3:** `## 0.20.0` in the release notes in the page's own order: breaking changes first,
  each with what to do (the spec's six steps), then added, changed (the header of a full-screen modal,
  the look of other variants), fixed. "Needs a device check" lists what was not checked.
- [ ] **Step 4:** `git grep -nE "edge-to-edge|toast-notifications|device-info|totalMemory|ToasterNotificationProvider"`
  outside `docs/superpowers`, `examples/consumer-app-external`, `AGENTS.md` and older release notes.
  Expected: only the 0.20.0 notes and the pages that tell an app to remove them.
- [ ] **Step 5:** Build the docs in both languages. Expected: no broken link. Commit:
  `docs: describe SystemBars, the new toasts and 0.20.0`.

### Task 9: The checks by hand and the version

**Files:** `package.json` (version), `examples/consumer-app/ios/Podfile.lock`

- [ ] **Step 1:** Full suites, one after the other: library, `yarn test:flashlist-v1`, example app; then
  `yarn typecheck`, `yarn typecheck:examples`, `yarn lint`, `yarn format:check`,
  `yarn install --immutable`, `yarn prepare`. The new and rewritten test files and the example app once
  more under Node 20. List tests over 1.5 seconds (`--json --outputFile`) and split them.
- [ ] **Step 2:** Version `0.20.0`, `pod install`, commit `chore(release): prepare 0.20.0`.
- [ ] **Step 3:** Release builds of the example app from this commit, on both platforms. The merged
  Android manifest has no `READ_CONTACTS`. Repeat Task 3, Steps 3 and 4, on Android, also with a sheet
  and the keyboard open.
- [ ] **Step 4:** Toasts on both platforms: the four variants, five in a row, each swipe and the way
  back, a tap; reduced motion on; before, during and after a sheet, a dialog, a full-screen modal and a
  select. On the iPhone Duo closed, open and folded while a toast is up. On the iPhone SE and the
  iPhone 17 one toast each, and the header of a full-screen modal.
- [ ] **Step 5:** The top bar on iOS in the example app (React Native 0.81.6, Xcode 27.3): does it change
  between Flows and Home? The same on the iPhone SE. Write what was seen into `system-bars.md` in both
  languages.
- [ ] **Step 6:** React Native 0.89.1, outside the repository, with Node 24: an empty app with the packed
  library and all its peers. Build on Android, then on iOS. Expected: both bars follow a `Container`,
  one toast shows in the page and one above a sheet. Delete the app.
- [ ] **Step 7:** `npm pack --dry-run`: the new Kotlin file is in, nothing from `android/build`.
- [ ] **Step 8:** Write the results, and what was not checked, into the text of the pull request.
