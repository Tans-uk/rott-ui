# TabWidget Segmented Variant and Optional Pager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `segmented` variant, a controlled `index` and a plain (non-pager) mode to `TabWidget`, and make
`react-native-tab-view` an optional peer dependency.

**Architecture:**
- `react-native-tab-view` is reached only through one loader.
- A pure mode resolver picks one of two modes:
  - **pager:** today's `TabView`.
  - **plain:** our own bar plus the visited tabs kept mounted.
- The bar is one of three:
  - today's `TabWidgetItem` (pager underline);
  - a new `UnderlineBar` (plain underline);
  - a new `SegmentedBar` (both modes).
- The indicators animate with Reanimated `withTiming` over `animationDuration`. Reduce motion turns the animation off.

**Tech Stack:** React Native, TypeScript, react-native-reanimated, Jest + @testing-library/react-native.

**Spec:** `docs/superpowers/specs/2026-12-01-tab-widget-segmented-design.md` (read it; it is the authority).

## Global Constraints

- **Backward compatibility:**
  - Anti-goal: no visible or behavioural change for an app that uses `TabWidget` today with `react-native-tab-view`
    installed and passes no new prop.
  - Today's `TabWidgetItem` keeps its current render path. The existing `TabWidget.test.tsx` passes unchanged.
- **Defaults:**
  - `variant` `'underline'`, `pager` `true`.
  - `appearance` `'outline'`, `tone` `'neutral'`, `fit` `'equal'`.
  - `animationDuration` `200`.
- **The only runtime import site** of `react-native-tab-view` is `src/features/TabWidget/utils/loadTabView.ts`.
  `import type` is allowed elsewhere.
- **Dev warning text** (exact, English, `__DEV__` only, once per app session):
  `TabWidget: install react-native-tab-view (and react-native-pager-view) for swipeable pages. Falling back to plain tab switching.`
- **Segmented track:**
  - Background `grey-100` (overridable by `backgroundColor`), 3pt inner padding, radius 12.
  - Segments are at least 44pt tall, with radius 9.
- **Segmented labels:**
  - Unselected: `neutral-alpha-700`, weight 400.
  - Selected: weight 700.
- **Segmented disabled:** opacity 0.3.
- **More than 4 titles:** a horizontal `ScrollView`, segments sized to their content, `fit` ignored, no warning.
- **Plain underline bar:**
  - Height 56, background `grey-800` (or `backgroundColor`), primary indicator 3pt tall.
  - Active label `white`, inactive labels `neutral-blue-alpha`.
  - Tabs split the width equally.
- **Accessibility:**
  - Bars: `accessibilityRole="tablist"`.
  - Tabs and segments: `accessibilityRole="tab"` with `accessibilityState={{selected, disabled}}`.
- **Repo rules:**
  - All code, comments, tests and docs in English, except the TR docs mirror.
  - Conventional commits in English.
  - No AI or Claude attribution anywhere (no `Co-Authored-By` trailer, no "Generated with"). The word "claude"
    appears in no commit, branch or file name.
- **Gates for every task:** `yarn test`, `yarn typecheck`, `yarn lint` (0 errors).
  - `yarn typecheck:examples` too where the example app is touched.
  - No E2E runs.

## Review Focus

1. A parent changes a controlled `index` while in pager mode. `TabView` must show that tab, because its
   `navigationState.index` follows the prop. Test in Task 3.
2. `titles` shrinks below the current index. The selection clamps to the last title, without a crash or an empty
   indicator. Test in Task 3 (hook) and Task 4 (bar).
3. A tap on the already-selected segment, or on the plain underline tab, must not fire `onTabChange`. Test in Tasks 3
   and 4.
4. Several `TabWidget`s with `tabs`, and the package missing. The warning is logged exactly once. Test in Task 1.
5. `animationDuration` is negative, `NaN` or `Infinity`. It is treated as `0`, so the move is instant and no
   `withTiming` call with a bad duration is made. Test in Task 2.

---

### Task 1: Optional `react-native-tab-view` loader

**Files:**
- Create: `src/features/TabWidget/utils/loadTabView.ts`, `src/features/TabWidget/utils/index.ts`
- Modify: `src/features/TabWidget/components/TabWidget.tsx`, `src/features/TabWidget/components/TabWidgetItem.tsx`
  (runtime imports go through the loader; behaviour unchanged).
- Modify: `package.json`. Add
  `"peerDependenciesMeta": {"react-native-tab-view": {"optional": true}}`. Keep the entries in `peerDependencies` and
  `devDependencies`.
- Test: `src/features/TabWidget/__tests__/loadTabView.test.ts`

**Interfaces:**
- Produces, in `loadTabView.ts`:
  - `export type TabViewModule = typeof import('react-native-tab-view')`
  - `export function loadTabView(): TabViewModule | null`
    - Calls `require('react-native-tab-view')` in `try/catch` and caches the result after the first call.
  - `export function warnTabViewMissing(): void`
    - `console.warn` with the exact Global Constraints text, only when `__DEV__`, and once per module instance.

- [ ] **Step 1: Write the failing tests.** Use `jest.isolateModules` so each test gets a fresh module.
  - `it('returns the module when installed')`: `loadTabView()?.TabView` is defined.
  - `it('returns null when the package cannot be resolved')`: `jest.doMock('react-native-tab-view', () => { throw new Error('missing') })`, then `loadTabView()` is `null`.
  - `it('warns once across calls')`: call `warnTabViewMissing()` three times; `console.warn` is called once with the exact text.
  - `it('does not warn outside __DEV__')`: set `global.__DEV__ = false` and restore it afterwards.
- [ ] **Step 2:** Run `yarn jest src/features/TabWidget/__tests__/loadTabView.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement the loader.**
  - In `TabWidget.tsx`, replace `import {TabView, ...} from 'react-native-tab-view'` with `loadTabView()!` at render
    time.
    - The non-null assertion is temporary; Task 3 adds the null path.
  - In `TabWidgetItem.tsx`, take `TabBar` from `loadTabView()!` and keep the types as `import type`.
- [ ] **Step 4:** Run `yarn test`. Expected: PASS, including the existing `TabWidget.test.tsx`. Its `jest.mock('react-native-tab-view', ...)` still applies through `require`.
- [ ] **Step 5:** Run `grep -rn "from 'react-native-tab-view'" src | grep -v "import type"`. Expected: no hits outside tests.
- [ ] **Step 6: Commit.** `feat(tab-widget): load react-native-tab-view as an optional dependency`

### Task 2: Indicator timing and segment colours

**Files:**
- Create: `src/features/TabWidget/utils/indicatorTiming.ts`
- Create: `src/features/TabWidget/hooks/useReduceMotion.ts`
- Create: `src/features/TabWidget/utils/getSegmentColors.ts`
- Modify: `src/features/TabWidget/models/tabWidgetProps.ts` (add the types below).
- Test: `src/features/TabWidget/__tests__/tabWidgetUtils.test.ts`

**Interfaces:**
- Produces, in `models`:
  - `export type TabWidgetVariant = 'underline' | 'segmented'`
  - `export type TabWidgetFit = 'equal' | 'content'`
  - `export type TabWidgetAppearance = ChipAppearance`, re-using Chip's `'outline' | 'soft' | 'solid'`.
- Produces, in `indicatorTiming.ts`:
  - `export const DEFAULT_ANIMATION_DURATION = 200`
  - `export function resolveIndicatorDuration(duration: number | undefined, reduceMotion: boolean): number`
    - `undefined` gives 200.
    - Non-finite or negative values give 0.
    - `reduceMotion` gives 0.
  - `export function animateTo(target: number, duration: number): number`
    - Returns `target` when `duration === 0`, otherwise `withTiming(target, {duration})`.
    - Used to assign shared values.
- Produces, in `useReduceMotion.ts`: `export function useReduceMotion(): boolean`.
  - Starts `false` and reads `AccessibilityInfo.isReduceMotionEnabled()`.
  - Subscribes to `'reduceMotionChanged'` and removes the listener on unmount.
  - Ignores the result after unmount, the same as `OtpInput`.
- Produces, in `getSegmentColors.ts`: `export interface SegmentColors {track: string; indicator: string; indicatorBorder?: string; selectedText: string; unselectedText: string}`.
- Produces, in `getSegmentColors.ts`: `export function getSegmentColors({appearance, tone, backgroundColor}: {appearance: TabWidgetAppearance; tone: TThemeTone; backgroundColor?: string}): SegmentColors`.
  - Resolves at render time, like `getChipColors`, with a fallback to `defaultThemeConfig.colors`.
  - It follows the spec's colour table exactly:
    - `soft` + `neutral` uses `resolveTone('neutral', 'solid').background`.
    - `outline` + `neutral` has `indicatorBorder: undefined`.

- [ ] **Step 1: Write the failing tests.**
  - `resolveIndicatorDuration`:
    - `(undefined, false)` → 200, `(350, false)` → 350, `(0, false)` → 0.
    - `(-5, false)`, `(NaN, false)` and `(Infinity, false)` → 0.
    - `(350, true)` → 0.
  - `animateTo(10, 0)` returns 10, and `withTiming` (imported from the reanimated mock) is not called.
  - `animateTo(10, 200)` calls `withTiming(10, {duration: 200})`.
  - `getSegmentColors`, comparing against `resolveTone` / `resolveToneAccent` outputs rather than literals:
    - outline + neutral → indicator `white`, no border, selectedText `resolveTone('neutral').foreground`.
    - outline + primary → border `resolveToneAccent('primary')`, selectedText `resolveTone('primary').foreground`.
    - soft + primary → indicator `resolveTone('primary').background`.
    - soft + neutral → indicator `resolveTone('neutral','solid').background`, which is not equal to the track.
    - solid + primary → indicator and text from `resolveTone('primary','solid')`.
    - Track is `grey-100` by default and `backgroundColor` when it is given.
    - unselectedText is `neutral-alpha-700`.
  - `useReduceMotion`:
    - With `isReduceMotionEnabled` mocked as resolving `true`, the hook returns `true` after the promise settles.
    - A `'reduceMotionChanged'` event flips it.
- [ ] **Step 2:** Run the test file. Expected: FAIL.
- [ ] **Step 3:** Implement the three files and the model types.
- [ ] **Step 4:** Run `yarn test`, `yarn typecheck`, `yarn lint`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat(tab-widget): add indicator timing and segment colours`

### Task 3: Controlled index, mode selection and plain mode

**Files:**
- Create: `src/features/TabWidget/utils/resolveTabWidgetMode.ts`
- Create: `src/features/TabWidget/hooks/useTabIndex.ts`
- Create: `src/features/TabWidget/components/PlainTabContent.tsx`
- Create: `src/features/TabWidget/components/UnderlineBar.tsx`
- Modify: `src/features/TabWidget/models/tabWidgetProps.ts`. Add `variant`, `pager`, `index`, `appearance`, `tone`,
  `fit` and `animationDuration`, with JSDoc defaults from the spec.
- Modify: `src/features/TabWidget/components/TabWidget.tsx`
- Test: `src/features/TabWidget/__tests__/TabWidgetModes.test.tsx`, plus the util tests added to
  `tabWidgetUtils.test.ts`.

**Interfaces:**
- Consumes: Task 1's `loadTabView` and `warnTabViewMissing`; Task 2's `resolveIndicatorDuration`, `animateTo` and
  `useReduceMotion`.
- Produces, in `resolveTabWidgetMode.ts`: `export function resolveTabWidgetMode(input: {variant: TabWidgetVariant; pager: boolean; hasTabs: boolean; tabViewAvailable: boolean}): {mode: 'pager' | 'plain'; warnMissing: boolean}`.
  - pager when: `tabViewAvailable && pager && (variant === 'underline' || hasTabs)`.
  - `warnMissing` when: `!tabViewAvailable && pager && hasTabs`.
- Produces, in `useTabIndex.ts`: `export function useTabIndex(input: {index?: number; defaultIndex: number; count: number; onTabChange?: (index: number) => void}): {current: number; change: (next: number) => void}`.
  - `current` is clamped to `0..count-1`, or `0` when `count === 0`.
  - `change` always calls `onTabChange(next)`. It updates the internal state only when uncontrolled.
- Produces, in `PlainTabContent.tsx`: `PlainTabContent: FC<{testID: string; tabs?: JSX.Element[]; index: number}>`.
  - A tab mounts the first time it is selected and stays mounted.
  - Each mounted tab is wrapped in a view with testID `${testID}-scene-${i}`.
  - An inactive scene gets `display: 'none'`, `accessibilityElementsHidden` and
    `importantForAccessibility='no-hide-descendants'`.
- Produces, in `UnderlineBar.tsx`: `UnderlineBar: FC<{testID: string; titles: string[]; index: number; onSelect: (index: number) => void; animationDuration?: number; disabled?: boolean; backgroundColor?: string}>`.
  - Bar testID: `${testID}-underline`.
  - Tab testIDs: `${testID}-tab-${i}`.
  - Indicator testID: `${testID}-underline-indicator`.
  - A tap on the selected tab, or any tap while `disabled`, does not call `onSelect`.
  - The indicator x moves with `animateTo`.
- `TabWidget` wiring:
  - It calls `useTabIndex`, then `resolveTabWidgetMode`, and calls `warnTabViewMissing()` in an effect when
    `warnMissing` is true.
  - **Pager mode:**
    - Today's tree, with `navigationState.index = current`.
    - Both `tabBarOnChange` and `onIndexChange` call `change`.
    - Pager underline keeps firing on a re-tap, as today.
  - **Plain mode:** the bar (`UnderlineBar` for now; segmented arrives in Task 5), then `PlainTabContent`.

- [ ] **Step 1: Write the failing tests.**
  - `resolveTabWidgetMode` table:
    - underline/pager/no tabs/available → pager.
    - underline/pager/tabs/unavailable → plain + warn.
    - underline/`pager:false`/tabs/available → plain, no warn.
    - segmented/pager/no tabs/available → plain.
    - segmented/pager/tabs/available → pager.
    - segmented/pager/no tabs/unavailable → plain, no warn.
  - `useTabIndex`, through a small test component or `renderHook`:
    - Uncontrolled: `change(2)` updates `current` and calls `onTabChange(2)`.
    - Controlled `index={1}`: `change(2)` calls `onTabChange(2)` but `current` stays 1 until the rerender passes
      `index={2}`.
    - `defaultIndex={9}, count=3` → 2.
    - Count shrinking from 5 to 2 while at 4 → 1.
    - `count=0` → 0.
  - `TabWidgetModes.test.tsx`, with `jest.mock('../utils/loadTabView', ...)` switching availability per test:
    - Pager, controlled: render `index={0}` then rerender `index={1}`. The second scene's text is shown (TabView is
      mocked as in `TabWidget.test.tsx`).
    - Plain, package missing:
      - `console.warn` is called once with the exact text across two `TabWidget`s.
      - The bar `${id}-underline` renders.
      - Pressing `${id}-tab-1` shows scene 1.
      - Pressing back to tab 0: scene 0's `CountingScene` mount count is still 1, and scene 1 is still mounted but
        hidden (`display: 'none'`).
    - Plain: pressing the selected tab does not call `onTabChange`. With `disabled`, pressing any tab does not call it.
    - Plain, no tabs, `pager={false}`: only the bar renders, with no `-scene-` testIDs.
    - Roles: the bar has `tablist`, and the tab `tab` has `selected` true and false.
    - Snapshot of the plain `UnderlineBar` with three titles.
- [ ] **Step 2:** Run the new tests. Expected: FAIL.
- [ ] **Step 3:** Implement the units, then wire `TabWidget`. Remove the Task 1 non-null assertion.
- [ ] **Step 4:** Run `yarn test`, `yarn typecheck`, `yarn lint`. Expected: PASS. `TabWidget.test.tsx` must be
  unchanged and green.
- [ ] **Step 5: Commit.** `feat(tab-widget): add controlled index and plain mode`

### Task 4: `SegmentedBar`

**Files:**
- Create: `src/features/TabWidget/components/SegmentedBar.tsx`
- Create: `src/features/TabWidget/styles/SegmentedBar.style.ts` (constants: `SEGMENT_MIN_HEIGHT = 44`,
  `TRACK_PADDING = 3`, `TRACK_RADIUS = 12`, `SEGMENT_RADIUS = 9`, `SEGMENT_PADDING_HORIZONTAL = 12`,
  `SEGMENTED_DISABLED_OPACITY = 0.3`, `SEGMENTED_SCROLL_THRESHOLD = 4`).
- Test: `src/features/TabWidget/__tests__/SegmentedBar.test.tsx`

**Interfaces:**
- Consumes: Task 2's `getSegmentColors`, `resolveIndicatorDuration`, `animateTo` and `useReduceMotion`.
- Produces: `SegmentedBar: FC<{testID: string; titles: string[]; index: number; onSelect: (index: number) => void; appearance?: TabWidgetAppearance; tone?: TThemeTone; fit?: TabWidgetFit; animationDuration?: number; disabled?: boolean; backgroundColor?: string}>`.
  - testIDs:
    - Bar: `${testID}-segmented`.
    - Segments: `${testID}-segment-${i}`.
    - Indicator: `${testID}-segment-indicator`.
    - Scroll view, when titles exceed 4: `${testID}-segment-scroll`.
  - Indicator: placed and sized from each segment's measured layout. Its x and width are shared values set via
    `animateTo`. No indicator is drawn until the selected segment is measured, or when `titles` is empty.
  - Scrolling: on first layout, and when `index` changes without a tap from this bar, it scrolls to the selected
    segment. It does not scroll after its own tap.
    - The bar records the index it emitted. A later `index` prop equal to it counts as its own change, until the
      next `index` change.

- [ ] **Step 1: Write the failing tests.** Fire `layout` events on segments for measurements.
  - Pressing segment 2 calls `onSelect(2)`. Pressing the selected segment does not call it, and neither does any press
    while `disabled`.
  - `disabled` gives the bar opacity 0.3.
  - Roles: `tablist` on the bar. `tab` with `selected` and `disabled` states on the segments.
  - Labels:
    - The selected label has weight 700 and colour `selectedText`.
    - The others have weight 400 and colour `unselectedText`.
  - Indicator colours per appearance, against `getSegmentColors` output:
    - outline + neutral has no `borderWidth`.
    - outline + primary has a 1pt border in the accent colour.
  - `fit='equal'` segments have `flex: 1`; `fit='content'` segments do not.
  - Five titles render `${id}-segment-scroll`, with segments that have no `flex: 1` even when `fit='equal'`, and no
    `console.warn`.
  - Scrolling, with `scrollTo` spied:
    - Rerendering with a new `index` scrolls.
    - A press followed by the parent echoing that index does not scroll.
  - Titles shrinking: rerendering with fewer titles and `index` clamped by the caller does not throw, and the indicator
    follows the new selection.
  - Empty `titles`: no indicator.
  - Animation:
    - After measuring two segments and changing `index`, `withTiming` is called with `{duration: 200}`.
    - With `animationDuration={0}`, it is not called.
    - With `isReduceMotionEnabled` resolving `true`, it is not called.
  - Snapshot: three titles, outline + neutral.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `SegmentedBar` and its styles.
  - Shadow: iOS `shadowColor` `neutral-shadow-300`, `shadowOpacity` 1, `shadowRadius` 3, `shadowOffset {0,1}`.
    Android `elevation: 2`. Labels: `numberOfLines={1}`, tail ellipsis.
- [ ] **Step 4:** Run `yarn test`, `yarn typecheck`, `yarn lint`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat(tab-widget): add segmented bar`

### Task 5: Segmented variant in `TabWidget`

**Files:**
- Modify: `src/features/TabWidget/components/TabWidget.tsx`
- Modify: `src/features/TabWidget/components/index.ts` (keep the existing exports; do not export the internal bars).
- Test: add to `src/features/TabWidget/__tests__/TabWidgetModes.test.tsx`

**Interfaces:**
- Consumes: Task 3's `resolveTabWidgetMode`, `useTabIndex` and `PlainTabContent`; Task 4's `SegmentedBar`.
- Behaviour:
  - In `variant='segmented'`, `SegmentedBar` renders above the content in both modes.
  - In pager mode, `renderTabBar={() => null}` and the bar's `onSelect` calls `change`.
  - `appearance`, `tone`, `fit`, `animationDuration`, `disabled` and `backgroundColor` are passed through.
  - `appearance`, `tone` and `fit` have no effect on `underline`.

- [ ] **Step 1: Write the failing tests.**
  - Segmented + pager + tabs:
    - `${id}-segmented` renders.
    - Pressing segment 1 calls `onTabChange(1)` and shows scene 1.
    - No `TabBar` is rendered (the mock's `TabBar` is replaced by a spy component and is never called).
  - Segmented, no tabs, package available: plain, only the bar, no warning.
  - Underline with `appearance="solid"`: the pager underline path is unchanged (`TabBar` spy called) and no segmented
    bar renders.
  - Defaults: segmented with no props uses outline + neutral. The indicator background equals
    `getSegmentColors({appearance:'outline', tone:'neutral'}).indicator`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the wiring.
- [ ] **Step 4:** Run `yarn test`, `yarn typecheck`, `yarn lint`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat(tab-widget): add segmented variant`

### Task 6: Docs and example scenarios

**Files:**
- Modify: `docs/docs/components/tab-widget.md` and
  `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/tab-widget.md`, the Turkish mirror (technical terms
  stay English).
- Create: `examples/consumer-app/src/features/tab-widget-scenarios/components/TabWidgetScenariosScreen.tsx` and
  `index.ts`.
- Modify: `examples/consumer-app/src/features/scenarios/components/ScenarioMenuScreen.tsx`, adding an entry the same
  way the Chip scenarios are registered.

**Interfaces:**
- Consumes: the public `TabWidget` props from Tasks 3–5.
- Docs content:
  - **Install:**
    - `react-native-tab-view` and `react-native-pager-view` are optional and only needed for swipeable pages.
    - Plain-mode behaviour: visited tabs stay mounted.
    - The dev warning.
    - The Metro `transformer.allowOptionalDependencies` note: `@react-native/metro-config` sets it to `true`. Expo
      apps that do not install the package should check the flag.
  - **Props:** the new props table, copied from the spec.
  - **Segmented:** an example with `appearance` / `tone`, `fit`, more than 4 titles and `animationDuration`.
  - **Controlled index:** an example.
- Example screen sections:
  - Segmented in each appearance, plus `tone="primary"`.
  - Five titles scrolling.
  - A "filter" bar without `tabs`, driven by a controlled `index` with a "jump to Pending" button.
  - Segmented with a pager.
  - Plain underline (`pager={false}`).

- [ ] **Step 1:** Write the docs (EN, then TR) and the example screen.
- [ ] **Step 2:** Run `cd docs && node_modules/.bin/docusaurus build`. Expected: success for EN and TR.
- [ ] **Step 3:** Run `yarn typecheck:examples`, `yarn lint`. Expected: PASS.
- [ ] **Step 4: Commit.** `docs(tab-widget): document segmented variant and optional pager`
