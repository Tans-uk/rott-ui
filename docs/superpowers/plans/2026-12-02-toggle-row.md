# ToggleRow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a full-width `ToggleRow` settings row (description, locked state, full-row press) and give `ToggleInput` and `Toggle` the same capabilities.

**Architecture:** `Toggle` gains `size`, accessibility, a dimmed disabled look and an internal non-interactive mode. `ToggleRow` (new, in `src/features/Toggle/`) owns the press, the accessibility element, the badge and the lock. `ToggleInput` renders its top row with `ToggleRow`, passing its own look through `CommonUiProps`, `LabelProps` and `size`.

**Tech Stack:** React Native, TypeScript, Reanimated, Jest + React Native Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-02-toggle-row-design.md`

## Global Constraints

- English conventional commits (`feat(toggle): ...`); all repo content English; the TR docs mirror is the exception and keeps technical terms in English.
- No Claude/Anthropic attribution anywhere (no Co-Authored-By, no "Generated with"); the word "claude" in no commit message. Do not rename branches, do not push.
- No E2E. Gates: `yarn test`, `yarn typecheck`, `yarn typecheck:examples`, `yarn lint` (0 errors).
- `Toggle size='md'` (default) styles stay identical to today (64×32 track, 23pt thumb, margin 4 → 36). Its snapshot may change only by added accessibility props.
- `Toggle size='sm'`: 52×32 track, 26pt thumb, thumb margin range 3 → 23, all via `display.px`.
- Disabled `Toggle` (and locked): opacity 0.4 on the switch only, everywhere `Toggle` is used.
- `ToggleRow`: min height 52, padding 16 horizontal / 12 vertical, title `md`, description `sm` secondary colour, badge `Badge tone='neutral' appearance='soft' size='sm'`, lock icon `lock` 16pt muted, directly left of the switch; `toggleSize` default `'sm'`; `pressableRow` default `true`; `bottomSeparator` default `false`.
- `ToggleInput` keeps width 342, title `xl` `grey-900` (maxWidth 236), padding 16/16, `toggleSize='md'`, its own top/middle/bottom separators and input reveal; it never forwards `bottomSeparator` to the row; `pressableRow` defaults to `true`.
- Import `IconSlot` into `ToggleRow` from its file (`../../Input/components/InputField`), never from the `Input` barrel: `Input` already imports `Toggle`, and a barrel import makes a cycle.
- Tests filter `console.warn` by their own text (the harness logs an unrelated SafeAreaView deprecation warning).

## Review Focus

1. Pressing the switch inside a `pressableRow` row → `onToggle` called exactly once, not twice (Task 2 test).
2. `checked` changed by the parent after a row press → the switch animates to the new value; the row keeps no own state (Task 2 test: rerender flips `accessibilityState.checked`).
3. `locked` with `disabled={false}` → still no `onToggle` from row or switch (Task 2 test).
4. Element `title` without `accessibilityLabel` → one dev warning, not one per render (Task 2 test).
5. Existing `ToggleInput` with a string `label` and `disabled` → no toggle from title or row press, input reveal unchanged (Task 3 test).

---

### Task 1: Toggle size, accessibility, disabled look, non-interactive mode

**Files:**
- Modify: `src/features/Toggle/components/Toggle.tsx`, `src/features/Toggle/style/Toggle.style.ts`
- Test: `src/features/Toggle/__tests__/Toggle.test.tsx` (snapshot file updates only by a11y props)

**Interfaces:**
- Produces: `ToggleProps` exported from `src/features/Toggle/components/Toggle.tsx`:
  `{testID?; isOn?; onToggleChange?; disabled?; size?: 'sm' | 'md'; accessibilityLabel?: string; /** @internal */ interactive?: boolean}`.
  `interactive` defaults to `true`; `false` renders no press handler, `accessible={false}`, no role (the row owns them). Also export `type ToggleSize = 'sm' | 'md'`.

- [ ] **Step 1: Write the failing tests** in `Toggle.test.tsx`:
  - `'has the switch role and state'`: `<Toggle isOn disabled />` → the `toggle-container-test-id` node has `accessibilityRole 'switch'`, `accessibilityState {checked: true, disabled: true}`.
  - `'passes accessibilityLabel'`: label `'Wi-Fi'` on the same node.
  - `'dims when disabled'`: `toggle-test-id` has `opacity: 0.4` with `disabled`, no opacity style without it.
  - `'sm size'`: `size='sm'` → `toggle-test-id` style `{width: display.px(52), height: display.px(32)}`; md default `{width: display.px(64), height: display.px(32)}`.
  - `'disabled press does nothing'`: press with `disabled` → `onToggleChange` not called.
  - `'non-interactive'`: `interactive={false}` → press on `toggle-container-test-id` does not call `onToggleChange`; node has `accessible: false` and no role.
- [ ] **Step 2: Run** `yarn jest src/features/Toggle` → new tests FAIL.
- [ ] **Step 3: Implement** in `Toggle.tsx` / `Toggle.style.ts`: size-keyed dimensions and margin range (`md` [4, 36], `sm` [3, 23]); outer `Item` width/height from size; role/state/label on the `Pressable`; opacity 0.4 on the track when disabled; `interactive=false` path. Keep `onToggleChange(!isOn)` on press as today.
- [ ] **Step 4: Run** `yarn jest src/features/Toggle -u` only after confirming the snapshot diff is only `accessibilityRole` / `accessibilityState` / `accessible` props; then `yarn jest src/features` → PASS.
- [ ] **Step 5: Commit** `feat(toggle): add a small size, the switch role and a dimmed disabled look`

### Task 2: ToggleRow

**Files:**
- Create: `src/features/Toggle/components/ToggleRow.tsx`, `src/features/Toggle/models/toggleRowProps.ts`, `src/features/Toggle/models/index.ts`
- Modify: `src/features/Toggle/components/index.ts`, `src/features/Toggle/index.ts` (export models)
- Test: `src/features/Toggle/__tests__/ToggleRow.test.tsx`

**Interfaces:**
- Consumes: `Toggle` with `size`, `interactive`, `accessibilityLabel` (Task 1); `IconSlot`, `inputIconGapNormalizer`, `InputIconProps` from the Input feature (file imports); `Badge`; `Separator`.
- Produces: `ToggleRow: FC<ToggleRowProps>`, exported from the package root, with
  `ToggleRowProps extends CommonUiProps { title: string | LabelProps | ReactNode; description?: string | LabelProps | ReactNode; checked?: boolean; onToggle?: (checked: boolean) => void; disabled?: boolean; locked?: boolean; lockedLabel?: string; pressableRow?: boolean; toggleSize?: ToggleSize; bottomSeparator?: boolean; leftIcon?: InputIconProps; rightIcon?: InputIconProps; size?: Size; accessibilityLabel?: string; testID?: string }`.
  TestIDs: root `testID ?? 'toggle-row'`, switch `${root}-toggle`, lock `${root}-lock`, badge `${root}-badge`, separator `${root}-separator`, description `${root}-description`.

- [ ] **Step 1: Write the failing tests** (`ToggleRow.test.tsx`):
  - renders title and description; badge only with `locked` + `lockedLabel`; lock only with `locked`; `locked` without `lockedLabel` → lock, no badge.
  - row press → `onToggle(true)` once from `checked={false}`; switch press inside the row → called once total.
  - `pressableRow={false}`: row press → not called; switch press → `onToggle(true)`.
  - `disabled`: row and switch press → not called. `locked` (with `disabled` unset) → not called.
  - a11y with `pressableRow`: root role `switch`, state `{checked: false, disabled: false}`; label `'SMS, Required'` for `title='SMS' locked lockedLabel='Required'`; hint = description string; `accessibilityLabel='X'` wins.
  - a11y with `pressableRow={false}`: the switch carries role, state and label; the root has no role.
  - rerender `checked` false → true flips root `accessibilityState.checked` (no internal state).
  - element `title` without `accessibilityLabel`: rendered twice → exactly one `console.warn` containing `'ToggleRow'`.
  - `bottomSeparator` renders `${root}-separator`; absent by default.
  - `rightIcon={{name: 'information', onPress}}`: pressing it calls `onPress`, not `onToggle`.
  - root `minHeight` 52 and `paddingHorizontal`/`paddingVertical` normalized 16/12 (compare with `display.normalize` like other tests).
- [ ] **Step 2: Run** `yarn jest src/features/Toggle/__tests__/ToggleRow.test.tsx` → FAIL.
- [ ] **Step 3: Implement** `ToggleRow` per the spec's Layout/Behaviour/Accessibility. With `pressableRow` the root is the library `Pressable` (pass `flex={0}` or the layout you need — its default is `flex: 1`) and the inner `Toggle` gets `interactive={false}`; otherwise the root is an `Item`. Title/description: string → `Label` with the defaults; `LabelProps` → `Label` with defaults overridden; element → rendered as is. Text of a `LabelProps` is its `text`/children, as `Alert` reads it.
- [ ] **Step 4: Run** the test file, then `yarn typecheck` → PASS.
- [ ] **Step 5: Commit** `feat(toggle): add ToggleRow with description, locked state and full-row press`

### Task 3: ToggleInput delegates to ToggleRow

**Files:**
- Modify: `src/features/Input/components/ToggleInput.tsx`, `src/features/Input/models/toggleInputProps.interface.ts`
- Test: `src/features/Input/__tests__/ToggleInput.test.tsx`

**Interfaces:**
- Consumes: `ToggleRow` / `ToggleRowProps` (Task 2).
- Produces: `ToggleInputProps` gains `description?: ToggleRowProps['description']; locked?: boolean; lockedLabel?: string; pressableRow?: boolean; accessibilityLabel?: string`.

- [ ] **Step 1: Write the failing tests** (append to `ToggleInput.test.tsx`; keep the existing two):
  - element `label` (`<Text>Custom</Text>`): pressing the row toggles (`onToggle(true)`).
  - `description`, `locked` + `lockedLabel` render the description, lock and badge.
  - `disabled` with a string label: pressing the label and the row → not called; with `checked` the `Input` still renders (reveal unchanged).
  - `pressableRow={false}`: label press → not called, switch press → called.
  - `checked` with default `disabledInput` → `toggle-${name}-input-test-id` renders; `bottomSeparator` renders `${name}-bottom-separator-test-id` after the input, and the row has no `-separator` child.
  - Existing testIDs still resolve: `${name}-toggle-test-id` is the switch (pass it as the row's switch testID or keep the id on `Toggle`).
- [ ] **Step 2: Run** `yarn jest src/features/Input` → new tests FAIL.
- [ ] **Step 3: Implement**: replace the top-row `Item` with `ToggleRow` (`title` = string label as `LabelProps` `{text, fontSize: fontSize || 'xl', variant: 'grey-900', maxWidth: 236}`, element label as is; `paddingHorizontal={16} paddingVertical={16}`, `toggleSize='md'`, `size`, icons, new props). Remove the TODO comment. Keep separators and the `Input` reveal unchanged.
- [ ] **Step 4: Run** `yarn test` (all suites) → PASS; any snapshot change must be explained in the report (expected: none outside Toggle's).
- [ ] **Step 5: Commit** `feat(input): let ToggleInput use ToggleRow and take description and locked`

### Task 4: Docs and example app

**Files:**
- Create: `docs/docs/components/toggle-row.md`, `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/toggle-row.md`, `examples/consumer-app/src/features/toggle-row-scenarios/` (screen + index, following `alert-scenarios`)
- Modify: `docs/docs/components/toggle.md` and its TR mirror (`size`, accessibility, dimmed disabled look); `docs/docs/components/input.md` and its TR mirror (toggle section: new props, wider press area); the example `ScenarioMenuScreen` registration.

- [ ] **Step 1:** Write `toggle-row.md` (EN, then TR): props table from the spec, a settings list with `bottomSeparator`, locked with and without `lockedLabel`, `pressableRow={false}`, accessibility notes (element title needs `accessibilityLabel`).
- [ ] **Step 2:** Update `toggle.md` / `input.md` (EN + TR). State the two behaviour changes for existing users: the whole `ToggleInput` top row toggles, and a disabled `Toggle` is dimmed. Fix the existing `toggle.md` claims that `isOn`/`onToggleChange` are required (they are optional in the type).
- [ ] **Step 3:** Add the scenario screen with: plain, with description, locked with label, locked without label, disabled, `pressableRow={false}`, a grouped card with separators, `ToggleInput` with `description` + `locked`.
- [ ] **Step 4: Run** `yarn typecheck:examples`, `yarn lint`, and `cd docs && node_modules/.bin/docusaurus build` → clean.
- [ ] **Step 5: Commit** `docs(toggle): document ToggleRow and add its example scenarios`
