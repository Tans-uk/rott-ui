# iPhone Duo Support Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every Rott UI component fit iPhone Duo in all postures, without changing anything on other devices.

**Architecture:** A small native iOS module reports the device, the side-bar edge and the fold. One internal store combines that with the live window and insets, and is the only source of posture. `display`, `Container`, the overlays and the new `TwoPane` read from it; when it reports "not a Duo", every component renders today's tree.

**Tech Stack:** React Native (New Architecture), TurboModules and codegen, Swift/Objective-C++, Reanimated 4, Jest with React Native Testing Library, react-native-builder-bob.

**Spec:** `docs/superpowers/specs/2026-12-16-iphone-duo-design.md`. Read it with this plan, and the spike report `docs/superpowers/research/2026-12-iphone-duo-spike.md` (measured values, exact API names, and `2026-12-iphone-duo-spike.patch` with probe code that compiles against the 27.3 SDK).

## Global Constraints

- Branch `feature/iphone-duo` from `development`, after the Rottweiler identity change is merged. Version stays `0.18.0`; extend its release notes.
- Task 1 is done (2026-12-21). The maintainer's answers to its open points are in the spike report; the spec and this plan were corrected from it on the same day.
- Existing snapshots must not change. A changed snapshot means a missing `isDuo` or `sideBarEdge` condition: fix the code, never run `jest -u` on it.
- Live values only. The measured numbers appear in tests and fixtures, never in `src` code.
- Must build with Xcode 27.1 and later, and keep the compile-time guard that lets it build with Xcode 26. The Xcode 26 build itself is not checked for now (maintainer, 2026-12-21: not needed for now; Xcode 26 is not installed). New Architecture only. No native Android code.
- Touch targets at least 44 x 44.
- Repo content and commits in English, conventional commits, no AI attribution, no assistant or vendor name in branch names, no consumer or bank names. Repeat these rules in every subagent prompt.
- Every Jest run on the maintainer's Mac uses the limits, one run at a time: `NODE_OPTIONS=--max-old-space-size=2048 yarn jest --ci --maxWorkers=2 --workerIdleMemoryLimit=1GB <paths>`. Where a step below says `yarn jest`, it means this command. Never `yarn test`.
- E2E or device runs: only the screens named in the task.

## Review Focus

- The phone folds while a sheet is open and the keyboard is up: the sheet stays open and the text stays (Task 6).
- An app updates the JavaScript but does not rebuild: no crash, today's layout (Task 2).
- A stack navigator keeps two screens mounted, each with its own `Header`: each side bar shows only its own buttons (Task 5).
- A screen conditionally shows `BottomMenu`: its items leave the side bar when it unmounts (Task 5).
- `TwoPane` is folded while `second` is visible and scrolled: reopening shows the same position (Task 7).

## Files

| File | Responsibility |
|---|---|
| `src/specs/NativeRottScreen.ts` | Codegen spec of the native module |
| `ios/RottScreen.{h,mm}`, `ios/RottScreenObserver.swift`, `RottUI.podspec` | Reads the system values, emits changes |
| `src/layout/screenLayout.ts` | Pure function: raw values in, `ScreenLayout` out |
| `src/layout/screenStore.ts` | Holds the current `ScreenLayout`, notifies subscribers |
| `src/layout/useScreenLayout.ts` | Hook over the store |
| `src/layout/overlayFrame.ts` | Pure function: the area an overlay may use |
| `src/layout/__fixtures__/postures.ts` | The spec's table as test data |
| `src/features/Container/components/SideBar.tsx`, `.../contexts/sideBarContext.ts` | Draws the bar; registration of items |
| `src/features/TwoPane/` | The new component |

---

### Task 1: Spike on the Duo simulator (throwaway)

**Done on 2026-12-21** with macOS 27.3 and Xcode 27.3. Report: `docs/superpowers/research/2026-12-iphone-duo-spike.md`. Step 5 (Xcode 26) was not done; see Global Constraints. The steps below are kept as the record of what was asked.

**Files:** none kept. Work on branch `spike/iphone-duo`, never merged. Create the report `docs/superpowers/research/2026-12-iphone-duo-spike.md`.

- [ ] **Step 1: Build `examples/consumer-app` with Xcode 27.1** and run it on the iPhone Duo simulator. Record the React Native version that works. If 0.80/0.81 fails, record the error and the lowest version that builds.
- [ ] **Step 2: Log `useWindowDimensions` and `useSafeAreaInsets`** while moving through closed, open (both landscape directions), upright, half open and back. Record each value next to the spec's table, and whether the JavaScript state survives.
- [ ] **Step 3: Read `UIView.reservedRegions(kind:options:)` and the vertical-bar edge** from a view in the main window, re-reading in `layoutSubviews` and on scene activation. Record the exact signatures, which value identifies the device synchronously at launch, and whether the values are right on the first callback after folding.
- [ ] **Step 4: Open a native `Modal`** and repeat Step 2 inside it.
- [ ] **Step 5: Build the same code with Xcode 26** using the compile-time guard found in Step 3. Record the guard.
- [ ] **Step 6: Write the report:** one yes or no per question in the spec's "Order of work", the evidence, and options for every no. Stop and hand it to the maintainer.

### Task 2: Screen layout model and store

**Files:**
- Create: `src/layout/screenLayout.ts`, `src/layout/screenStore.ts`, `src/layout/useScreenLayout.ts`, `src/layout/__fixtures__/postures.ts`, `src/specs/NativeRottScreen.ts`
- Modify: `src/providers/RottProvider.tsx` (mount the part that feeds window and insets), `jest.setup.ts`
- Test: `src/layout/__tests__/{screenLayout.test.ts,useScreenLayout.test.tsx}`

**Interfaces:**
- Produces, all internal (not exported from `src/index.tsx`):

```ts
type NativeScreenState = {
  isDuo: boolean                         // sticky: never goes back to false in one run
  sideBarEdge: 'left' | 'right' | null   // the physical side, worked out natively
  statusReserve: number
  statusReserveBottom: number
  fold: {x: number; y: number; width: number; height: number; active: boolean} | null  // the division region; active while half open
}
toScreenLayout(native: NativeScreenState | null, window: Size, insets: EdgeInsets): ScreenLayout  // type in the spec
getScreenLayout(): ScreenLayout          // synchronous, for non-hook code such as display.ts
setNativeState(state: NativeScreenState | null): void   // used by the module bridge and by tests
useScreenLayout(): ScreenLayout          // useSyncExternalStore
isOpen(layout: ScreenLayout): boolean    // the window spans the fold: fold is not null and lies inside the window, not at its edge
postures: Record<'closed' | 'closedLandscapeLeft' | 'closedLandscapeRight' | 'openLeft' | 'openRight' | 'upright' | 'halfOpen' | 'splitLeft' | 'splitRight', {native; window; insets}>  // values from the spec's table
```

Fixture values for `postures` (points; insets as top, right, bottom, left; fold as x, y, width, height). `native.isDuo` is true in all of them.

`statusReserveBottom` is 0 except where the table says otherwise.

| Posture | window | insets | sideBarEdge | statusReserve | fold |
|---|---|---|---|---|---|
| `closed` | 466 × 678 | 0, 84, 34, 0 | right | 174 | null |
| `closedLandscapeLeft` | 678 × 466 | 0, 0, 34, 84 | left | 82 | null |
| `closedLandscapeRight` | 678 × 466 | 0, 84, 34, 0 | right | 0, and `statusReserveBottom` 82 | null |
| `openLeft`, `openRight` | 951 × 669 | 0, 84, 34, 0 | right | 124 | 455.5, 0, 40, 669, not active |
| `halfOpen` | 951 × 669 | 0, 84, 34, 0 | right | 124 | 455.5, 0, 40, 669, active |
| `upright` | 669 × 951 | 82, 0, 34, 0 | null | 0 | 0, 455.5, 669, 40, not active |
| `splitLeft` | 469 × 669 | 0, 0, 34, 0 | left | 0 | 455.5, 0, 13.5, 669, not active |
| `splitRight` | 469 × 669 | 0, 84, 34, 0 | right | 124 | 0, 0, 13.5, 669, not active |

Also export `plainPhone`: no native state (null), window 390 × 844, insets 47, 0, 34, 0.

- [ ] **Step 1: Write the failing tests**

```ts
expect(toScreenLayout(null, {width: 390, height: 844}, zero)).toMatchObject({isDuo: false, sideBarEdge: null, fold: null})
expect(layoutOf('closed').sideBarEdge).toBe('right')
expect(layoutOf('closedLandscapeLeft').sideBarEdge).toBe('left')
expect(layoutOf('openLeft').sideBarEdge).toBe('right')
expect(layoutOf('openRight').sideBarEdge).toBe('right')   // measured: the strip does not change sides
expect(layoutOf('upright').sideBarEdge).toBeNull()
expect(layoutOf('upright').isDuo).toBe(true)
expect(layoutOf('closed').fold).toBeNull()
expect(layoutOf('openLeft').fold).toEqual({axis: 'vertical', start: 455.5, end: 495.5, active: false})
expect(layoutOf('halfOpen').fold).toEqual({axis: 'vertical', start: 455.5, end: 495.5, active: true})
expect(layoutOf('upright').fold).toEqual({axis: 'horizontal', start: 455.5, end: 495.5, active: false})
expect(isOpen(layoutOf('openLeft'))).toBe(true); expect(isOpen(layoutOf('upright'))).toBe(true)
expect(isOpen(layoutOf('closed'))).toBe(false)
expect(isOpen(layoutOf('splitLeft'))).toBe(false); expect(isOpen(layoutOf('splitRight'))).toBe(false)  // the fold is at the window's edge
expect(layoutOf('splitLeft').sideBarEdge).toBe('left')
expect(layoutOf('splitLeft').insets.left).toBe(0)          // no strip is reserved for the left app
expect(layoutOf('splitRight').sideBarEdge).toBe('right')
// module missing: TurboModuleRegistry.get returns null -> useScreenLayout gives the plain layout, no throw
// setNativeState(...) re-renders a component using useScreenLayout exactly once
```

- [ ] **Step 2: Run** the new tests (`NODE_OPTIONS=--max-old-space-size=2048 yarn jest --ci --maxWorkers=2 --workerIdleMemoryLimit=1GB src/layout`) and confirm the modules are missing.
- [ ] **Step 3: Implement.** Load the module with `TurboModuleRegistry.get`, never `getEnforcing`. Read its initial state synchronously when the store is created.
- [ ] **Step 4: Run** the new tests, then the whole suite once with the same limits, and confirm no snapshot changed (`git diff --stat -- '*.snap'` is empty).
- [ ] **Step 5: Commit** `feat(layout): add an internal screen layout store`

### Task 3: Native iOS module

**Files:**
- Create: `RottUI.podspec`, `ios/RottScreen.h`, `ios/RottScreen.mm`, and `ios/RottScreenObserver.swift` only if Swift is used (Objective-C++ alone is fine; the builder chooses)
- Modify: `package.json` (`codegenConfig`; check that `files` already covers `ios` and the podspec), `src/layout/screenStore.ts` (a module that throws or lacks a method leaves the native state null), and in the example app, which must first start when built with Xcode 27 and must link the library's pod: `examples/consumer-app/ios/UIExample/AppDelegate.swift`, `Info.plist`, `ios/Podfile`, `ios/Podfile.lock`, and whatever autolinking and codegen need to find a library that is a workspace next to the app, not a package in `node_modules`

**Interfaces:**
- Consumes: `src/specs/NativeRottScreen.ts` from Task 2, and from the spike report: `UIView.reservedRegions(kind: .occlusion / .division, options: [.includeInactive])`, `UITraitCollection.verticalBarEdge` with `registerForTraitChanges(UITraitCollection.systemTraitsAffectingVerticalBarEdge)`, the size classes, and the guard (`#if __IPHONE_OS_VERSION_MAX_ALLOWED >= 270100` around the code, `if #available(iOS 27.1, *)` inside). No hinge interaction, no model identifier, no private API
- Produces: `getState(): NativeScreenState` (synchronous) and the event `onScreenChange` with the same shape

- [ ] **Step 0: Make the example app start when built with Xcode 27**: the UIScene life cycle and the pod deployment targets, as in the spike's patch but without its probe code. Commit on its own: `fix(example): adopt the scene life cycle and raise pod deployment targets for Xcode 27`.
- [ ] **Step 1: Implement** the module.
  - `isDuo`: idiom phone and (`verticalBarEdge` is not unspecified, or horizontal and vertical size class are both regular), read from the key window scene's traits; once true it stays true. It must be right the first time JavaScript asks, which is before the first layout pass with regions in a Release build (measured), so `getState()` reads the traits itself on the main thread when it has no value yet (the way React Native's own device-info module reads on the main queue), and never waits for regions or a callback.
  - `sideBarEdge`: `leading`/`trailing` turned into left/right with the layout direction.
  - `statusReserve` and `fold`: an invisible observer view in the app's main window reads the regions in `layoutSubviews` (UIKit calls it again when they change). `statusReserve` is the height of the active occlusion region that touches the top of the strip, `statusReserveBottom` that of one touching its bottom (measured: closed, landscape, strip on the right); `fold` is the division region, with `active` = `isActive`.
  - Emit one settled value per change: while the window moves between the screens, turns, or enters Split View, several passes report mixed old and new values (measured up to about 60 ms apart; a 50 ms wait let mixed values through). Emit only when a value changed.
  - Without the 27.1 SDK or below iOS 27.1 it returns `isDuo: false` and adds no view.
- [ ] **Step 2: On an ordinary iPhone simulator with iOS 27.3** (the "iPhone 18 Pro (27.3)" simulator), portrait and landscape. Expected: `getState().isDuo` is `false`, `sideBarEdge` null, `fold` null, and no event is sent. (The Xcode 26 build is not checked for now; keep the guard.)
- [ ] **Step 3: On the Duo simulator** (Xcode 27.3), as a Release build as well as Debug. Expected: values match the spec's table in closed (portrait and both landscape directions), openLeft, openRight, upright, halfOpen and both sides of Split View, and `isDuo` is already true at the first `getState()` after a cold start in each of closed, open sideways, open upright and half open.
- [ ] **Step 4: Check the package.** `npm pack --dry-run` lists the podspec and `ios/` sources. (Installing the tarball in a new app is part of the release check, not of this task.) The example app still builds for Android (`assembleDebug`), where the module is simply absent.
- [ ] **Step 5: Commit** `feat(ios): report fold and side-bar edge from a native module`

### Task 4: Sizes

**Files:**
- Modify: `src/utils/display.ts`, `src/utils/fontSizeNormalizer.ts`, `src/hooks/useSafeArea.ts`
- Test: `src/utils/__tests__/display.duo.test.ts` (create), `src/hooks/__tests__/useSafeArea.duo.test.tsx` (create)

**Interfaces:**
- Consumes: `getScreenLayout()`, `postures`
- Produces: the same `display` API, with Duo values

- [ ] **Step 1: Write the failing tests**

```ts
it.each(['closed', 'openLeft', 'upright', 'halfOpen'])('keeps control sizes in %s', (p) => {
  usePosture(p)
  expect(display.px(56)).toBe(56)
  expect(display.heightPixel(16)).toBe(16)
})
// follows the live window
usePosture('closed');   expect(display.setWidthDevice(100)).toBe(466)
usePosture('openLeft'); expect(display.setWidthDevice(100)).toBe(951)
// referenceDevice 430 x 932: display.px(43) -> Math.round(43 * 390 / 430) === 39 in every posture
// not a Duo: changing Dimensions after import changes nothing (today's behaviour)
// fontSizeNormalizer('md') is the normal value in every posture
// useSafeArea returns {top: 0, right: 84, bottom: 34, left: 0} when closed
```

- [ ] **Step 2: Run** `yarn jest duo` and confirm they fail.
- [ ] **Step 3: Implement.** Keep the module-level `width` and `height` for other devices and choose between them and the store at call time.
- [ ] **Step 4: Run** `yarn jest`. Expected: green, no snapshot changed.
- [ ] **Step 5: Commit** `feat(display): keep normal control sizes on iPhone Duo`

### Task 5: Side bar

**Files:**
- Create: `src/features/Container/components/SideBar.tsx`, `src/features/Container/contexts/sideBarContext.ts`, `src/features/Container/__tests__/SideBar.test.tsx`, `src/theme/mergeLayout.ts`, `src/theme/userLayout.ts`
- Modify: `Container.tsx`, `Header.tsx`, `BottomMenu.tsx`, `BottomMenuItem.tsx`, `Content.tsx`, `src/models/themeConfig.interface.ts`, `src/providers/{defaultThemeConfig.ts,RottProvider.tsx}`, `src/theme/theme.ts`

**Interfaces:**
- Consumes: `useScreenLayout()`
- Produces: `ThemeConfig.layout?: {sideBar?: 'auto' | 'off'}`, default `{sideBar: 'auto'}`, merged like `modal` (`mergeModal.ts` and `userModal.ts` are the pattern)
- Produces: `useSideBarHost(): {edge: 'left' | 'right'; register(slot: 'headerLeft' | 'headerRight' | 'menu', items: SideBarItem[], background?: string): () => void} | null`. It is null when bars are horizontal, outside a `Container`, and inside an overlay

- [ ] **Step 1: Write the failing tests** (posture `closed` unless stated)

```tsx
// Container > Header back title + BottomMenu with 3 items
// - order of buttons by testID: header-left, menu 0, menu 1, menu 2; title is rendered outside the side bar
// - side bar width 84, first button below 174
// - posture 'closedLandscapeRight': the last menu item ends 82 above the bottom of the bar
// - every button has a measured or styled height and width >= 44
// - pressing the back button calls goBackFunction once; pressing a menu item calls its onPress
// posture 'upright' and 'not a Duo': no element with testID 'side-bar'; toJSON() equals the tree without this change
// Header with leftElement: the element stays in the top row
// Header with only back: the top row is not rendered
// BottomMenu with 9 items: 'More' is last and opens ActionMenu with the items that did not fit; header buttons stay
// two Containers mounted: each side bar holds only its own items
// BottomMenu unmounts: its items leave the bar
// Header outside a Container, and config layout.sideBar 'off': horizontal; with 'off' the content still ends 84 before the edge
// Content hasBottomMenu: no 88 bottom padding while the menu is in the bar
// posture 'closedLandscapeLeft' and 'splitLeft': the bar is on the left; 'openRight': on the right; I18nManager.isRTL does not change the side
// posture 'splitLeft' (no inset on the left): the bar is as wide as the strip last seen in this run, 84 when none was seen; the first button is at the top (no status reserve)
```

- [ ] **Step 2: Run** `yarn jest Container Header BottomMenu Content` and confirm the new tests fail.
- [ ] **Step 3: Implement.** Register in `useLayoutEffect`, so the bar is complete before the first paint. `Container` adds the row layout and `SideBar` only while `edge` is set. Set a null host inside `ModalComponent`, `AlertDialogComponent` and `ActionMenuComponent`.
- [ ] **Step 4: Run** `yarn jest && yarn typecheck`. Expected: green, no existing snapshot changed.
- [ ] **Step 5: Check on the Duo simulator** with the example app's sign-in screen: closed, openLeft, openRight, upright. No item pops in when a screen opens.
- [ ] **Step 6: Commit** `feat(container): move bars to the side on iPhone Duo`

### Task 6: Sheets, dialogs, menus and toasts

**Files:**
- Create: `src/layout/overlayFrame.ts`, `src/layout/__tests__/overlayFrame.test.ts`
- Modify: `ModalComponent.tsx`, `SheetMotion.tsx`, `AlertDialogComponent.tsx`, `ActionMenuComponent.tsx`, `ActionMenuHeaderComponent.tsx`, `ToasterNotificationProvider.tsx`, `NotificationComponent.tsx`, `ToggleInput.tsx`, `modalHeightPercentageNormalizer.ts`
- Test: new `*.duo.test.tsx` next to each component's tests

**Interfaces:**
- Consumes: `useScreenLayout()`, `isOpen()`
- Produces: `overlayFrame(layout: ScreenLayout): {left: number; top: number; width: number; height: number} | null`; null means "use the whole window as today"

- [ ] **Step 1: Write the failing tests**

```ts
expect(overlayFrame(plainPhone)).toBeNull()
expect(overlayFrame(layoutOf('closed'))).toEqual({left: 0, top: 0, width: 382, height: 678})
expect(overlayFrame(layoutOf('openLeft'))).toEqual({left: 475.5, top: 0, width: 391.5, height: 669})
expect(overlayFrame(layoutOf('halfOpen'))).toEqual({left: 495.5, top: 0, width: 371.5, height: 669})
expect(overlayFrame(layoutOf('openRight'))).toEqual({left: 475.5, top: 0, width: 391.5, height: 669})   // the strip stays on the right
expect(overlayFrame(layoutOf('closedLandscapeLeft'))).toEqual({left: 84, top: 0, width: 594, height: 466})
expect(overlayFrame(layoutOf('splitRight'))).toEqual({left: 0, top: 0, width: 385, height: 669})
expect(overlayFrame(layoutOf('splitLeft'))).toEqual({left: 84, top: 0, width: 385, height: 669})
// split, half open: the frame also keeps clear of the division region at the window's inner edge
expect(overlayFrame(layoutOf('upright'))).toEqual({left: 0, top: 475.5, width: 669, height: 475.5})
```

```tsx
// Modal, AlertDialog (dialog and sheet), ActionMenu, SelectInput sheet and a toast, posture 'halfOpen':
// - the card's left edge >= 495.5 and its right edge <= 867
// - the scrim covers 951 x 669
// Modal height={50}: half of the frame's height; fullScreen: the whole window
// posture changes openLeft -> closed while a Modal holding an Input with text is open: same Modal, same text, frame width 382
// ActionMenu, posture 'halfOpen': width <= 371.5; not a Duo: width 342
```

- [ ] **Step 2: Run** `yarn jest duo` and confirm they fail.
- [ ] **Step 3: Implement.** Wrap the toast container in a positioned view with `pointerEvents='box-none'`; do not replace the toast library. Only wrap when the frame is not null.
- [ ] **Step 4: Run** `yarn jest`. Expected: green, no existing snapshot changed.
- [ ] **Step 5: Check on the Duo simulator:** open a sheet with an `Input`, type, then fold and unfold with the keyboard up. Show a toast half open.
- [ ] **Step 6: Commit** `feat(modal): keep overlays on one side of the fold`

### Task 7: TwoPane

**Files:**
- Create: `src/features/TwoPane/{index.ts,components/TwoPane.tsx,models/twoPaneProps.ts,utils/paneLayout.ts,__tests__/TwoPane.test.tsx}`
- Modify: `src/features/index.ts`, `src/__tests__/publicApi.test.ts`

**Interfaces:**
- Consumes: `useScreenLayout()`, `useSideBarHost()`
- Produces, public:

```ts
interface TwoPaneProps {
  first: ReactNode
  second?: ReactNode
  /** One pane only: shows `second` instead of `first`. Ignored while both are visible. */
  showSecond?: boolean
  onBack?: () => void
  testID?: string
}
```

- [ ] **Step 1: Write the failing tests**

```tsx
// openLeft: both visible, first is 475.5 wide, second 391.5
// halfOpen: the same widths; inner padding is 20 larger on each side of the fold than when open
// upright: stacked, the boundary at y 475.5
// closed, showSecond false -> first only; true -> second only, and the side bar shows Back; pressing it calls onBack once
// open, showSecond true: no Back
// a counter inside `first` keeps its value after showSecond true -> false, and after closed -> open -> closed
// second undefined: first fills the area in every posture
// 390 x 844 phone: one pane; Back is the Container Header's left button, or testID 'two-pane-back' without a Header
// 1024 x 768 tablet: side by side; 844 x 390 landscape phone: one pane; splitLeft and splitRight (469 wide): one pane, Back in the side bar
// Android hardware back with showSecond true calls onBack and is consumed; with false it is not consumed
```

- [ ] **Step 2: Run** `yarn jest TwoPane` and confirm it fails because the component is missing.
- [ ] **Step 3: Implement.** Keep both panes mounted; hide one with `display: 'none'` and hide it from screen readers.
- [ ] **Step 4: Run** `yarn jest && yarn typecheck`.
- [ ] **Step 5: Check on the Duo simulator:** scroll `second`, close, open. The position is unchanged.
- [ ] **Step 6: Commit** `feat(two-pane): add a layout for two related panes`

### Task 8: Example, documentation and final check

**Files:**
- Create: `docs/docs/components/two-pane.md`, `docs/docs/guides/iphone-duo.md`, `examples/consumer-app/src/features/duo-scenarios/`
- Modify: the scenario menu, `docs/docs/components/{container,header,bottom-menu,modal,overview}.md`, `docs/docs/getting-started/installation.md`, `docs/docs/theming/rott-config.md`, `docs/docs/release-notes.md`, the Turkish mirrors, `README.md`

- [ ] **Step 1: Add one example screen** (the app already starts with Xcode 27 since Task 3) with `TwoPane`, `Header`, `BottomMenu`, an `Input`, and buttons for a sheet, a dialog, an `ActionMenu` and a toast, reachable from the "Library checks" list.
- [ ] **Step 2: Write the docs.** The guide covers the required Xcode, the two things an app must do itself to run when built with Xcode 27 (UIScene life cycle, pod deployment targets), what changes by itself, the off switch, why a `BottomMenu` in a navigator's tab bar stays at the bottom, and when to use `TwoPane`.
- [ ] **Step 3: Release notes.** First item: reinstall pods and rebuild. Say that Duo was checked in the simulator, that a real device is still to be checked, and that building with Xcode 26 was not checked.
- [ ] **Step 4: Run every gate:** `yarn lint`, `yarn typecheck`, `yarn typecheck:examples`, `yarn jest`, `yarn test:flashlist-v1`, docs build.
- [ ] **Step 5: Run the example screen** on the Duo simulator in closed, openLeft, openRight, upright, half open and both sides of Split View (swipe up from the bottom, pause, drag to a side, pick a second app); on an ordinary iPhone simulator; and on an Android emulator. The last two must look the same as `development`.
- [ ] **Step 6: Build the example app with Xcode 26.** Put off (maintainer, 2026-12-21). Do it when an Xcode 26 is available; until then the release notes carry the sentence from Step 3.
- [ ] **Step 7: Commit** `docs: explain iPhone Duo support`
