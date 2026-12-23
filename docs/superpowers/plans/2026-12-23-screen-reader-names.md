# Screen Reader Names Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every control the library draws can be reached with a screen reader and has a name.

**Architecture:** Five rules from the spec. A grouping wrapper leaves the accessibility tree; the
library names its own controls through the i18n files; a text field takes its visible label as its
name; a row offers its inner pressable icons as accessibility actions; one shared helper warns in
development where only the app can give the name.

**Tech Stack:** React Native 0.81 (library), TypeScript, ts-jest; example app on React Native 0.80.

**Spec:** `docs/superpowers/specs/2026-12-23-screen-reader-names-design.md`. The audit behind it,
with file and line for every control: `.superpowers/sdd/a11y-audit.md` (not in git).

## Global Constraints

- Scope is "reachable and named". No roles, states, announcements or escape gestures, except: a
  control that the library names in this work also gets `accessibilityRole='button'` when it is a
  button.
- No invented names. `input-left-icon` / `input-right-icon` as accessible names go.
- Nothing changes for sighted use: no layout, no press behaviour, no visible text, no testID.
- A name the app passes (`accessibilityLabel`) always wins over the library's.
- Warnings: only through the shared helper, only when `__DEV__` is true, once per message, with
  `console.warn`, text starting with `[rott-ui] <Component>: `. Never in a release build.
- The library's own suites must end with no console output: a test that draws an unnamed control
  on purpose spies on `console.warn` and asserts the call.
- Names come from `src/libs/i18n/en-US.json` and `tr-TR.json` through `formatMessage`; both files
  get every new key. The existing keys `COMMON.CLOSE`, `COMMON.BACK`, `COMMON.CLEAR` and
  `COMMON.SELECT.DATE` are used where the spec's table names them.
- All code, comments, tests and docs in English (Turkish only in `tr-TR.json` and the docs mirror).
- Conventional commits in English, body lines at most 100 characters, no attribution lines, the
  word "claude" nowhere. Stage by path. No push.
- Jest only as: `NODE_OPTIONS=--max-old-space-size=2048 yarn jest --ci --maxWorkers=2
  --workerIdleMemoryLimit=1GB <paths>`, one run at a time.

## Review Focus

- A sheet whose body no longer is an accessibility element must still take the press it took
  before (the wrapper's `onPress` stays), on iOS and Android.
- An app's own `accessibilityLabel` must still win everywhere a library name is added, also an
  empty string passed on purpose.
- The warning must not fire for a control that has a name by its text, and must fire once, not at
  every render or for every instance in a list.
- A field's name must follow a label that changes (language switch), and a label given as an
  object.
- A row's accessibility actions must call the icon's `onPress`, and the row's own press must still
  be the default action; a disabled row offers none.

---

### Task 1: The warning helper, sheets open up, the Modal family is named

**Files:**

- Create: `src/utils/warnUnnamed.ts` (not public API; export from `src/utils/index.ts` for
  internal use as its neighbours are)
- Modify: `src/libs/i18n/en-US.json`, `src/libs/i18n/tr-TR.json`
- Modify: `src/features/Modal/components/ModalContainer.tsx` (rule 1)
- Modify: `src/features/Modal/components/ModalComponent.tsx` (scrim, `closeButton`)
- Modify: `src/features/Container/components/Container.tsx` (`closeOnClick` scrim)
- Modify: `src/features/Input/components/SelectInput/components/SelectInput.tsx` (sheet back),
  `SelectInputModalComponent.tsx` (search clear)
- Modify: `src/features/Input/components/DateInput/components/DateInput.tsx` (sheet back)
- Test: the test files of those components, a new test beside the helper.

**Interfaces:**

- Produces: `warnUnnamed(component: string, message: string): void`. Logs
  `[rott-ui] ${component}: ${message}` with `console.warn` when `__DEV__` is true and this exact
  text was not logged before in this run; otherwise does nothing.
- Produces: `resetWarnUnnamed(): void` for tests (clears what was logged).
- Produces the i18n keys (both files): `A11Y.SHOW_PASSWORD` "Show password" / "Şifreyi göster",
  `A11Y.HIDE_PASSWORD` "Hide password" / "Şifreyi gizle", `A11Y.CHOOSE_FROM_CONTACTS` "Choose from
  contacts" / "Rehberden seç", `A11Y.SCAN_QR` "Scan QR code" / "QR kodu tara",
  `A11Y.AMOUNT_WHOLE` "{label}, whole part" / "{label}, tam kısım", `A11Y.AMOUNT_DECIMAL`
  "{label}, decimal part" / "{label}, ondalık kısım". Tasks 2 and 3 use them.

- [ ] Tests for the helper: logs once for the same text, again for another text, nothing when
      `__DEV__` is false, `resetWarnUnnamed` makes it log again.
- [ ] Tests: the body wrapper of a sheet has `accessible={false}` and still gets its `onPress`.
- [ ] Tests: the scrim is a button named `COMMON.CLOSE` when a tap closes the sheet, and is hidden
      from screen readers (`accessibilityElementsHidden` and
      `importantForAccessibility='no-hide-descendants'`) when `disableOutsideClick` is set or there
      is no `onClose`; the `closeButton` of the header is named `COMMON.CLOSE`; an app `header`
      with its own `rightIcon` keeps the app's label.
- [ ] Tests: the `Container` `closeOnClick` scrim is a button named `COMMON.CLOSE`.
- [ ] Tests: the back button of the select sheet and of the date sheet is a button named
      `COMMON.BACK`; the clear button of the select search is a button named `COMMON.CLEAR`.
- [ ] Tests: the names are Turkish when the language is Turkish (one test is enough per file that
      already has a language helper; otherwise one in the Modal tests).
- [ ] Implement, run the changed tests and the folders touched, `yarn typecheck`, `yarn lint`,
      `yarn format:check`.
- [ ] Commit: `fix(a11y): open sheets to screen readers and name the Modal family's controls`

### Task 2: Text fields and the icons of inputs

**Files:**

- Modify: `src/features/Input/components/Input.tsx` (label wiring, label icon, lock),
  `InputField.tsx` (icon names), and each text type: `DefaultInput.tsx`, `NumericInput.tsx`,
  `StatementInput.tsx`, `EmailInput.tsx`, `PasswordInput.tsx`, `PinPasswordInput.tsx`,
  `CVCInputField.tsx`, `CreditCardInput.tsx`, `IbanInput.tsx`, `PhoneInput.tsx`,
  `PlateNumberInput.tsx`, `ExpireDateInput.tsx`, `AmountInput/components/AmountInput.tsx`,
  `DateInput/components/DateInput.tsx` (calendar icon), `CheckBoxInput.tsx`
- Modify: the model of an input label where the icon's `accessibilityLabel` is added
- Test: the test files of those inputs.

**Interfaces:**

- Consumes: `warnUnnamed` and the `A11Y.*` keys from Task 1.

- [ ] Tests, for each text type: with a `label` and no `accessibilityLabel` the native field's
      `accessibilityLabel` is the label's text (a string, and an object label's text); an app
      `accessibilityLabel` wins; a changed label changes the name.
- [ ] Tests, `AmountInput`: the two fields are named `A11Y.AMOUNT_WHOLE` and `A11Y.AMOUNT_DECIMAL`
      with the label; an app `accessibilityLabel` reaches both fields (with the same two suffixes)
      and no longer only the wrapper.
- [ ] Tests, icons: the password eye is a button named `A11Y.SHOW_PASSWORD` while hidden and
      `A11Y.HIDE_PASSWORD` while shown; the calendar icon is named `COMMON.SELECT.DATE`; the
      contacts button `A11Y.CHOOSE_FROM_CONTACTS`; the IBAN clear `COMMON.CLEAR` and QR
      `A11Y.SCAN_QR`; an app label on any of them wins. No element has the name
      `input-left-icon` or `input-right-icon`.
- [ ] Tests: the lock of a disabled field is hidden from screen readers; the label's icon takes an
      `accessibilityLabel`.
- [ ] Tests, warnings (each: fires once without a name, not with one): an input icon with `onPress`
      and no `accessibilityLabel`; a label icon with `onPress` and none; a `CheckBoxInput` with
      neither description nor `accessibilityLabel`; a text field with no label, no
      `accessibilityLabel` and no placeholder given by the app.
- [ ] Implement; keep `testID`s (the ids `input-left-icon` / `input-right-icon` may stay as test
      ids if they are test ids today, only not as accessible names).
- [ ] Run the Input folder's tests, typecheck, lint, format.
- [ ] Commit: `fix(a11y): name text fields by their label and the icons of inputs`

### Task 3: Header, Button, BottomMenu and rows

**Files:**

- Modify: `src/features/Header/components/Header.tsx`
- Modify: `src/features/Button/components/Button.tsx`
- Modify: `src/features/BottomMenu/components/BottomMenuItem.tsx`, `SideBarMenuItem.tsx`
- Modify: `src/features/Common/components/CommonItem.tsx`
- Modify: `src/features/Input/components/SelectInput/components/SelectInput.tsx` (the field),
  `CheckBoxInput.tsx` (rule 2 for their inner icons)
- Test: the test files of those components.

**Interfaces:**

- Consumes: `warnUnnamed` from Task 1.

- [ ] Tests, `Header`: a `leftIcon` / `rightIcon` with `onPress` and no `accessibilityLabel` warns
      once; with a label it does not; an icon without `onPress` is not an accessibility element;
      the empty right slot beside a `rightElement` is not one either. The back control keeps its
      name.
- [ ] Tests, `Button`: without text and without `accessibilityLabel` it warns; with either it does
      not; while `isLoading` without `loadingText` its accessible name is its label's text.
- [ ] Tests, `BottomMenu`: an item with neither `title` nor `accessibilityLabel` warns, in the
      menu and in the side bar.
- [ ] Tests, rows (rule 2), for `CommonItem`, the select field and `CheckBoxInput`: an inner icon
      with `onPress` and an `accessibilityLabel` appears in the row's `accessibilityActions` with
      that label, and `onAccessibilityAction` with its name calls the icon's `onPress`; the
      `activate` action (the row's own press) still works; an inner pressable icon without a label
      is not offered and warns; a disabled row offers no action. The check box of a selectable
      `CommonItem` is hidden from screen readers.
- [ ] Implement, run the folders touched, typecheck, lint, format.
- [ ] Commit: `fix(a11y): warn about unnamed app controls and keep the icons of rows reachable`

### Task 4: The example app gives its names

**Files:** whatever in `examples/consumer-app/src` draws a library control that warns.

- [ ] Run the app's suite once and collect every `[rott-ui]` warning.
- [ ] Give each control its name (English; the Wallet, Shop, Account and flow screens also in
      Turkish through the app's own translations, as they are today).
- [ ] The app's suite ends with no console output; `yarn lint` in the app; `yarn
      typecheck:examples` at the root.
- [ ] Commit: `fix(example): name the app's icon buttons for screen readers`

### Task 5: Docs (orchestrator, after the device pass)

An "Accessibility" note on the pages of the touched components, the i18n page for the new keys, the
0.18.0 release notes (with the note that tests may now show a warning), Turkish mirrors; docs build.
