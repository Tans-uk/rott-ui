# Alert title, action, close and auto-dismiss Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `title`, `action`, `onClose`, `autoDismissMs`, `appearance`/`tone`, `announce` and
`closeAccessibilityLabel` to `Alert`. With none of them, `Alert` renders exactly as today.

**Architecture:**
- `Alert` picks one of two paths:
  - **Legacy:** today's markup, untouched.
  - **New:** an internal `AlertContent` component.
- Colours come from a pure `getAlertColors` helper on top of `resolveTone`.
- The timer, the screen-reader state, reduce motion and the announcement live in small hooks inside
  `src/features/Alert/hooks/`.
- The entry and exit animation is a Reanimated `Animated.View` with `entering`/`exiting`, used only when `onClose`
  is given.

**Tech Stack:** React Native, TypeScript, Reanimated 4, Jest + `@testing-library/react-native`.

**Spec:** `docs/superpowers/specs/2026-12-02-alert-title-action-dismiss-design.md` (the authority; read it first).

## Global Constraints

- **Language:** all repo content in English (code, comments, tests, docs EN), except the TR docs mirror.
- **Commits:** English conventional commits, e.g. `feat(alert): ...`.
- **No attribution or "claude":**
  - No Claude/Anthropic attribution anywhere: no `Co-Authored-By`, no "Generated with".
  - The word "claude" appears in no commit message or branch name.
- **Backward compatibility:**
  - A render with none of the new props is identical to today's.
  - `src/features/Alert/__tests__/__snapshots__` must not change.
  - The new path triggers on: `title`, `action`, `onClose`, `autoDismissMs`, `appearance`, `announce`.
  - `tone`, `closeAccessibilityLabel` and `borderRadius` alone stay legacy.
- **Values:**
  - Padding: 16 horizontal / 12 vertical, gap 12.
  - Radius:
    - With `appearance` set, it defaults to 12.
    - With `appearance` unset, it stays 0.
    - `borderRadius` always overrides.
  - The X:
    - The `remove-big` icon, 20pt, with a touch target of at least 44×44.
    - testID `alert-close`.
  - The action: testID default `alert-action`, touch target at least 44pt tall.
  - Root testID default: `alert-test-id`.
  - Animation: 200 ms.
  - i18n key: `COMMON.CLOSE`, "Close" (en-US) / "Kapat" (tr-TR).
- **Gates for every task:**
  - `yarn test src/features/Alert`, `yarn typecheck`, `yarn lint` (0 errors).
  - The last task also runs the full `yarn test`, `yarn typecheck:examples` and the docs build.
  - Never run E2E.

## Review Focus

1. **`onClose` changes identity on every parent render** (inline arrow): the auto-dismiss timer must not restart.
   Keep the latest `onClose` in a ref. Task 3 adds a test that re-renders with a new `onClose` mid-way and expects one
   call, at the original deadline.
2. **The banner unmounts while the screen-reader check is still pending:** no state update and no timer after
   unmount. Task 3 adds a test.
3. **`autoDismissMs` changes from 3000 to `undefined` mid-way:** the pending timer is cleared and `onClose` is never
   called. Task 3 adds a test.
4. **`text` given as `LabelProps` with its own `variant` on the new path:** the app's colour wins over the tone
   foreground. Task 2 adds a test.
5. **`action.text` is long:** it wraps and never pushes the X off the banner. The X column has a fixed width and
   the text column has `flex: 1`. Task 2 checks the style.

---

### Task 1: Model, colours, i18n and path selection

**Files:**
- Modify: `src/features/Alert/models/alertModel.ts`
- Create: `src/features/Alert/utils/getAlertColors.ts`, `src/features/Alert/utils/isLegacyAlert.ts`,
  `src/features/Alert/utils/index.ts`
- Modify: `src/libs/i18n/en-US.json`, `src/libs/i18n/tr-TR.json` (add `COMMON.CLOSE`)
- Test: `src/features/Alert/__tests__/alertUtils.test.ts`

**Interfaces:**
- **Produces** these fields on `AlertModel`:
  ```ts
  variant?: Variant            // now optional
  title?: string
  action?: AlertAction         // export interface AlertAction {text: string; onPress: () => void; testID?: string}
  onClose?: () => void
  autoDismissMs?: number
  appearance?: AlertAppearance // export type AlertAppearance = 'solid' | 'soft'
  tone?: TThemeTone
  announce?: boolean
  closeAccessibilityLabel?: string
  ```
  `size` and the other existing fields stay unchanged.
- **Produces** `isLegacyAlert(props: AlertModel): boolean`. It is true when none of `title`, `action`, `onClose`,
  `autoDismissMs`, `appearance`, `announce` is defined.
- **Produces** `getAlertColors({appearance, tone, variant}): {background: string; foreground: string}`:
  - **`appearance` set:** `resolveTone(resolvedTone, appearance)`. `resolvedTone` is:
    - `tone`, when given;
    - else `variant`, when it is a built-in tone name or a key of `themeConfig.tones`;
    - else `'neutral'`.
  - **`appearance` undefined:** `background` is `colorFromVariant(variant)` and `foreground` is the theme's `white`.
    Fall back to `defaultThemeConfig`, like `getChipColors`.
  - **Variant is not a tone:** do not trigger `resolveTone`'s unknown-tone warning; check first.

- [ ] **Step 1: Write the failing tests** in `alertUtils.test.ts`:
  - `isLegacyAlert` is true for `{text, size, variant}` and for `{..., tone: 'success'}`.
  - `isLegacyAlert` is false for each of the six trigger props alone.
  - `getAlertColors({appearance: 'soft', tone: 'success'})` equals `resolveTone('success', 'soft')`.
  - `getAlertColors({appearance: 'solid', variant: 'danger'})` equals `resolveTone('danger', 'solid')`.
  - `getAlertColors({appearance: 'soft', variant: 'grey-800'})` equals `resolveTone('neutral', 'soft')`, and
    `console.warn` is not called.
  - `getAlertColors({variant: 'warning'})` equals `{background: colorFromVariant('warning'), foreground: <white>}`.
- [ ] **Step 2: Run and see them fail.** Run `yarn test src/features/Alert/__tests__/alertUtils.test.ts`. Expected:
  FAIL (module not found).
- [ ] **Step 3: Implement** the model fields, both utils and the two i18n keys. Re-export the new types from
  `models/index.ts`.
- [ ] **Step 4: Run the gates.** `yarn test src/features/Alert` passes, including the unchanged existing snapshot.
  `yarn typecheck` and `yarn lint` are clean.
- [ ] **Step 5: Commit.** `feat(alert): add the new alert props, tone colours and close label`

### Task 2: New layout (`AlertContent`)

**Files:**
- Create: `src/features/Alert/components/AlertContent.tsx`
- Modify: `src/features/Alert/components/Alert.tsx`: branch on `isLegacyAlert`; the legacy JSX stays byte-identical.
- Test: `src/features/Alert/__tests__/AlertContent.test.tsx`

**Interfaces:**
- **Consumes:** Task 1's `AlertModel`, `isLegacyAlert` and `getAlertColors`.
- **Produces:** `AlertContent: FC<AlertProps>`, rendered by `Alert` when `isLegacyAlert` is false. In this task it
  has no timer, no animation and no announcement.

**Layout and behaviour (spec *Layout* and *Which path renders*):**
- **Root:**
  - A row with `accessibilityRole="alert"` and testID `testID || 'alert-test-id'`.
  - Background from `getAlertColors`; radius per Global Constraints.
- **Left icon:** optional, `variant`/colour = foreground, unless `leftIcon` sets it.
- **Text column (`flex: 1`):**
  - `title`, bold.
  - The message (`text`, string or `LabelProps` as today).
  - The `action` text button: bold, foreground colour, `accessibilityRole="button"`, testID
    `action.testID ?? 'alert-action'`, hit area at least 44pt tall.
- **X:** only with `onClose`.
  - `remove-big`, 20pt, foreground colour.
  - A 44×44 pressable, `accessibilityRole="button"`, testID `alert-close`.
  - `accessibilityLabel={closeAccessibilityLabel ?? formatMessage('COMMON.CLOSE')}`.
- **`rightIcon` together with `onClose`:** `rightIcon` is not rendered, and a one-time `__DEV__` `console.warn` is
  logged.
- **Without `onClose`:** `rightIcon` renders as on the legacy path.

- [ ] **Step 1: Write the failing tests:**
  - The title renders.
  - The action renders; pressing it calls `action.onPress` once and does not call `onClose`.
  - A custom `action.testID` is used.
  - The X appears only with `onClose`, and pressing it calls `onClose` once.
  - The X label:
    - is "Close" by default under the en-US language;
    - is `closeAccessibilityLabel` when given.
  - `rightIcon` + `onClose`: no `alert-right-icon`, and `console.warn` is called once across two renders.
  - Root:
    - `accessibilityRole` is `'alert'`.
    - `borderRadius` is 12 with `appearance`, 0 without (with `title` only), and `borderRadius={4}` wins.
  - The soft success background equals `resolveTone('success').background`.
  - Review Focus 4: `text={{text: 'x', variant: 'danger'}}` keeps `danger` on the message label.
  - Review Focus 5: the text column has `flex: 1`; the X wrapper has a fixed width of 44.
- [ ] **Step 2: Run and see them fail.** `yarn test src/features/Alert/__tests__/AlertContent.test.tsx` fails.
- [ ] **Step 3: Implement** `AlertContent` and the branch in `Alert`.
- [ ] **Step 4: Run the gates.** The existing `Alert.test.tsx` and its snapshot are unchanged and green. Typecheck
  and lint are clean.
- [ ] **Step 5: Commit.** `feat(alert): render title, action and close button`

### Task 3: Auto-dismiss and the screen-reader rule

**Files:**
- Create: `src/features/Alert/hooks/useScreenReaderEnabled.ts`, `src/features/Alert/hooks/useAutoDismiss.ts`,
  `src/features/Alert/hooks/index.ts`
- Modify: `AlertContent.tsx`
- Test: `src/features/Alert/__tests__/useAutoDismiss.test.tsx`

**Interfaces:**
- **Produces** `useScreenReaderEnabled(): boolean | undefined`:
  - `undefined` until `AccessibilityInfo.isScreenReaderEnabled()` resolves; a rejection counts as `false`.
  - It then follows the `screenReaderChanged` event.
  - No state update after unmount.
- **Produces** `useAutoDismiss(autoDismissMs: number | undefined, onClose: (() => void) | undefined): void`. The
  timer runs only when all of these hold:
  - `autoDismissMs` is finite and > 0;
  - `onClose` is defined;
  - the screen reader is exactly `false`.
  - **Restarts:** the timer restarts on an `autoDismissMs` change, and fresh and full-length when the screen reader
    goes from on to off.
  - **Cancels:** the timer is cancelled when the screen reader turns on, and on unmount.
  - **`onClose` identity:** the latest `onClose` is kept in a ref, so a change of identity does not restart the
    timer.
  - **Without `onClose`:** a positive `autoDismissMs` logs a one-time `__DEV__` `console.warn`.

- [ ] **Step 1: Write the failing tests.** Use fake timers, mock `AccessibilityInfo.isScreenReaderEnabled` and
  `addEventListener`, and flush promises.
  - **Screen reader off (resolves `false`):** `onClose` is called once at 3000 ms and not at 2999.
  - **Before the check resolves:** no call, even after 10 s of fake time.
  - **Screen reader on (`true`):** no call after 10 s. Emitting `screenReaderChanged(false)` then gives a call
    exactly 3000 ms later.
  - **Turned on mid-timer:** emit `true` at 1000 ms, then advance 5000 ms; no call.
  - **Invalid values:** `autoDismissMs` 0, -1, `NaN`, `Infinity` → never called.
  - **No `onClose`:** a warning is logged once.
  - **Review Focus 1:** re-render with a new `onClose` at 1500 ms; only the new one is called, once, at 3000 ms.
  - **Review Focus 2:** unmount before the check resolves; no warning about updates on an unmounted component, and
    no call.
  - **Review Focus 3:** change `autoDismissMs` to `undefined` at 1000 ms; never called.
  - **Restart on change:** change 3000 → 5000 at 1000 ms; called at 6000 ms total.
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement** both hooks and call `useAutoDismiss(autoDismissMs, onClose)` in `AlertContent`.
- [ ] **Step 4: Run the gates.**
- [ ] **Step 5: Commit.** `feat(alert): auto-dismiss that waits while a screen reader is on`

### Task 4: Entry/exit animation and the announcement

**Files:**
- **Move:** `src/features/TabWidget/hooks/useReduceMotion.ts` to `src/hooks/useReduceMotion.ts`.
  - Keep it **out of** the public exports: do not add it to `src/hooks/index.ts` if that file is re-exported by
    `src/index.tsx`; import it by path.
  - Update the TabWidget imports, and move its test if one exists.
- Create: `src/features/Alert/hooks/useAnnounce.ts`
- Modify: `AlertContent.tsx`; `jest.setup.ts`, if the Reanimated mock lacks a chainable `FadeInDown` / `FadeOut`
  (`.duration()` must return a builder; both the default and the named exports).
- Test: `src/features/Alert/__tests__/AlertAnimation.test.tsx`

**Interfaces:**
- **Produces** `useAnnounce(enabled: boolean, message: string): void`. On mount, when `enabled`, and only on iOS
  (`Platform.OS === 'ios'`), it calls `AccessibilityInfo.announceForAccessibility(message)` once. Later prop changes
  do not announce again.
- **Announced string:** `[title, messageText].filter(Boolean).join('. ')`. `messageText` is `text` or `text.text`.
- **Android:** when `announce` is set, the root gets `accessibilityLiveRegion="polite"`.
- **Animation, with `onClose` only:** the root becomes `Animated.View`:
  - `entering={FadeInDown.duration(200)}` and `exiting={FadeOut.duration(200)}`.
  - Both are `undefined` when reduce motion is on.
- **Without `onClose`:** a plain view; no `Animated.View`.

- [ ] **Step 1: Write the failing tests:**
  - With `onClose`, the root has `entering`/`exiting` defined. Without it, they are undefined.
  - With reduce motion on (mock `isReduceMotionEnabled` → true, flush), both are undefined.
  - `announce` on iOS: `announceForAccessibility` is called once with `"Connection lost. The record could not be
    sent."`. It is not called again after a re-render with a new title, and not called when `announce` is false.
  - `announce` on Android (`Platform.OS = 'android'`): the root has `accessibilityLiveRegion` `'polite'`, and
    `announceForAccessibility` is not called.
  - The TabWidget suites still pass after the hook move.
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the gates.** Also run `yarn test src/features/TabWidget`.
- [ ] **Step 5: Commit.** `feat(alert): animate dismissible alerts and announce on request`

### Task 5: Docs and example scenario screen

**Files:**
- Modify: `docs/docs/components/alert.md` and `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/alert.md`.
- Create: `examples/consumer-app/src/features/alert-scenarios/`, following the `tab-widget-scenarios` layout
  (`components/AlertScenariosScreen.tsx`, `components/index.ts`, `index.ts`).
- Modify: `examples/consumer-app/src/features/scenarios/components/ScenarioMenuScreen.tsx`: add the entry
  `key: 'alert'`, `title: 'Alert'`.

**Docs content (spec *Docs and example*):**
- The props table with every new prop and its default.
- Soft and solid per tone.
- The parent-owned dismissal pattern, with a `useState` example: `{visible && <Alert ... onClose={() =>
  setVisible(false)} autoDismissMs={4000} />}`.
- The rule that `autoDismissMs` waits while a screen reader is on.
- `announce`.
- That `rightIcon` is hidden when `onClose` is set.

**Example screen cases:**
1. Legacy.
2. Soft for each built-in tone.
3. Solid with a title.
4. Title + action + close.
5. Auto-dismiss with a "show again" button.
6. `announce`.

- [ ] **Step 1: Write the docs and the example screen.**
- [ ] **Step 2: Run the gates:**
  - `yarn test`: all suites green; snapshots unchanged except the new ones.
  - `yarn typecheck`, `yarn typecheck:examples`, `yarn lint`.
  - `cd docs && node_modules/.bin/docusaurus build`: EN + TR OK.
- [ ] **Step 3: Commit.** `docs(alert): document title, action, close and auto-dismiss`
