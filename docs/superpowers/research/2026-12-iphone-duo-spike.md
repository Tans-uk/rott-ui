# iPhone Duo spike: what the simulator and the SDK say

Date: 2026-12-21. Task 1 of `docs/superpowers/plans/2026-12-16-iphone-duo.md`. Throwaway code on the local branch `spike/iphone-duo` (not pushed, not committed); its diff is saved next to this file as `2026-12-iphone-duo-spike.patch`.

Setup: macOS 27.3 (26C62), Xcode 27.3 (27C47), iOS 27.3 simulator runtime, "iPhone Duo" simulator, the example app (`examples/consumer-app`, React Native 0.80.2, new architecture, react-native-safe-area-context 5.6.1) as a Debug build. Everything below was measured on the simulator or read in the SDK headers unless it is marked as inferred. No real device was used. Xcode 26 is no longer installed on this Mac.

## Answers to the four questions

| Question | Answer | Evidence |
|---|---|---|
| Does the example app build and run on the Duo simulator with React Native 0.80? | **Yes, after two changes in the app.** No newer React Native is needed. | "What an app must change", below |
| Do window size and insets update in JavaScript when folding, without a restart? | **Yes.** | `useWindowDimensions` and `useSafeAreaInsets` followed every posture; a tap counter and the mount time of the probe stayed the same through closed, open, half open, three rotations and closed again |
| Can native code read the fold, the side-bar edge and the status reserve at the right moment after the window moved? | **Yes, about 55 ms after the hinge update that moves the window, after a few inconsistent readings.** | "Timing", below |
| Does the same code still build with Xcode 26? | **Not answered.** Xcode 26 is not on this Mac any more. | "Decisions", point 2 |

One finding goes against the first design: **UIKit has no way to ask "is this a foldable iPhone?"**, and the design wants that answer before the first render. The follow-up below settles it with the window scene's traits.

## What an app must change to run at all (not Rott UI's doing)

Both hit every React Native 0.80 app that moves to Xcode 27.3, with or without Rott UI.

1. **Pods with an old deployment target stop the build.** Xcode 27.3 treats a deployment target below 15.0 as an error: `RNSVG-RNSVGFilters` (12.4) and `RNDeviceInfo-RNDeviceInfoPrivacyInfo` (9.0). Raising low targets to React Native's minimum in the `Podfile`'s `post_install` fixes it (in the patch).
2. **The app is stopped at launch unless it adopts the UIScene life cycle.** Crash: `EXC_BREAKPOINT` in `UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`. The React Native 0.80 template creates its window in `AppDelegate`. Adding `UIApplicationSceneManifest` to `Info.plist` and a `SceneDelegate` that creates the window and calls `startReactNative(withModuleName:in:launchOptions:)` fixes it (in the patch). Not checked: which React Native version ships a template that does this.

Aside: `pod install` failed in a shell without a UTF-8 locale; `LANG=en_US.UTF-8` fixes it.

## Measured values

Points. "Regions" are what `reservedRegions(kind:options: [.includeInactive])` returned for a view that fills the window.

| Posture | Window | Safe area (t, r, b, l) | Vertical bar edge | Occlusion regions | Division region |
|---|---|---|---|---|---|
| Closed | 466 × 678 | 0, 84, 34, 0 | trailing | camera 37 × 37 at (399.67, 29.33); status column 84 × 174 at (382, 0) | none |
| Open, landscape (either direction) | 951 × 669 | 0, 84, 34, 0 | trailing | status column 84 × 124 at (867, 0); inner camera 58 × 37, inactive | 40 × 669 at x 455.5, inactive |
| Half open (130°), landscape | 951 × 669 | 0, 84, 34, 0 | trailing | as open | the same frame, **active** |
| Open, upright (either direction) | 669 × 951 | 82, 0, 34, 0 | unspecified | status area 144 × 82 at (525, 0); inner camera inactive | 669 × 40 at y 455.5, inactive |

These match the table in the design, with three differences:

- **The strip is on the right in both landscape directions.** The design says "Landscape Right puts the strip on the left"; the simulator does not do that. The plan's `openRight` fixture (side bar on the left) describes something that was not observed.
- **The 40-point fold is a margin, not an obstacle.** The division region's frame includes margins of 20 on each side; the reserved line itself has no width, at 475.5.
- The open device also turns upside down, although the app's `Info.plist` does not list that orientation.

Split View: see the follow-up below.

## The real API names (iOS 27.1 and later, read in the 27.3 SDK)

| The design assumed | The SDK has |
|---|---|
| `UIView.reservedRegions(kind:options:)` with kinds for camera, status and fold | The method exists. Only two kinds: `.occlusion` and `.division`. A region has `frame`, `margins`, `isActive`. Read inside `layoutSubviews`, UIKit calls `layoutSubviews` again when the regions change (observed: yes). |
| a "side bar edge", left or right | `UITraitCollection.verticalBarEdge`: `unspecified`, `leading`, `trailing`. Observe with `registerForTraitChanges(UITraitCollection.systemTraitsAffectingVerticalBarEdge)`. |
| a posture | `UIHingeInteraction` on a view delivers `UIHinge` (`status`: closed, partially open, fully open; `angle` in radians). The header says not to use hinge updates for layout and to use reserved regions instead. |
| a synchronous "this is a Duo" | **Nothing.** No idiom, trait, `UIDevice` or `UIScreen` property. |
| a "window moved to the other display" event | Nothing of its own. The scene's coordinate space and size change. |

Right-to-left: with the app forced to right-to-left the strip stayed on the right (safe area right 84) and the trait said `leading`. So the trait is relative to the writing direction; the physical side must be worked out from it and the layout direction (or from the safe area).

How "half open" shows: the division region's `isActive` turns true (about 1 s after the hinge started to move, when it came to rest at 130°) and false again when fully open. The hinge status flickers between partially and fully open near the end stop.

## Timing

- Launch, closed: the bar edge is on the scene's and the window's trait collection when the scene connects (0.02 s), before React Native starts. `UIScreen.main` and `UITraitCollection.current` say `unspecified` at `didFinishLaunching`. Regions are empty until the second layout pass (0.07 s). The first hinge update arrives at 0.09 s.
- Closed to open: the window moves when the hinge reports "partially open" at about 25°. For about 35 ms the readings are mixed (old window size with the new screen, bar edge `unspecified`, regions of the old screen). All values are right 55 ms after the hinge update. Open to closed: the move happens at about 84°, and all values are right 55 ms after that hinge update too.
- A native module must therefore send one settled value per change (for example after the layout pass), not every reading.
- A React Native `Modal` that is open while the device folds stays open, keeps its state and gets the new size and insets (466 × 678 ↔ 951 × 669), in both directions.

JavaScript: `Dimensions.get('screen')` stayed 466 × 678 after opening; only `window` follows. The library must not use `screen` on a Duo.

## An ordinary iPhone on iOS 27.3 (iPhone 18 Pro simulator, same build)

- Bar edge: always `unspecified`, in landscape too. No division region. The hinge handler is never called.
- **Occlusion regions exist here too**: the status bar (402 × 62) and the Dynamic Island. So "has occlusion regions" does not mean foldable.

## Follow-up on the same day: how to know "this is a Duo", closed orientations, Split View

### Does Apple give the answer? No.

- Two passes over the public 27.3 SDK (UIKit, SwiftUI, and every framework with an addition in 27.x) found no property, idiom, trait, capability or `Info.plist` key that says the device is foldable. The simulator's device type declares the same capability keys for the Duo and for an iPhone 18 Pro.
- Web research (by a research agent; I did not open these pages myself): an Apple staff answer in the developer forums says there is no API to detect an iPhone Duo and that apps should add no device-specific behaviour beyond respecting reserved regions (https://developer.apple.com/forums/thread/847775); Apple's "Preparing your app for iPhone Duo" page and its design guidelines say to use size classes, the scene's bounds and reserved regions (https://developer.apple.com/documentation/technologyoverviews/preparing-your-app-for-iphone-duo).
- Other signals that were considered and why they are not used: the hinge (Apple: not for layout; it arrives by callback; a forum user reports a hinge on a non-foldable under a 27.3 beta, unconfirmed); the inner and outer camera device types of AVFoundation (cannot be checked on the simulator, and a UI library should not ask about cameras); the model identifier `iPhone19,4` (exact, but every new foldable would need a library release, and Apple advises against device-specific code).

### What can be read synchronously at launch (Release build, cold starts, seconds after launch)

| Started | Scene connects | Vertical bar edge then | Size class then | Regions first non-empty | Hinge | Bundle loaded |
|---|---|---|---|---|---|---|
| Closed | 0.019 | set | compact × compact (landscape) | 0.063 | 0.073 | 0.064 |
| Open, sideways | 0.091 | set | regular × regular | 0.145 | 0.159 | 0.148 |
| Open, upright | 0.032 | unspecified | regular × regular | 0.065 | 0.065 | 0.066 |
| Half open, upright | 0.034 | unspecified | regular × regular | 0.106 | 0.117 | 0.066 |

- The traits are there when the scene connects, in every case. Regions and the hinge come 30 to 80 ms later, about when the JavaScript bundle has finished loading, and in the half-open start clearly after it. Forcing a layout pass when the scene connects does not bring the regions earlier. So regions and the hinge cannot decide anything that JavaScript needs at its first line.
- On the inner screen the window is regular in width and height while the idiom is phone. On the iPhone 18 Pro simulator (iOS 27.3) it is compact × regular in portrait and compact × compact in landscape, and the bar edge is always unspecified.

**Rule that follows (now in the design):** the device is treated as a Duo when the idiom is phone and the window scene either names a vertical bar edge or is regular in both directions; once true, it stays true for the run. It held in every posture measured: closed in three orientations, open sideways in both directions, open upright in both, half open, and both sides of Split View. It uses only what Apple tells apps to use. Not covered by a measurement: a real device; an iPad running the app (idiom is not phone there, so the rule says no).

### Closed, turned

Closed, the app also turns to landscape (678 × 466). The strip is on the right in portrait and in one landscape direction, and on the left in the other; the bar edge is named in each. Portrait upside down was not offered.

### Split View (entered by swiping up from the bottom, pausing, dragging to a side and picking a second app)

| Side | Window | Safe area (t, r, b, l) | Bar edge | Size class | Regions |
|---|---|---|---|---|---|
| Left | 469 × 669 | 0, 0, 34, 0 | leading (left) | compact × regular | no occlusion; division 13.5 × 669 at x 455.5, inactive |
| Right | 469 × 669 | 0, 84, 34, 0 | trailing (right) | compact × regular | status column 84 × 124 at (385, 0); division 13.5 × 669 at x 0, inactive |

The left app is told that a vertical bar belongs on its left edge but gets no reserved strip there.

## Decisions (maintainer, 2026-12-21)

1. **Knowing it is a Duo:** use what Apple gives if it gives it, otherwise settle the proposal by research. Result: Apple gives nothing; the rule above replaces the earlier proposal (hinge first) and the model list.
2. **Xcode 26 build check:** not needed for now. The guard stays in the code; the release notes will say the build with Xcode 26 was not checked.
3. **Split View:** measured, above.
4. **Design and plan:** corrected from this report on the same day.

One call of mine in the corrected design that the maintainer has not seen before: in the left app of Split View, where no strip is reserved, the side bar takes the width the strip had when it was last seen in the run (84 when none was seen yet).

## Not checked

A real device; Xcode 26; the keyboard while folding; the inner camera while it is active; Split View while half open; an iPad; Android (unchanged by this work).
