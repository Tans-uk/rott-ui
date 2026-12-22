# iPhone Duo support

Status: decisions confirmed by the maintainer on 2026-12-16. Corrected on 2026-12-21 after the spike (`docs/superpowers/research/2026-12-iphone-duo-spike.md`): the measured values, the real API names, and how the library decides that it is on a Duo.

Designs: page "iPhone Duo" of the example app canvas, 13 screens across closed, open, half-open and upright.

## Why

An app built with Rott UI should feel made for iPhone Duo after an update, and look exactly as it did on every other device.

Today it would not. `src/utils/display.ts` reads the window size once, when the app starts, and multiplies every size by window width ÷ 390. An app opened on the closed screen keeps wrong measurements after unfolding; one started open draws controls 2.4 times too large. `useSafeArea` returns all four edges, but the components use only the top and bottom ones, while the closed and open Duo reserve a strip on the side.

## Goals

1. Controls keep their normal iPhone size in every posture.
2. `Header` buttons and `BottomMenu` items move to the side bar where the system puts controls on the side.
3. Sheets, dialogs, menus and toasts never cross the fold.
4. A `TwoPane` component for screens with two related parts.
5. Folding keeps typed text, selection, scroll position and open sheets.
6. No visual change on other phones and on tablets.

Not goals: Android foldables, iPad layout changes, Live Activities, hinge-angle effects, native system toolbars, and rebuilding the example app (separate plan). Names stay device-neutral so Android can be added later.

It has failed, even if it works on a Duo, when an existing app looks different on an ordinary iPhone, or stops building on an older Xcode.

## Facts this builds on

Measured on the iPhone Duo simulator with the iOS 27.3 SDK on 2026-12-21 (the spike report has the readings; the first numbers came from safearea.info and matched). Points.

| Posture | Window | Insets (top, right, bottom, left) | Reserved |
|---|---|---|---|
| Closed, portrait | 466 × 678 | 0, 84, 34, 0 | camera 37 × 37 at (399.67, 29.33); status column 84 × 174 at top right |
| Closed, landscape | 678 × 466 | the strip is on the right in one direction (0, 84, 34, 0) and on the left in the other (0, 0, 34, 84) | status area 84 × 82 in the strip: at its top when the strip is on the left, at its bottom when it is on the right |
| Open, sideways (both directions) | 951 × 669 | 0, 84, 34, 0 | status column 84 × 124 at top right |
| Open, upright (both directions) | 669 × 951 | 82, 0, 34, 0 | status area 144 × 82 at top right |
| Half open | as open | as open | the fold: a line at 475.5 on the long axis with a margin of 20 on each side (455.5 to 495.5) |
| Split View, each app | 469 × 669, compact width | left app: 0, 0, 34, 0, and the system names the left edge for a vertical bar but reserves no strip; right app: 0, 84, 34, 0 | right app: status column 84 × 124 at top right; left app: none. Both: the fold at the app's inner edge, 13.5 wide inside the window |

The inner camera reserves 58 × 37 only while active. Open and sideways, the strip is on the right in both landscape directions.

These numbers are for tests and design only. The code reads live values and never hard-codes a coordinate.

What the system offers (iOS 27.1 and later, read in the 27.3 SDK):

- `UIView.reservedRegions(kind:options:)` with two kinds. `.occlusion` regions are the camera and the status area; ordinary iPhones report them too. A `.division` region is the fold; it exists only on the inner screen and is active only while the phone is half open. Read inside `layoutSubviews`, UIKit calls `layoutSubviews` again when the regions change.
- `UITraitCollection.verticalBarEdge` says where the system puts a vertical bar: `leading`, `trailing` or `unspecified`. It is relative to the writing direction; the strip itself does not change sides in a right-to-left language.
- `UIHingeInteraction` reports the hinge. Apple's header says not to use it for layout, and this work does not use it.
- Nothing says "this device is a Duo". Apple's answer in its developer forums is that there is no such API and that apps should adapt to size classes, the window's size and reserved regions instead of the device.
- On the inner screen the app's window is regular in width and height while its idiom is still phone; no other iPhone has that.

The SDK an app is built with decides its window. Xcode 26: a 375 × 667 window, so the app behaves as on an ordinary small phone. Xcode 27.0: a wider window without reserved regions; not supported by this work, the app keeps today's behaviour. Xcode 27.1: the full screen. Duo support needs a build with the 27.1 SDK or later.

Two things an app must do itself to run at all when built with Xcode 27 (measured with 27.3, React Native 0.80; neither is caused by Rott UI): adopt the UIScene life cycle, because UIKit stops an app at launch that does not; and raise the deployment target of pods that still declare one below iOS 15, because Xcode refuses to build them.

## Decisions

### Screen information (internal)

One internal hook, `useScreenLayout()`, is the only source of posture for the rest of the library. It is not exported.

```ts
type ScreenLayout = {
  isDuo: boolean
  window: {width: number; height: number}            // live
  insets: EdgeInsets                                 // all four edges
  sideBarEdge: 'left' | 'right' | null               // null: bars are horizontal
  statusReserve: number                              // height kept free at the top of the side bar
  statusReserveBottom: number                        // the same at its bottom (closed, landscape, strip on the right)
  fold: {axis: 'vertical' | 'horizontal'; start: number; end: number; active: boolean} | null
                                                     // null: no fold in this window (closed). active: half open
}
```

- Window and insets come from React Native and `react-native-safe-area-context`.
- `isDuo`, `sideBarEdge`, `statusReserve` and `fold` come from a native iOS module inside Rott UI, which reads the traits of the app's window scene and the reserved regions of a view in its main window, and sends an event when they change.
- `isDuo`: the system has no "this is a Duo" value, so the module decides from the window scene's traits: the idiom is phone, and either the system names a vertical bar edge or the window is regular in width and height. Closed, the first holds in every orientation; open, the second holds in every orientation (measured). Once true it stays true until the app ends, so it describes the device, not the posture, and the brief mixed readings during a fold cannot turn it off.
- `isDuo` is available synchronously before the first render, so nothing is drawn at one size and then another. The traits are known when the scene connects, before the JavaScript bundle runs. Reserved regions and the hinge are not: in a Release build they arrived after the bundle had run, which is why they do not decide `isDuo`.
- `sideBarEdge` is the physical side, worked out from `verticalBarEdge` and the layout direction.
- `statusReserve` is the height of the active occlusion region at the top of the strip, `statusReserveBottom` that of one at its bottom. `fold` is the division region, with `active` while the phone is half open. A window spans the fold when the region lies inside it and not at its edge: open, yes; in Split View, no.
- Components subscribe through the hook. `useSafeArea` stays as it is for other devices; on a Duo it returns the live insets.
- The module reads the regions in `layoutSubviews`, where UIKit calls again when they change. While the window moves between the screens, a few passes report a mix of old and new values (about 35 ms); the module sends one settled value per change, not every reading.
- JavaScript's `Dimensions.get('screen')` keeps the outer screen's size after opening. The library reads only the window on a Duo.
- The module checks both the SDK at build time and the iOS version at run time. With an older SDK or iOS, on Android, in Jest, or when the app has not been rebuilt, the hook returns `isDuo: false`, `sideBarEdge: null`, `fold: null`. The library then behaves as today.

### Sizes

On a Duo the scale factors are those of a 390 × 844 iPhone (`390 / referenceDevice.width`, `844 / referenceDevice.height`) in every posture. With the default reference device the factor is 1.

Because the factor does not change while folding, existing style code does not need to recompute. Only values that are a percentage of the window do: `display.percentage`, `setHeightDevice`, `setWidthDevice` must read the live window on a Duo, and the components using them (`Modal`, `AlertDialog`, `TabWidget`, `SelectInput`) re-render through the hook. `fontSizeNormalizer` treats a Duo as a normal-width phone. The margin and padding percentage helpers in `display` have no users in the library; they follow the same rule.

On every other device all of `display` stays as it is today, read once at start, including after an iPad rotates. Fixing oversized tablets is out of scope.

### Side bar

`Header` and `BottomMenu` look for the `Container` of their screen: the outermost one around them, because only its edge is the window's edge where the strip is. When `sideBarEdge` is set, that `Container` becomes the host. A `Container` inside another one neither hosts nor keeps the strip free, and bars inside it stay horizontal. When it is null, `Container`, `Header`, `BottomMenu` and `Content` render exactly the same tree as today.

- It keeps the strip free for its content and draws the bar there, full height, as wide as the inset.
- The left app in Split View is the one case where the system names an edge but reserves no strip (measured). There the bar takes the width the strip had when it was last seen in this run, or 84 scaled like other sizes when none was seen yet, and has no status reserve. This width is the only number in the code that is not read live.
- From top to bottom: the status reserve, the `Header` left or back button, the `Header` right button, flexible space, the `BottomMenu` items, and the bottom reserve where the system keeps one.
- `Header` keeps its title, subtitle, logo, `children` and any `leftElement` or `rightElement` in a row above the content. This is intended: a custom element may not fit the strip. If nothing is left, the row takes no height.
- `BottomMenu` takes no height. `Content hasBottomMenu` then ignores its extra bottom space.
- The bar uses the `BottomMenu` background when there is one, otherwise the `Header` background.
- A raised item (`containerStyle.top`) sits in line. Titles stay under icons. Every target is at least 44 × 44.
- When items do not fit, the last menu items move into a "More" item that opens an `ActionMenu`. Header buttons never move there. Items with neither a title nor an `accessibilityLabel` go there last, because the menu shows text only. An item chosen there is pressed with the press event of its row.
- The side is always the system's value. It does not change in a right-to-left language (measured: the strip stays where it is; only the trait's name for the edge changes).
- The bar appears complete in the first frame of a screen, without items popping in.

Upright, `sideBarEdge` is null and bars stay horizontal. The header keeps clear of the status area.

A `Header` or `BottomMenu` outside a `Container`, for example in a navigator's tab bar, stays horizontal. So does one inside a `Content`: what scrolls with the content is content, not the screen's bars (an app that lets its header scroll away, or a page that shows bars as examples). A `header` inside a `Modal` always stays horizontal.

The side, the reserves and the fold reach JavaScript 100 to 600 ms after the window's size (the native module waits for a settled reading). In that time no bar is drawn where nothing is reserved; bars that are about to move to the side stay horizontal a moment longer, and the first button can sit at the previous posture's distance from the top until the new value arrives.

Off switch in `rott.config` and `RottProvider`: `layout: {sideBar: 'auto' | 'off'}`, default `'auto'`, merged like the other config keys. With `'off'`, bars stay horizontal and the library also turns the system's vertical bar off (UIKit's `preferredVerticalBarBehavior`, through the native module), so the status items go to the top and there is no strip: the app needs no native code. The choice is remembered and applied when the process starts; only the first launch after a change shows the status area move. In an app whose native code was not rebuilt, the strip stays and is kept free. Decided by the owner on 2026-12-22, after a probe showed it works for the library's overlays too.

One `Header` or `BottomMenu` stays out of the side bar with its own prop `sideBar='off'`: for a bar inside React Native's own `Modal`, or a portal, which pass the `Container`'s context on. Such a `Header` lends its back button to no `TwoPane`.

### Sheets, dialogs, menus, toasts

On an open Duo, half open or not, they use one half: the half next to the side bar when sideways, the lower half when upright. In Split View the app's window is already one half: they use the window beside the side bar, and keep clear of the fold at its inner edge while the phone is half open. Toasts appear at the top of that half. Closed, they use the width beside the side bar. The scrim always covers the whole screen. `fullScreen` modals keep filling the screen with their background; on a Duo their header and content are padded by the window's insets, so they keep clear of the status area and the strip in every posture (found on the simulator on 2026-12-22: without the padding the header sat under the clock and the camera). "Half" is a fixed area the overlay is laid out in, so widths, heights and percentages inside it refer to that area. Toasts keep their current library and stacking: one shown while a sheet is open appears as it does today.

Fixed widths of 342 in `ActionMenu`, `Notification` and `ToggleInput` shrink to the available width on a Duo only. On other devices they stay 342.

A sheet that is open while the phone folds stays open and moves.

On a Duo a sheet follows the keyboard unless the app passes `sticksToKeyboard: false`: the keyboard takes the half the sheet is in (measured: upright, a sheet without it is completely covered). On other devices the prop stays off by default.

### TwoPane

```tsx
<TwoPane
  first={<Products onPick={setId} />}
  second={<Product id={id} />}
  showSecond={id !== undefined}
  onBack={() => setId(undefined)}
/>
```

- Open sideways: side by side. Open upright: stacked. Both meet at the middle of the window.
- Half open: each pane keeps its size and adds padding so its content clears the fold. Nothing else moves.
- Closed, and in Split View (the window is 469 wide): one pane. `showSecond` chooses which, and the side bar shows Back, which calls `onBack`. While both are visible, `showSecond` is ignored and Back is not shown for it. With horizontal bars, Back appears as the left button of the enclosing `Container`'s `Header`, or in a small row above the pane if there is none. On Android the system back button calls `onBack` too.
- Stacked, while the keyboard is up and leaves less than 200 points of the lower pane: one pane, the one that holds the focused field, ending at the keyboard's top; no Back, and the keyboard stays. Both return when the keyboard hides. Measured: upright, the keyboard covers the lower pane (its frame starts at the fold while half open).
- Both panes stay mounted, so hiding one does not lose its state.
- Each pane scrolls by itself and can contain its own `Content`.
- It is for whole screens, not for the body of a sheet.
- Other devices, including split-screen windows: side by side when the shorter window side is at least 600 and the width at least 700; otherwise one pane. The component is new, so no existing screen changes.
- If `second` is missing, `first` takes the whole area.

### Ordinary screens, half open

Content that is not in a `TwoPane` runs across the fold. The documentation recommends `TwoPane` for forms and key actions.

### Packaging

Rott UI gains native iOS code: a podspec, a TurboModule and its codegen setup. Apps must reinstall pods and rebuild. This is listed first in the release notes. The published package must still build in an app that uses Xcode 26. Only the New Architecture is supported, which apps already need because the library requires Reanimated 4. Android gets no native code.

## Approaches considered

Where native code lives:
1. **Inside Rott UI (chosen).** One install, full support. Every app gains native code and must rebuild.
2. An optional companion package. Recommended first; keeps Rott UI pure JavaScript, but half-open support would need a second install.
3. No native code. Simplest, but content in sheets and `TwoPane` could sit on the fold.

Existing third-party packages for this (`react-native-granular-safe-areas`, `@jusev/react-native-fold`) were not chosen: both are early, and one needs a newer React Native than the library supports.

How bars move: automatic with an off switch (chosen), opt-in, or a separate component.

Sizes: fixed on Duo only (chosen), fixed on all large screens, or slightly larger when open.

## Order of work

1. The Rottweiler identity change is merged first, as its own pull request.
2. A throwaway spike answers the questions below. Done on 2026-12-21 with macOS 27.3 and Xcode 27.3; the report is `docs/superpowers/research/2026-12-iphone-duo-spike.md`.
   - Does the example app build and run on the Duo simulator with React Native 0.80/0.81, or which version is needed? Yes with 0.80, after the two app changes named above.
   - Do window size and insets update in JavaScript when folding, without restarting the app? Yes; state is kept.
   - Can the module read the fold, the side-bar edge and the status reserve at the right moment, after the window has moved to the other display? Yes, about 55 ms after the move.
   - Does the same code still build with Xcode 26? Not checked: Xcode 26 is no longer on the maintainer's Mac, and the maintainer decided on 2026-12-21 that this check is not needed for now. The code keeps its compile-time guard.
3. Build: screen information, sizes, side bar, overlays, `TwoPane`, documentation.
4. Both changes are published together as 0.18.0, after the checks below. `package.json` already says 0.18.0 and the version is not on npm yet, so both extend its existing release notes.

## How we know it works

- Unit tests with the values in the table above for every posture, including Landscape Right and Split View.
- Existing snapshots do not change at all in this work. Every new code path depends on `isDuo` or `sideBarEdge`.
- On the Duo simulator, with the example app: closed, open in both landscape directions, upright, half open, and folding while text is typed, a list is scrolled and a sheet is open.
- On an ordinary iPhone simulator and an Android emulator: no visible difference.
- A build of the example app with Xcode 26: put off by the maintainer on 2026-12-21. Until it is done, the release notes say that building with Xcode 26 was not checked.

A real iPhone Duo check is wanted before calling support complete; until then the release notes say it was checked in the simulator.

## Left to the builder

Native file layout and naming, how the module reads the scene's traits on the main thread when JavaScript first asks, how `Header` and `BottomMenu` pass their items to `Container`, the animation when bars move (follow the system's reduced-motion setting), and the look of the "More" item.
