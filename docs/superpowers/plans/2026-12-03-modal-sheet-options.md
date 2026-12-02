# Modal Sheet Options Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let apps set the sheet's top radius and choose, show or hide its handle, per modal or app-wide through `rott.config`.

**Architecture:** `ThemeConfig` gains a `modal` section, merged like `tones`. A pure helper resolves prop → config → default. `ModalComponent` and `ModalContentContainer` read the resolved radius instead of the fixed 24, and render the handle from a visibility matrix with two variants.

**Tech Stack:** React Native, TypeScript, Reanimated, Jest + React Native Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-03-modal-sheet-options-design.md`

## Global Constraints

- English conventional commits; all repo content English; the TR docs mirror is the exception and keeps technical terms in English.
- No Claude/Anthropic attribution anywhere; the word "claude" in no commit message. No push. No E2E. Gates: `yarn test`, `yarn typecheck`, `yarn typecheck:examples`, `yarn lint` (0 errors).
- Anti-goal: no visual or behavioural change for an app that passes none of the new props and has no `modal` config. Existing Modal snapshots stay unchanged.
- Defaults: `sheetRadius` 24, `handleVariant` `'strip'`, `showHandle` = `slideToClose`. Precedence: prop → `rott.config` `modal` → library default. `fullScreen` radius stays 0 and never draws a handle.
- `'pill'`: band 24pt tall, transparent; pill 40×4, radius 2, colour `neutral-alpha-200`, 8pt from the band top; band testID `slide-to-close-button-test-id`; with `slideToClose` the pan handlers sit on the band, with `hitSlop` making the target ≥ 44pt.
- `'strip'`: today's markup unchanged (same testID, `panResponderBackgroundColor`, 40×40 `line` icon).
- Visibility: slideToClose off + showHandle true → handle, no pan handlers; slideToClose on + showHandle false → invisible band of the variant's height keeping the pan handlers, no icon/pill. Handles are not accessibility elements.

## Review Focus

1. `sheetRadius={0}` → corners square (0 is a valid value, not "unset") — Task 2 test.
2. `rott.config` `modal: {sheetRadius: 16}` only → `handleVariant` still `'strip'` — Task 1 test.
3. `showHandle={false}` with `slideToClose` and `'pill'` → the band keeps pan handlers and renders no pill — Task 2 test.
4. Provider `config.modal` and `rott.config` `modal` both set → same precedence as tones (defaults → provider → rott.config) — Task 1 test.
5. Toggling `fullScreen` with `sheetRadius={16}` → radius 0, no handle — Task 2 test.

---

### Task 1: `modal` config section and the resolver

**Files:**
- Modify: `src/models/themeConfig.interface.ts`, `src/providers/defaultThemeConfig.ts`, `src/theme/theme.ts`, `src/providers/RottProvider.tsx`
- Create: `src/features/Modal/utils/resolveSheetOptions.ts` (export from the utils index), `src/features/Modal/models/` types if needed
- Test: `src/features/Modal/__tests__/resolveSheetOptions.test.ts`, a RottProvider/theme merge test next to the existing ones

**Interfaces:**
- Produces:
  - `export type ModalHandleVariant = 'strip' | 'pill'`
  - `ThemeConfig.modal?: {sheetRadius?: number; handleVariant?: ModalHandleVariant}`; `defaultThemeConfig.modal = {sheetRadius: 24, handleVariant: 'strip'}`; `themeConfig.modal` always fully populated after merge.
  - `resolveSheetOptions(props: {sheetRadius?: number; handleVariant?: ModalHandleVariant; showHandle?: boolean; slideToClose?: boolean; fullScreen?: boolean}, config?: ThemeConfig['modal']): {radius: number; handleVariant: ModalHandleVariant; handle: 'none' | 'visible' | 'invisible'; draggable: boolean}`

- [ ] **Step 1: Failing tests** (`resolveSheetOptions.test.ts`):
  - defaults → `{radius: 24, handleVariant: 'strip', handle: 'none', draggable: false}`
  - `sheetRadius: 0` → radius 0; config `{sheetRadius: 16}` → 16; prop 20 + config 16 → 20
  - `fullScreen` → radius 0, handle `'none'`, draggable false (whatever else is set)
  - matrix: `{slideToClose: true}` → visible, draggable; `{showHandle: true}` → visible, not draggable; `{slideToClose: true, showHandle: false}` → invisible, draggable; `{showHandle: false}` → none
  - config `{handleVariant: 'pill'}` → pill; prop `'strip'` beats it
  - merge test: rott.config/provider `modal: {sheetRadius: 16}` → `themeConfig.modal` `{sheetRadius: 16, handleVariant: 'strip'}`; no section → `{24, 'strip'}`; provider and rott.config both set → rott.config wins per field (as tones).
- [ ] **Step 2: Run** `yarn jest src/features/Modal src/providers` → FAIL.
- [ ] **Step 3: Implement** the type, defaults, merge in `theme.ts` and `RottProvider` (follow the `tones` pattern: defaults → provider → rott.config, per field), and the pure resolver.
- [ ] **Step 4: Run** `yarn test`, `yarn typecheck` → PASS, no snapshot change.
- [ ] **Step 5: Commit** `feat(modal): add the modal config section and sheet option resolver`

### Task 2: Render the radius and the handle

**Files:**
- Modify: `src/features/Modal/models/modalProps.ts`, `src/features/Modal/components/ModalComponent.tsx`, `src/features/Modal/components/ModalContainer.tsx`
- Test: `src/features/Modal/__tests__/ModalSheetOptions.test.tsx`

**Interfaces:**
- Consumes: `resolveSheetOptions`, `themeConfig.modal`, `ModalHandleVariant` (Task 1).
- Produces: `ModalProps` gains `sheetRadius?: number; showHandle?: boolean; handleVariant?: ModalHandleVariant`. `ModalContentContainer` takes a `radius: number` prop instead of computing `fullScreen ? 0 : 24`.

- [ ] **Step 1: Failing tests** (`ModalSheetOptions.test.tsx`, render the modal as existing Modal tests do):
  - `sheetRadius={16}` → the content container, the header area and the strip each have `borderTopStartRadius: 16` and `borderTopEndRadius: 16` (normalized like today's 24 if the Item normalizes radius); `sheetRadius={0}` → 0; `fullScreen` → 0.
  - config `modal.sheetRadius` 16 (via RottProvider config) → 16; prop beats it.
  - `handleVariant='pill'` + `showHandle` → band `slide-to-close-button-test-id` has no pan handler props (`onResponderGrant`/`onStartShouldSetResponder` absent), height 24, contains a 40×4 pill with `neutral-alpha-200` background, no `line` icon.
  - `'pill'` + `slideToClose` → band has pan handlers and `hitSlop` with top+bottom ≥ 20.
  - `slideToClose` + `showHandle={false}` → band present with pan handlers, no icon and no pill (both variants).
  - `showHandle` without `slideToClose`, `'strip'` → strip with the `line` icon, no pan handlers.
  - `fullScreen` + `showHandle` → no band.
  - existing Modal snapshots unchanged (run the existing suite).
- [ ] **Step 2: Run** `yarn jest src/features/Modal` → FAIL.
- [ ] **Step 3: Implement**: call `resolveSheetOptions(props, themeConfig.modal)` in `ModalComponent`; replace every `fullScreen ? 0 : 24` (4 sites) with the resolved radius; render the band per `handle`/`handleVariant`; spread `panResponder.panHandlers` only when `draggable`; keep the strip markup byte-identical for the default path.
- [ ] **Step 4: Run** `yarn test`, `yarn typecheck`, `yarn lint` → PASS, no snapshot change.
- [ ] **Step 5: Commit** `feat(modal): add sheetRadius, showHandle and a pill handle`

### Task 3: Docs and example

**Files:**
- Modify: `docs/docs/components/modal.md`, `docs/docs/theming/rott-config.md` and their TR mirrors under `docs/i18n/tr/docusaurus-plugin-content-docs/current/`
- Create: `examples/consumer-app/src/features/modal-scenarios/` (pattern: `toggle-row-scenarios`), registered in `ScenarioMenuScreen`

- [ ] **Step 1:** `modal.md` (EN, then TR): the three props with defaults, precedence, the visibility matrix as a table, the `'strip'`/`'pill'` looks, a `rott.config` example `modal: {sheetRadius: 16, handleVariant: 'pill'}`.
- [ ] **Step 2:** `rott-config.md` (EN + TR): the new `modal` section and its defaults.
- [ ] **Step 3:** Scenario screen with buttons opening: default sheet; `sheetRadius={16}` + `'pill'` + `showHandle` (no drag); `'pill'` + `slideToClose`; `slideToClose` + `showHandle={false}`. Readable on the dark Container (light cards, `overflowHidden`).
- [ ] **Step 4: Run** `yarn typecheck:examples`, `yarn lint`, `cd docs && node_modules/.bin/docusaurus build` → clean.
- [ ] **Step 5: Commit** `docs(modal): document sheet radius and handle options and add scenarios`
