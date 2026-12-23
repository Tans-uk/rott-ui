# Bar Text Limit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** The labels in the library's bars grow with the system text size up to 1.3 times and no
further, with one setting in `rott.config` to change or remove that limit.

**Architecture:** A new field `layout.barMaxFontSizeMultiplier` in the theme config, merged like
`layout.sideBar`. One helper reads it; each bar label passes it to React Native's
`maxFontSizeMultiplier` before the app's own label props are spread. Nothing measures text.

**Tech Stack:** React Native 0.81 (library), TypeScript, ts-jest, Docusaurus docs; example app on
React Native 0.80.

**Spec:** `docs/superpowers/specs/2026-12-23-bar-text-limit-design.md`

## Global Constraints

- Default limit `1.3`. `0` removes the limit; the value is passed to `maxFontSizeMultiplier` as is.
- Per field, `rott.config` wins over `RottProvider`'s `config` (as `layout.sideBar`).
- A label prop the app gives for one label wins over the setting.
- The side bar's menu item (`SideBarMenuItem`) never exceeds `2`, also when the setting is `0`.
- No shrinking at run time: no `adjustsFontSizeToFit`, no `minimumFontScale`, no measuring, no
  state that depends on text size. Bar heights do not change.
- Nothing changes at the default text size: existing snapshots stay as they are.
- All code, comments, tests and docs in English (the Turkish docs mirror excepted).
- Conventional commits in English, body lines at most 100 characters, no attribution lines, the
  word "claude" nowhere. Stage by path. No push.
- Jest only as: `NODE_OPTIONS=--max-old-space-size=2048 yarn jest --ci --maxWorkers=2
  --workerIdleMemoryLimit=1GB <paths>`, one run at a time.

## Review Focus

- A `RottProvider` `config` that sets only `layout.barMaxFontSizeMultiplier` must not lose
  `layout.sideBar`, and the other way round (per-field merge).
- A `rott.config` that spreads `...defaultThemeConfig` must not block a provider value (the
  "differs from the default" filter in `userLayout.ts` must know the new default).
- `0` must reach the label as `0`, not be replaced by the default (`??`, not `||`).
- A label prop of the app set to `undefined` (for example `title={{text, maxFontSizeMultiplier:
  undefined}}`) : the spread then removes the limit for that label; decide and test what happens.
- `SideBarMenuItem` with the setting above 2, at 2, below 2 and at 0.

---

### Task 1: The setting and the bar labels (library)

**Files:**

- Modify: `src/models/themeConfig.interface.ts` (the `layout` section)
- Modify: `src/providers/defaultThemeConfig.ts` (`layout: {sideBar: 'auto'}`)
- Modify: `src/theme/mergeLayout.ts`
- Create: `src/utils/barTextLimit.ts` (export it from `src/utils/index.ts` only if the file's
  neighbours are exported there for internal use; it is not public API)
- Modify: `src/features/Header/components/Header.tsx` (title and subtitle labels)
- Modify: `src/features/TabWidget/components/TabWidgetItem.tsx`, `UnderlineBar.tsx`,
  `SegmentedBar.tsx` (tab title labels)
- Modify: `src/features/BottomMenu/components/BottomMenuItemContent.tsx` (title label)
- Modify: `src/features/BottomMenu/components/SideBarMenuItem.tsx` (`TITLE`)
- Modify: `src/features/Common/components/CommonItem.tsx` (trailing text label)
- Test: `src/theme/__tests__/mergeLayout.test.ts`, `src/theme/__tests__/theme.layout.test.ts`,
  a new `src/utils/__tests__/barTextLimit.test.ts` (or beside the helper, as the folder does),
  and the existing test files of the five components.

**Interfaces:**

- Produces: `ThemeConfig['layout']['barMaxFontSizeMultiplier']?: number`.
- Produces: `barTextLimit(): number` reads `themeConfig.layout?.barMaxFontSizeMultiplier` and
  falls back to `1.3` only when it is `undefined`.
- Produces: `sideBarTextLimit(): number`: the same value, but `2` when it is `0` or above `2`.

- [ ] **Step 1: Tests for the config.** In `mergeLayout.test.ts`: an override with only
      `barMaxFontSizeMultiplier` keeps the base's `sideBar`; an override with only `sideBar` keeps
      the base's `barMaxFontSizeMultiplier`; `0` overrides `1.3`; `undefined` does not. In
      `theme.layout.test.ts`: the default theme has `1.3`.
- [ ] **Step 2: Run them, see them fail.**
- [ ] **Step 3: Implement the config.** Add the field with a JSDoc that says what the value means
      (`0`: no limit; 1 or more: the limit; which labels it covers), the default, and the merge of
      the new field in `mergeLayout`. `userLayout.ts` needs no change if its filter already
      compares each field with the default: check that it does, and say so in the report.
- [ ] **Step 4: Tests for the helper**: default `1.3`; a configured `1.5`; `0` stays `0`;
      `sideBarTextLimit` for the setting `1.3` → `1.3`, `2.5` → `2`, `2` → `2`, `0` → `2`.
- [ ] **Step 5: Implement the helper**, see the tests pass.
- [ ] **Step 6: Tests for the labels.** For each of: Header title, Header subtitle, the tab title
      of `TabWidgetItem`, `UnderlineBar` and `SegmentedBar`, the `BottomMenu` item title, the
      `CommonItem` trailing text:
      - by default the label's `maxFontSizeMultiplier` is `1.3`;
      - with the setting at `0` (set it the way `SideBar.test.tsx` sets `layout.sideBar` for a
        test, and restore it) it is `0`;
      - where the component takes label props (`Header` `title` / `subTitle` as an object,
        `BottomMenu` `titleProps`, `CommonItem` `trailingText` as an object), a
        `maxFontSizeMultiplier: 1.8` given there wins.
      For `SideBarMenuItem`: `1.3` by default, `2` with the setting at `0`.
- [ ] **Step 7: Run them, see them fail.**
- [ ] **Step 8: Implement.** Pass `maxFontSizeMultiplier={barTextLimit()}` on each label, before
      the spread of the app's label props. `SideBarMenuItem`'s `TITLE` constant becomes a value
      read at render with `sideBarTextLimit()`; update its comment.
- [ ] **Step 9: Run the changed tests, `yarn typecheck`, `yarn lint`, `yarn format:check`.**
      Snapshots: a snapshot that now shows `maxFontSizeMultiplier={1.3}` on a bar label is the
      intended change and may be updated; any other snapshot difference is a defect. List each
      updated snapshot in the report.
- [ ] **Step 10: Commit**:
      `feat(layout): limit how far bar labels grow with large system text`

### Task 2: The example app stops shrinking its labels

Depends on a device look by the orchestrator at large text, whose findings are added to this
task's brief before it is dispatched.

**Files:**

- Modify: `examples/consumer-app/src/navigation/TabBar.tsx`
- Modify: `examples/consumer-app/src/features/home/Gallery.tsx`
- Modify: `examples/consumer-app/src/features/components/template/PageHeader.tsx`
- Modify: `examples/consumer-app/src/features/theme/ThemeScreen.tsx`
- Modify: `examples/consumer-app/src/features/wallet/WalletScreen.tsx`
- Modify: `examples/consumer-app/src/features/wallet/send/ReviewStep.tsx`
- Modify: `examples/consumer-app/src/ui/useLargeText.ts` (`NAME_MIN_SCALE` goes when unused)
- Test: the test files beside those screens.

- [ ] **Step 1:** Remove `adjustsFontSizeToFit` and `minimumFontScale` from the six places; each
      label keeps `numberOfLines` and gets the limit the brief names for it.
- [ ] **Step 2:** Update the tests that assert the removed props; run the app's suite for the
      changed files; `yarn lint` in the app; `yarn typecheck:examples` at the root.
- [ ] **Step 3: Commit**: `fix(example): limit large text in the app's own labels, without shrinking`

### Task 3: Docs (orchestrator, after the device pass)

`docs/docs/theming/rott-config.md` (the `layout` table and example), `header.md`, `tab-widget.md`,
`bottom-menu.md`, `common.md`, the 0.18.0 release notes, and the Turkish mirrors. Docs build in
both languages.
