# AlertDialog Awaitable Result, Sheet, Content and Button Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `AlertDialog.show()` returns a Promise with the result, and `AlertDialogModel` gains `dismissible`, `buttonLayout`, `content` and `presentation: 'sheet'`, plus `closeOnPress` on the confirm button, without changing any dialog that passes none of them.

**Architecture:** `AlertDialogProvider` creates a one-shot resolver per `show()` call and hands it to `AlertDialogComponent`; the component resolves it on a button press and, from an effect cleanup, with the "closed" value when it unmounts (which covers `hide()`, `autoClose`, outside tap, Android back and replacement by the same `id`). Layout options are rendered by `AlertDialogComponent` from existing `Item`, `Button`, `Separator` and `Modal` props.

**Tech Stack:** React Native, TypeScript, Jest + @testing-library/react-native (render wraps `RottProvider`, so `AlertDialog.show()` works in tests), react-native-reanimated, react-native-keyboard-controller, Docusaurus (EN + TR).

**Spec:** `docs/superpowers/specs/2026-11-30-alert-dialog-promise-design.md`

## Rule: reuse, don't reinvent (maintainer)

| Need | Existing part to use | New? |
| --- | --- | --- |
| Entry point | `AlertDialog.show()` | — (return type only) |
| Options | `AlertDialogModel` fields | new optional fields |
| Buttons | `Button`, `AlertDialogButtonProps` (`variant`, `text`, `onPress`) | `closeOnPress?` |
| Overlay, outside tap, Android back | `Modal` (`disableOutsideClick`, `onClose`, `onRequestClose`) | — |
| Sheet drag handle / swipe | `Modal`'s existing `slideToClose` handle look (`line` icon) and `PanResponderAnimation` | — |
| Keyboard | `react-native-keyboard-controller` (already a dependency) | — |
| Reduce motion | `AccessibilityInfo.isReduceMotionEnabled` | — |

## Global Constraints

- No `confirm()`, `alert()`, `ConfirmOptions`, `tone` or `type`. Everything goes through `AlertDialog.show()`.
- `show()` object form (`buttons` undefined or `{cancelButton, confirmButton}`) → `Promise<boolean>`: `true` on confirm press; `false` on any other close (cancel, Android back, outside tap, `AlertDialog.hide()`, `autoClose`, replacement).
- `show()` array form → `Promise<number | undefined>`: index of the pressed button in the array **as passed** (`null` entries counted); `undefined` on any other close.
- The Promise resolves exactly once per `show()` call; later resolutions are ignored.
- New model fields, all optional: `buttonLayout?: 'horizontal' | 'vertical'` (default `'horizontal'`), `presentation?: 'dialog' | 'sheet'` (default `'dialog'`), `dismissible?: boolean` (default `false`), `content?: ReactNode`. New button field: `closeOnPress?: boolean` (default `false`).
- Defaults are today's `show()` everywhere: confirm press leaves the dialog open unless `closeOnPress`; cancel and array buttons keep closing it; without `dismissible` outside tap and Android back do nothing.
- `buttonLayout='vertical'`: full-width buttons stacked, confirm on top, cancel below; ignored by the array form.
- Sheet: same card anchored to the bottom, full width, top corners rounded, height from content, slides up on open, bottom safe-area inset respected; drag handle and swipe-to-close only when `dismissible`.
- With an input in `content`, the card moves above the soft keyboard (dialog and sheet).
- Reduce motion on → no slide.
- Concurrent dialogs keep stacking through the Modal provider; no queue.
- No visible change for dialogs without the new props: existing AlertDialog snapshots unchanged (never `-u` existing snapshots). No new dependencies. `COMMON.CONFIRM` translations untouched.
- Repo content English (TR docs mirror excepted, technical terms in English); English conventional commits; no AI attribution.
- Gates: `yarn test`, `yarn test:flashlist-v1`, `yarn typecheck`, `yarn lint` (0 errors); `cd docs && npm run build` for the docs task. Unit tests only, no E2E.

## Review Focus

1. `show()` without an `id`: the Modal provider assigns one the dialog never learns, so `AlertDialog.hide(id)` inside the component hides the last modal. Two stacked dialogs without ids must each resolve their own Promise with the right value when the top one is cancelled. Pinned in Task 1.
2. Confirm press then `AlertDialog.hide()`: resolves `true` once and the later unmount does not change it. Pinned in Task 1.
3. Array with a `null` entry before the pressed button: the index matches the caller's array, not the filtered one. Pinned in Task 1.
4. A `show()` with the same `id` while the first is open (today it replaces the children): the first Promise resolves with its "closed" value instead of hanging. Pinned in Task 1.
5. `dismissible` false (default) on a sheet: no handle, no swipe, outside tap and back do nothing. Pinned in Task 2.

---

### Task 1: Awaitable result, `closeOnPress`, `dismissible`

**Files:**
- Modify: `src/features/AlertDialog/models/{alertDialogModel.ts,alertDialogButtonProps.ts,alertDialogContextModel.ts,alertDialogProps.ts}`, `src/features/AlertDialog/providers/AlertDialogProvider.tsx`, `src/features/AlertDialog/components/AlertDialogComponent.tsx`, `src/features/AlertDialog/hooks/useAlertDialog.ts`, `src/features/AlertDialog/index.ts`
- Test: `src/features/AlertDialog/__tests__/AlertDialogPromise.test.tsx` (new)

**Interfaces:**
- Produces:
  - `AlertDialogButtonProps.closeOnPress?: boolean`
  - `AlertDialogModel.dismissible?: boolean`
  - `AlertDialogContextModel.show` with two overloads:
    `show(model: AlertDialogModel & {buttons: Nullable<AlertDialogButtonProps>[]}): Promise<number | undefined>` and
    `show(model: AlertDialogModel): Promise<boolean>`; `hide` and `test` unchanged.
  - The exported `AlertDialog` service object is typed with `AlertDialogContextModel` (not `ReturnType<typeof useAlertDialog>`), so `AlertDialog.show` has the overloads. When the provider is not mounted, `AlertDialog.show` returns a Promise that resolves with the "closed" value (`false` / `undefined`).
  - Internal: `AlertDialogComponent` receives `onResult?: (value: boolean | number | undefined) => void`; it is not part of the public `AlertDialogModel` docs.

- [ ] **Step 1: Write failing tests** (`render` from `src/__tests__/utils/testUtils`; call `AlertDialog.show` inside `act`, press with `fireEvent.press`, await the Promise)
  - `resolves true on confirm and keeps the dialog open` — object form; press `alert-dialog-confirm-button-test-id` → Promise `true`; `alert-dialog-test-id` still rendered; confirm `onPress` called once.
  - `closeOnPress closes after confirm` — `confirmButton.closeOnPress: true` → `true`, dialog gone.
  - `resolves false on cancel` — press `alert-dialog-cancel-button-test-id` → `false`, cancel `onPress` called.
  - `resolves false on hide and autoClose` — `AlertDialog.hide()` → `false`; `autoClose: 1000` with fake timers advanced 1000 → `false`.
  - `resolves once` — confirm press then `AlertDialog.hide()` → stays `true` (a `.then` spy called once).
  - `array form resolves the pressed index as passed` — `buttons: [{text:'COMMON.OK'}, null, {text:'COMMON.BACK'}]`, press the button labelled `formatMessage('COMMON.BACK')` → `2`; another dialog closed with `hide()` → `undefined`.
  - `stacked dialogs resolve separately` — two `show()` calls without `id`, cancel the top one → top resolves `false`, bottom still pending and rendered; then confirm the bottom → `true`.
  - `same id replaces and resolves the first` — `show({id: 900, …})` twice → first resolves `false`, second still pending.
  - `default ignores outside tap and back` — press `outside-tap-area-test-id` → dialog stays, Promise pending; Modal `onRequestClose` (Android back) → stays.
  - `dismissible closes on outside tap and back` — `dismissible: true`: outside tap → `false`; new dialog, `onRequestClose` → `false`; array form outside tap → `undefined`.
  - `without provider resolves closed` — with `alertDialogRef.current` set to `null`, `AlertDialog.show({})` resolves `false`.
- [ ] **Step 2: Run, confirm failure** — `yarn jest src/features/AlertDialog` → new tests FAIL; existing AlertDialog tests and snapshots PASS.
- [ ] **Step 3: Implement**
  - Provider: each `show()` creates a Promise and a one-shot `resolve` (a flag ignores calls after the first) and passes it as `onResult`; passes `disableOutsideClick: !dismissible` and, when `dismissible`, an `onClose` (Modal's outside-tap path needs one). Keep every other Modal prop as today.
  - Component: on confirm press call `onResult(true)` then `onPress`, and `AlertDialog.hide(id)` only when `closeOnPress`; on cancel `onResult(false)`; array buttons `onResult(originalIndex)` where `originalIndex` is the index in the unfiltered array. A `useEffect` whose cleanup calls `onResult(closedValue)` (`false` object form, `undefined` array form), keyed on `onResult`, covers every other close path including replacement by the same `id`.
  - A dialog without an `id` must close itself, not whatever modal is last: give the dialog an id the component knows (the provider may generate one when the caller passes none) — keep the caller's `id` when given.
- [ ] **Step 4: Run** — focused PASS; then all gates; `git status` shows no existing `.snap` change.
- [ ] **Step 5: Commit** — `feat(alert-dialog): return the result from show() and add dismissible and closeOnPress`

### Task 2: `buttonLayout`, `content`, sheet presentation, keyboard

**Files:**
- Modify: `src/features/AlertDialog/models/{alertDialogModel.ts,alertDialogProps.ts}`, `src/features/AlertDialog/components/AlertDialogComponent.tsx`, `src/features/AlertDialog/providers/AlertDialogProvider.tsx`
- Test: `src/features/AlertDialog/__tests__/AlertDialogLayout.test.tsx` (new)

**Interfaces:**
- Consumes: Task 1's `onResult`, `dismissible` and the provider's per-dialog Modal options.
- Produces: `AlertDialogModel.buttonLayout?: 'horizontal' | 'vertical'`, `AlertDialogModel.presentation?: 'dialog' | 'sheet'`, `AlertDialogModel.content?: ReactNode` (same fields on `AlertDialogProps`). testIDs: `alert-dialog-content-test-id` (wrapper around `content`), `alert-dialog-sheet-handle-test-id` (sheet handle).

- [ ] **Step 1: Write failing tests**
  - `vertical layout stacks confirm above cancel` — `buttonLayout: 'vertical'` → the buttons' container is not a row (`flexDirection` `'column'`), confirm button precedes cancel in the tree, both full width; horizontal default still renders the existing row (existing snapshot unchanged).
  - `vertical is ignored by the array form` — array buttons + `buttonLayout: 'vertical'` → same tree as without it.
  - `content renders between text and buttons and stays interactive` — `content: <Button testID='inner' onPress={fn}>x</Button>` → `alert-dialog-content-test-id` comes after the text Label and before the buttons; pressing `inner` calls `fn` and the dialog stays open, Promise pending.
  - `sheet anchors to the bottom` — `presentation: 'sheet'` → card width is the full screen width, bottom-anchored (Modal content not centred: no `justifyContent: 'center'` on the container), top radii set, bottom radii 0.
  - `sheet handle only when dismissible` — sheet without `dismissible` → no `alert-dialog-sheet-handle-test-id`; with `dismissible` → handle present.
  - `reduce motion skips the slide` — mock `AccessibilityInfo.isReduceMotionEnabled` → `true`; sheet opens with no animation (assert the Modal `animationType` is `'none'` or the start offset is 0, whichever the implementation uses — state which in the test name).
- [ ] **Step 2: Run, confirm failure** — `yarn jest src/features/AlertDialog` → new FAIL, others PASS.
- [ ] **Step 3: Implement** in `AlertDialogComponent` and the provider's Modal options: vertical buttons as full-width `Button`s (confirm with its `variant`, cancel `variant='transparent'` link look) with an 8pt gap; `content` in an `Item` after the text block; sheet: provider passes a Modal layout that anchors to the bottom (not centred), the card uses full width, top corners 24 (the Modal sheet radius), bottom padding includes the safe-area bottom inset, slides up over 250 ms unless reduce motion; handle (the `line` icon as Modal's) and swipe-to-close (`PanResponderAnimation`) only when `dismissible`, closing through the same path as outside tap; keyboard: wrap the card so it rises above the keyboard (`react-native-keyboard-controller`, already used by Modal) for both presentations.
- [ ] **Step 4: Run** — focused PASS; all gates; no existing `.snap` change. The keyboard behaviour has no unit test; the controller checks it on the simulator with an input in `content`.
- [ ] **Step 5: Commit** — `feat(alert-dialog): add button layout, content slot and sheet presentation`

### Task 3: Docs (EN + TR)

**Files:**
- Modify: `docs/docs/components/alert-dialog.md`, `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/alert-dialog.md`

- [ ] **Step 1:** EN: a "Waiting for the result" section (`const ok = await AlertDialog.show({...})`, object form `true`/`false` and when `false` happens, array form index/`undefined`, confirm keeps the dialog open unless `closeOnPress`); "Dismissible"; "Button layout" (horizontal default, vertical); "Content" (an input inside, keyboard); "Sheet" (with a `dismissible` example and a note that the handle appears only then); props table rows for the new fields and `closeOnPress`. Real i18n keys only (`COMMON.OK`, `COMMON.CANCEL`, `COMMON.BACK` …).
- [ ] **Step 2:** TR mirror; technical terms and prop names in English; heading ids `{#…}` equal to the EN auto-anchors.
- [ ] **Step 3:** `cd docs && npm run build` → exit 0, no broken links.
- [ ] **Step 4: Commit** — `docs(alert-dialog): document awaiting the result, sheet, content and button layout`
