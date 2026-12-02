# TabWidget segmented variant and optional pager — design

Status: awaiting approval 2026-12-01 · Target: next minor (additive) · Source: consumer feature request #7

## Intent

Consumer apps switch between two or more views of the same screen ("Today / All / Pending approval") with hand-made
pill buttons. Request #7 asks for a segmented look on `TabWidget` so these switches look and behave the same
everywhere.

`TabWidget` today is built on `react-native-tab-view`. That makes the package (and its native dependency
`react-native-pager-view`) mandatory for every app, even for apps that only want a tab bar that switches content
without swipeable pages. The maintainer decided that the package becomes optional:

- An app that wants swipeable pages installs it.
- An app that does not install it still gets a working `TabWidget` that switches content without a pager.

## Goals / non-goals / anti-goals

- **Goals:**
  - `variant: 'segmented'` with Chip's `appearance` / `tone` API.
  - A sliding selection indicator whose duration the app can set.
  - Horizontal scrolling when there are more than four titles.
  - A controlled `index`.
  - `react-native-tab-view` as an optional peer dependency, with a plain (non-pager) mode.
  - Screen-reader roles and states.
  - 44pt touch targets.
- **Non-goals:**
  - A count / badge prop on segments. Titles stay plain strings, and the app writes "Pending (3)" itself.
  - Icons in segments.
  - Per-tab disabled state.
  - Lazy-mount options for the pager.
  - A dark theme. The library has no dark palette yet; colours come from theme names, so a future dark theme recolours
    the bar.
- **Anti-goals:**
  - Any visible or behavioural change for an app that uses `TabWidget` today with `react-native-tab-view` installed
    and passes no new prop.
  - The existing underline bar (56pt, `grey-800`, white labels, primary indicator) keeps its current render path. Its
    existing snapshots stay unchanged.

## Approaches

- **A. Variant inside `TabWidget`, pager optional (chosen, maintainer).**
  - One component.
  - The bar (underline or segmented) and the content area are separate parts.
  - The content area is a `TabView` pager when the package is installed and wanted, and otherwise renders the active
    tab directly.
- **B. A separate `SegmentedControl` component (rejected).** It would duplicate the tab state, the controlled-index
  logic and the accessibility of `TabWidget`. Apps would have to choose between two components for the same job.
- **C. Keep `react-native-tab-view` mandatory and only add the variant (rejected, maintainer).** Apps that do not want
  the native pager would still have to install it.

## Decisions

### Props

The new props on `TabWidgetProps` are additive; existing props keep their meaning.

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `variant` | `'underline' \| 'segmented'` | `'underline'` | |
| `pager` | `boolean` | `true` | Swipeable pages via `react-native-tab-view`. Takes effect only when `tabs` is given and the package is installed. `false` gives the plain mode. |
| `index` | `number` | — | Controlled selection. When set, the parent owns it and updates it from `onTabChange`. When unset, `defaultIndex` works as today (uncontrolled). |
| `appearance` | `'outline' \| 'soft' \| 'solid'` | `'outline'` | Segmented only. Ignored by `underline`. |
| `tone` | `TThemeTone` | `'neutral'` | Segmented only. Ignored by `underline`. |
| `fit` | `'equal' \| 'content'` | `'equal'` | Segmented only. `equal`: segments share the width equally. `content`: each segment is as wide as its label plus padding. |
| `animationDuration` | `number` (ms) | `200` | Duration of the indicator slide (and of the underline indicator in plain mode). `0` means no animation. |

`onTabChange(index)` keeps firing on every user change: a tap, and a swipe in pager mode.

### Optional `react-native-tab-view`

- **`package.json`:**
  - `react-native-tab-view` stays in `peerDependencies` and is marked
    `peerDependenciesMeta: {"react-native-tab-view": {"optional": true}}`.
  - It stays in `devDependencies` for the library's own tests and the example app.
- **Single loader:**
  - The package is reached only through one module, `src/features/TabWidget/utils/loadTabView.ts`.
  - It runs `require('react-native-tab-view')` inside `try/catch`, caches the result and returns the module or
    `null`.
  - No other file imports `react-native-tab-view` at runtime; `import type` is allowed.
  - Today's top-level imports in `TabWidget.tsx` and `TabWidgetItem.tsx` move to this loader.
- **Bundling (verified):**
  - Metro treats a `require` inside `try/catch` as optional only when `transformer.allowOptionalDependencies` is
    `true`.
  - Metro's own default is `false`; `@react-native/metro-config` sets it to `true`. The example app's installed
    version was checked.
- **Expo (unchecked):** Expo's Metro config was not checked. If it disables the flag, an app that does not install the
  package fails at bundle time. The docs page tells such apps to set the flag or install the package.
- **Warning:**
  - When the pager is wanted (`tabs` given and `pager !== false`) but the loader returns `null`, `TabWidget` logs one
    `console.warn` per app session, only in `__DEV__`.
  - The text, in English:
    `TabWidget: install react-native-tab-view (and react-native-pager-view) for swipeable pages. Falling back to plain tab switching.`
  - It then renders in plain mode.

### Modes

- **Pager mode** (package installed, `tabs` given, `pager !== false`):
  - Today's `TabView`.
  - For `underline`, the bar is today's `TabWidgetItem` through `renderTabBar`, unchanged.
  - For `segmented`, `renderTabBar` returns `null` and the segmented bar renders above the `TabView`, driven by the
    same index.
  - A swipe updates the index, which moves the indicator.
  - A controlled `index` change from the parent moves the pager.
- **Mode selection:**
  - `underline` uses pager mode whenever the package is installed and `pager !== false`, with or without `tabs`.
    Today an app that omits `tabs` still gets `TabView` + `TabBar`, so it keeps that path (anti-goal).
  - `segmented` uses pager mode only when `tabs` is given as well. It is new, so it has no old behaviour to keep.
  - The dev warning fires only when `tabs` is given (a pager was really wanted).
- **Plain mode** (no package, `pager={false}`, or `segmented` without `tabs`):
  - The bar renders, then `tabs?.[index]` below it.
  - Visited tabs stay mounted and are hidden when inactive (maintainer). Returning to a tab keeps its scroll position
    and input, as in pager mode. A tab is mounted the first time it is selected, not before. Hidden tabs are taken
    out of layout and out of the accessibility tree.
  - With no `tabs`, only the bar renders; this is the "filter the same list" case.
  - The bar sits flush against the container edges, like the underline bar, at its intrinsic height.
- **Underline bar in plain mode:**
  - `TabBar` comes from the package, so plain mode needs the library's own underline bar.
  - Look: same height (56), background, label font and a primary indicator 3pt tall, as today's `TabWidgetItem`.
    Tabs split the width equally. The active label is white; inactive labels use `neutral-blue-alpha`, the same
    active/inactive colours `TabBar` gets today (my call).
  - The indicator slides with `animationDuration`.
  - The bar is not pixel-identical to `TabBar`, so it gets its own snapshot.

### Segmented bar

- **Track:**
  - Background `grey-100`, 3pt inner padding, radius 12.
  - Each segment is at least 44pt tall, with radius 9.
- **Indicator:**
  - One absolutely positioned view behind the labels.
  - It is placed and sized from each segment's measured layout (`onLayout`) and animated with Reanimated `withTiming`
    over `animationDuration`.
  - Labels render above it.
- **Colours** (resolved at render time from the theme, like `getChipColors`):

  | appearance | indicator background | indicator border | selected label |
  |------------|----------------------|------------------|----------------|
  | `outline` | `white`, with a light shadow (`neutral-shadow-300`) | tone accent (`resolveToneAccent`), 1pt; **no border for `neutral`** | tone foreground |
  | `soft` | tone soft background (`resolveTone(tone)`) | none | tone soft foreground |
  | `solid` | tone solid background (`resolveTone(tone, 'solid')`) | none | tone solid foreground |

  - Unselected labels: `neutral-alpha-700`, weight 400. The selected label is weight 700.
  - `soft` + `neutral`: the neutral soft background is `grey-100`, the track's own colour, so the indicator would be
    invisible. This combination uses the neutral solid background (`grey-200`) instead (my call).
  - For `outline` + `neutral` the label is `grey-900`, the neutral foreground.
- **Width and scrolling:**
  - **Four titles or fewer:** the bar fills its width. `fit` decides equal or content widths; with `content`, the
    segments are left-aligned.
  - **More than four titles:**
    - The bar is a horizontal `ScrollView`, segments size to their content and `fit` is ignored. No warning is
      logged.
    - On first layout, and whenever the index changes from outside (controlled `index`, or a swipe), the bar scrolls
      so the selected segment is visible.
    - After the user's own tap it does not scroll. This follows the same principle as `ChipGroup`'s
      scroll-to-selected, without copying its implementation.
- **Long labels:** one line, truncated with an ellipsis in `equal` mode.

### Animation and reduce motion

- `animationDuration` defaults to 200 ms and applies to the segmented indicator and the plain-mode underline
  indicator.
- It does not change `TabView`'s own page or `TabBar` animation, which stay as the package draws them.
- When the OS "reduce motion" setting is on (`AccessibilityInfo.isReduceMotionEnabled`), the indicator moves without
  animation whatever the duration (my call; same pattern as `OtpInput` and `AlertDialog`).
- A negative or non-finite duration is treated as `0`.

### Accessibility

- Bar: `accessibilityRole="tablist"`.
- Each segment / tab: `accessibilityRole="tab"`, with `accessibilityState={{selected, disabled}}` and the title as its
  label.
- `disabled` blocks presses and swipes, as today. The segmented bar is also dimmed to opacity 0.3, the same value as
  Chip (my call). The underline bar keeps today's look.
- `backgroundColor` sets the segmented track colour (default `grey-100`). For `underline` it keeps today's meaning
  (my call).

### Edge cases

- **Out-of-range `index` or `defaultIndex`:** it is clamped to `0..titles.length-1`.
- **Empty `titles`:** nothing is selected and no indicator is drawn.
- **A controlled `index` the parent does not update after a tap or swipe:** the selection stays at the parent's value,
  and `onTabChange` was still called. In pager mode `TabView` gets `navigationState.index` from the controlled value,
  so a swipe the parent ignores snaps back (my call; this is how `TabView` behaves when its index does not change).
- **A tap on the already-selected tab:** the pager-mode underline bar keeps today's behaviour (it fires
  `onTabChange`). The new bars (segmented, plain underline) do not fire it, like `ChipGroup` single mode (my call).
- **`tabs` shorter than `titles`:** a missing tab renders nothing, as today.

## Tests

- Unit tests next to the existing `TabWidget.test.tsx`.
- `react-native-tab-view` stays mocked as today for pager mode. Plain mode is tested by making the loader return
  `null`, and checking the dev warning (once) and the fallback.
- Cases:
  - Controlled vs uncontrolled `index`.
  - `onTabChange` on tap.
  - Segmented colours per appearance/tone, including `soft` + `neutral`.
  - The scroll path with more than four titles.
  - The duration passed to `withTiming`, including `0` and reduce motion.
  - Roles and states.
  - Backward compatibility: the existing tests and snapshots pass unchanged.
- E2E: none. The maintainer's rule is unit tests plus `tsc` and lint.

## Docs and example

- **Docs:** `docs/docs/components/tab-widget.md` and its TR mirror. Document:
  - The segmented variant and its props.
  - The optional install: when to install `react-native-tab-view` and `react-native-pager-view`, the plain-mode
    behaviour, and the Metro `allowOptionalDependencies` note.
  - The controlled `index`.
- **Example app:** a scenario screen with the segmented variant in each appearance, more than four titles, plain mode,
  and a pager.

## Left to the builder

- The file split inside `src/features/TabWidget/` (for example `SegmentedBar`, `UnderlineBar`, `getSegmentColors`,
  `loadTabView`), following the Chip feature's layout.
- Exact paddings of `content`-fit segments: follow Chip's `md` padding (12).
- How the shadow is expressed per platform (`shadow*` on iOS, `elevation` on Android).
