# Contact Picker and Fewer Dependencies Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Release 0.19.0: the phone field picks a number from the contacts without a permission, and
five packages leave the peer dependencies.

**Architecture:** A small native module of our own (`RottContacts`: Kotlin on Android, Objective-C++
on iOS) behind one internal function, `pickPhoneNumber()`. One internal mask module behind the four
masked fields. `Skeleton`'s gradient drawn with `react-native-svg`. The phone field refuses foreign
numbers and says so in its error row.

**Tech Stack:** React Native 0.81 (library and example app), TypeScript, ts-jest, Kotlin,
Objective-C++, React Native codegen, `react-native-svg`.

**Spec:** `docs/superpowers/specs/2026-12-27-contact-picker-and-fewer-dependencies-design.md`

## Global Constraints

- Branch `feature/0-19-0`. One pull request, separate commits. No push without the maintainer.
- Peer range `react-native: ">=0.81.0"`. Example app on React Native `0.81.6`.
- Gone at the end, everywhere except in samples that say so: `react-native-select-contact`,
  `react-native-mask-input`, `react-native-linear-gradient`, `date-fns`,
  `@react-native-community/netinfo`.
- `pickPhoneNumber` and everything else new is internal. `src/utils/index.ts`,
  `src/features/Input/utils/index.ts` and `src/features/Input/components/index.ts` are public
  exports: add nothing new to them.
- No `READ_CONTACTS`, no `<queries>`, no `resolveActivity`, no `CNContactStore` anywhere in the
  library.
- Write our own code from the rules here. Do not copy from the packages that go.
- Existing tests keep their expectations. Snapshots that may change: `Skeleton` and places that draw
  it, the card placeholder (Task 2), and the list of translation keys (Task 9).
- All code, comments, tests and docs in English; Turkish only in `tr-TR.json` and `docs/i18n/tr`.
  No names of apps that use the library.
- Conventional commits in English, body lines at most 100 characters, no attribution lines. Stage by
  path, never `git add -A`. No bare `git stash`.
- Jest only as `NODE_OPTIONS=--max-old-space-size=2048 yarn jest --maxWorkers=2
  --workerIdleMemoryLimit=1GB <paths>`, one run at a time on the machine.
- Before every native build run `df -h /`; stop and report below 5 GB free. One of these at a time:
  a Gradle build, an Xcode build, Jest, a simulator or emulator with Metro.
- The gate for every task that touches `src`: its own tests, `yarn typecheck`, `yarn lint` (0
  errors), `yarn format:check`. The full suites run in Task 11.

## Review Focus

- The user leaves the screen while the picker is open: nothing may be reported or drawn afterwards.
  (Task 9)
- The app renders again while the picker is open, with a new `onChangeText` or `value`: the current
  handler gets the number, not the one from the press. (Task 9)
- Two phone fields on one screen: each gets only its own number and shows only its own message.
  (Task 9)
- In a masked field a selection with digits and separators is deleted: exactly those digits go, not
  one more. (Task 4)
- An app's own Jest run has no native module: importing and drawing the phone field neither throws
  nor warns; only a press does. (Task 6)

---

### Task 1: The example app runs on React Native 0.81.6

**Files:**

- Modify: `examples/consumer-app/package.json`, `android/build.gradle`, `android/gradle.properties`,
  `android/gradle/wrapper/gradle-wrapper.properties`, `ios/Podfile` (comment only),
  `ios/Podfile.lock`, `README.md` (line 49) in that folder
- Modify: `package.json` (peer range), `.nvmrc`, `yarn.lock`

**Values:**

| Where | From | To |
|---|---|---|
| `react`, `react-test-renderer` | 19.1.0 | 19.1.4 |
| `react-native`, `@react-native/{babel-preset,eslint-config,metro-config,typescript-config}` | 0.80.2 | 0.81.6 |
| `@react-native-community/cli`, `cli-platform-android`, `cli-platform-ios` | 19.1.1 | 20.0.0 |
| `react-native-reanimated`, `react-native-worklets` | ^4.0.1, ^0.4.1 | ~4.3.0, ^0.8.1 (as the library's own tests) |
| `typescript`, `engines.node` | 5.0.4, >=18 | ^5.8.3, >=20 |
| `compileSdkVersion`, `targetSdkVersion` | 35 | 36 |
| `buildToolsVersion` | 35.0.0 | 36.1.0 (the template has 36.0.0, which is not installed here) |
| Gradle | 8.14.1 | 8.14.3 |
| `gradle.properties` | (missing) | `edgeToEdgeEnabled=false` with the template's comment |
| `.nvmrc` | v20.19.0 | v20.19.4 (React Native 0.81 asks for it) |
| library peer `react-native` | `*` | `>=0.81.0` |

- [ ] **Step 1:** Run the example app's Jest once before any change and write down the number of
  tests. Expected: all pass (1458 at 0.18.1).
- [ ] **Step 2:** Change the values above and run `yarn install`. Expected: the lockfile has no
  `react-native@npm:0.80.2` left and one version each of Reanimated and Worklets.
- [ ] **Step 3:** Run the example app's Jest and `yarn typecheck:examples`. Expected: the same number
  of tests, all passing. A type error from TypeScript 5.8 is fixed in the example app, never by
  loosening its `tsconfig`.
- [ ] **Step 4:** `pod install` in `examples/consumer-app/ios`. Keep the Podfile's `fmt` workaround if
  React Native 0.81.6 still brings `fmt` 11.0.2, and name 0.81 in its comment.
- [ ] **Step 5:** Release build for an iPhone simulator and for Android
  (`./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a`), one after the other.
  Open both: the Components tab, one sheet, one date field. Expected: no crash, looks as before.
- [ ] **Step 6:** Commit twice: `chore(example): move the example app to React Native 0.81.6` and
  `feat!: require React Native 0.81` (peer range and `.nvmrc`).

### Task 2: Masked fields show typed text without a `value`

**Files:** those of commit `152e7a96`; the release notes in `docs/docs/release-notes.md` and
`docs/i18n/tr/docusaurus-plugin-content-docs/current/release-notes.md`.

**Interfaces:**

- Produces: `useMaskedValue(value: string | null | undefined): readonly [string, (text: string) =>
  void]` in `src/features/Input/components/useMaskedValue.ts`; `maxLength` on the CVC field.

- [ ] **Step 1:** `git cherry-pick 152e7a96`. Not the commit below it. Expected conflicts:
  `CVCInputField.tsx` and `IbanInput.tsx`.
- [ ] **Step 2:** Resolve them by keeping both sides: every accessibility line of the current branch
  (`label` in use, `fieldAccessibleName`, `useRottContext`, the icon names) and every change of the
  commit (`maxLength = 3`, `useMaskedValue`, `shown` for the icon, `onFocus` and `value`).
- [ ] **Step 3:** Move its release notes from 0.18.0 to a new `## 0.19.0` section at the top, in both
  languages. Leave the 0.18.0 section as it was before.
- [ ] **Step 4:** Run the tests of `CVC`, `CreditCardInput`, `ExpireDateInput`, `IbanInput`, `Input`
  and `InputScreenReaderNames`. Expected: PASS; the only snapshot change is the card placeholder.
- [ ] **Step 5:** Finish the cherry-pick with its original message.

### Task 3: `netinfo` and `date-fns` go

**Files:**

- Create: `src/utils/startOfDay.ts`, `src/utils/__tests__/startOfDay.test.ts`
- Modify: `DateInput.tsx`, `src/features/Input/__tests__/DateInput.test.tsx`, `jest.setup.ts`,
  `package.json`, `yarn.lock`, `examples/consumer-app/package.json`,
  `examples/consumer-app/babel.config.js`

**Interfaces:**

- Produces: `startOfDay(date: Date): Date`, a new `Date` at the local start of that day.

- [ ] **Step 1: Write the failing test**

```ts
it('gives the local start of every day from 2015 to 2030', () => {
  for (let d = new Date(2015, 0, 1, 12); d.getFullYear() < 2031; d.setDate(d.getDate() + 1)) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate())
    for (const hour of [0, 3, 12, 23]) {
      const time = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 59)
      expect(startOfDay(time).getTime()).toBe(day.getTime())
    }
  }
})

it('leaves the date it was given alone', () => {
  const date = new Date(2026, 11, 27, 15, 30)
  startOfDay(date)
  expect(date.getHours()).toBe(15)
})
```

- [ ] **Step 2:** Run it. Expected: FAIL, the module is missing.
- [ ] **Step 3:** Implement it and use it in `DateInput.tsx` and its test.
- [ ] **Step 4:** Run it three times, with `TZ=Europe/Istanbul`, `TZ=Europe/Berlin` and
  `TZ=America/Sao_Paulo` (days that start at 01:00). Expected: PASS each time. Then compare it with
  `date-fns` on 100,000 random dates in a script outside the repository. Expected: 0 differences.
- [ ] **Step 5:** Remove both packages from the files above, with the mock in `jest.setup.ts`, and run
  `yarn install`. Run the five `DateInput*` test files and the example app's `pages.test.tsx`.
  Expected: PASS.
- [ ] **Step 6:** Commit: `feat!: drop date-fns and netinfo from the peer dependencies`.

### Task 4: Our own masks

**Files:**

- Create: `src/features/Input/utils/mask.ts`, `src/features/Input/utils/__tests__/mask.test.ts`,
  `src/features/Input/components/MaskedField.tsx`,
  `src/features/Input/__tests__/MaskedFieldEditing.test.tsx`
- Modify: `IbanInput.tsx`, `CreditCardInput.tsx`, `ExpireDateInput.tsx`, `PhoneInput.tsx`,
  `phoneDigits.test.ts` (imports), `package.json`, `yarn.lock`, the example app's `package.json` and
  `babel.config.js`

**Interfaces:**

- Consumes: `useMaskedValue` from Task 2.
- Produces, in `mask.ts`:

```ts
/** Fixed texts and patterns for one character each. */
export type Mask = readonly (string | RegExp)[]
export interface MaskedText { masked: string; unmasked: string }
export const formatWithMask: (text: string, mask: Mask) => MaskedText
/** The text after an edit, from the masked text shown before it and the text the field has now. */
export const editMasked: (before: string, text: string, mask: Mask) => MaskedText
```

- Produces, in `MaskedField.tsx`, a `TextInput` whose text is always masked:

```ts
interface MaskedFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  mask: Mask
  /** Shown masked. */
  value: string
  onChange: (unmasked: string) => void
}
```

**Rules of `formatWithMask`:** walk the mask and stop as soon as the text is used up, so nothing fixed
is added at the end. A fixed text is always added; it uses up a character of the text only when that
character equals the whole fixed text. A pattern skips characters of the text until one matches, and
adds that one to both results.

**Rule of `editMasked`:** find what changed as `nextPhoneDigits` does (common start, then common end).
When something was removed, nothing was put in, and no removed character matches a pattern of the
mask, also remove the last character before the change that matches a pattern, if there is one. Then
format.

- [ ] **Step 1: Write the failing tests** in `mask.test.ts`, with the four masks of the fields:

```ts
it.each([
  [CARD, '4444333322221111', '4444-3333-2222-1111', '4444333322221111'],
  [CARD, '44443', '4444-3', '44443'],
  [CARD, '4444', '4444', '4444'],
  [CARD, '4444-', '4444-', '4444'],
  [CARD, 'q*_4a4', '44', '44'],
  [EXPIRY, '1226', '12/26', '1226'],
  [IBAN, 'TR330006100519786457841326', 'TR33 0006 1005 1978 6457 8413 26', '330006100519786457841326'],
  [IBAN, 'TR33 **** **** **** **** **13 26', 'TR33 **** **** **** **** **13 26',
    '33******************1326'],
  [IBAN, 'TR', 'TR', ''],
  [PHONE, '05321234567', '0(532) 123 45 67', '5321234567'],
  [CARD, '', '', ''],
])('formats %#', (mask, text, masked, unmasked) => {
  expect(formatWithMask(text, mask)).toEqual({masked, unmasked})
})

it.each([
  ['the hyphen', CARD, '1234-5678', '12345678', '1235-678'],
  ['the hyphen at the end', CARD, '1234-', '1234', '123'],
  ['the slash', EXPIRY, '12/3', '123', '13'],
  ['a space of the IBAN', IBAN, 'TR33 0006', 'TR330006', 'TR30 006'],
  ['a letter of TR', IBAN, 'TR33', 'T33', 'TR33'],
  ['a digit', CARD, '1234-5678', '1234-578', '1234-578'],
  ['a selection with a hyphen in it', CARD, '1234-5678', '123678', '1236-78'],
  ['everything', CARD, '1234-5678', '', ''],
])('deleting %s', (_what, mask, before, text, masked) => {
  expect(editMasked(before, text, mask).masked).toBe(masked)
})

it('a pasted number replaces a selected one', () => {
  expect(editMasked('1234-5678', '4444 3333 2222 1111', CARD).unmasked).toBe('4444333322221111')
})
```

- [ ] **Step 2:** Run them. Expected: FAIL, the module is missing.
- [ ] **Step 3:** Implement `mask.ts`. Run the tests. Expected: PASS. A row that disagrees with
  `react-native-mask-input`'s `formatWithMask` (still installed) is a mistake in this plan: report
  it instead of changing the code to fit.
- [ ] **Step 4:** Compare `formatWithMask` with the package on 400,000 random texts across the four
  masks, in a script outside the repository. Expected: 0 differences.
- [ ] **Step 5: Write the failing field tests** in `MaskedFieldEditing.test.tsx`. For the card, IBAN
  and expiry fields, once with `value` fed back by a parent and once without `value`: type a whole
  number, then `fireEvent.changeText` with the text after deleting the first separator, and expect
  both the reported text and the shown text.

| Field | Shown before | Text after the deletion | Reported | Shown |
|---|---|---|---|---|
| card | `1234-5678` | `12345678` | `1235678` | `1235-678` |
| IBAN | `TR33 0006` | `TR330006` | `TR30006` | `TR30 006` |
| expiry | `12/3` | `123` | `12` | `12` |

- [ ] **Step 6:** Run them. Expected: FAIL (nothing is deleted).
- [ ] **Step 7:** Write `MaskedField` and use it in the three fields in place of `MaskInput`. It
  remembers the masked text of its last render as `before`. Each field keeps its mask, `testID`,
  `maxLength`, placeholder and the place of `{...props}`. The IBAN mask moves out of the render.
  `PhoneInput` and `phoneDigits.test.ts` take `formatWithMask(text, mask)` from `mask.ts`.
- [ ] **Step 8:** Run every test file of the four fields, `Input.test.tsx` and
  `InputOnChangeTextGuard.test.tsx`. Expected: PASS without a snapshot change.
- [ ] **Step 9:** Remove `react-native-mask-input` everywhere, `yarn install`, run them again. Commit:
  `feat!: replace react-native-mask-input with our own masks`.

### Task 5: `Skeleton` without `react-native-linear-gradient`

**Files:**

- Create: `src/features/Skeleton/utils/gradientStops.ts`,
  `src/features/Skeleton/utils/__tests__/gradientStops.test.ts`,
  `src/features/Skeleton/components/SkeletonGradient.tsx`
- Modify: `Skeleton.tsx`, its snapshots, `src/utils/__tests__/absoluteFill.test.tsx`, `package.json`,
  `yarn.lock`, the example app's `package.json`, `babel.config.js` and `ios/Podfile.lock`

**Interfaces:**

- Produces: `gradientStops(colors: (string | number)[]): {offset: number; stopColor: string;
  stopOpacity: number}[]` and `<SkeletonGradient width height colors />` (real pixels), both internal.

`react-native-svg` ignores the transparency inside a colour. `gradientStops` reads each colour with
React Native's `processColor` and returns `#rrggbb` and the opacity apart. A colour it cannot read is
left out. One colour gives two equal stops, because a gradient with one stop is not drawn everywhere.

- [ ] **Step 1: Write the failing test**

```ts
it.each([
  [['#ff0000', 'white', '#00f'], [[0, '#ff0000', 1], [0.5, '#ffffff', 1], [1, '#0000ff', 1]]],
  [['red', 'blue'], [[0, '#ff0000', 1], [1, '#0000ff', 1]]],
  [['red'], [[0, '#ff0000', 1], [1, '#ff0000', 1]]],
  [['transparent', 'red'], [[0, '#000000', 0], [1, '#ff0000', 1]]],
  [[0, 0xff0000ff], [[0, '#000000', 0], [1, '#ff0000', 1]]],
  [[], []],
])('spreads %j', (colors, stops) => {
  expect(gradientStops(colors).map((s) => [s.offset, s.stopColor, s.stopOpacity])).toEqual(stops)
})

it('keeps a half transparent colour', () => {
  expect(gradientStops(['rgba(255,255,255,0.6)'])[0]!.stopOpacity).toBeCloseTo(0.6, 2)
})
```

- [ ] **Step 2:** Run it. Expected: FAIL, the module is missing.
- [ ] **Step 3:** Implement both files: an `Svg` of the given size with one left-to-right
  `LinearGradient` and a `Rect` that fills it. Use it in `Skeleton.tsx` inside the same
  `Animated.View`.
- [ ] **Step 4:** In `absoluteFill.test.tsx` find the moving view through `Svg` instead of
  `LinearGradient`. Run it, `gradientStops.test.ts` and `Skeleton.test.tsx`. Expected: PASS; look at
  the snapshot changes: only the gradient's element differs. Update them.
- [ ] **Step 5:** Remove the package everywhere, `yarn install`, `pod install`.
- [ ] **Step 6:** Compare with 0.18.1 on the iPhone simulator and the Android emulator: the example
  app's Skeleton page at rest and in the middle of the shimmer, and with
  `colors={['transparent', 'rgba(0,0,0,0.3)', 'transparent']}`. Put screenshots side by side.
  Expected: no visible difference. Twenty skeletons on one Android screen still move smoothly.
- [ ] **Step 7:** Commit: `feat!: draw the Skeleton gradient with react-native-svg`.

### Task 6: `pickPhoneNumber`, and the permission goes

**Files:**

- Create: `src/specs/NativeRottContacts.ts`, `src/features/Input/utils/pickPhoneNumber.ts`,
  `src/features/Input/utils/__tests__/pickPhoneNumber.test.ts`, `src/utils/warnOnce.ts`
- Modify: `src/utils/warnUnnamed.ts`, `PhoneInput.tsx`, `PhoneInputContacts.test.tsx`,
  `package.json`, `yarn.lock`, the example app's `package.json`, `babel.config.js` and
  `ios/Podfile.lock`

**Interfaces:**

- Produces: `pickPhoneNumber(): Promise<string | null>`; the codegen spec below; `warnOnce(component:
  string, message: string): void`, the body of `warnUnnamed` moved out. `warnUnnamed` and
  `resetWarnUnnamed` keep their names and behaviour on top of it.

```ts
export interface Spec extends TurboModule {
  /** The picked number as the address book has it, or null when nothing was picked. */
  pickPhoneNumber(): Promise<string | null>
}
// get, not getEnforcing: the module is missing in Jest and in an app that was not rebuilt.
export default TurboModuleRegistry.get<Spec>('RottContacts')
```

- `package.json` gets `"android": {"javaPackageName": "com.tansuk.rottui"}` inside `codegenConfig`.
  The name `RottScreenSpec` stays.

- [ ] **Step 1: Write the failing tests.** Mock `../../../../specs/NativeRottContacts`:
  - `gives the number of the module` (`'+90 532 123 45 67'` comes back unchanged)
  - `gives null when the module gives null`
  - `rejects when the module rejects`
  - `without the module: rejects, and warns once for two calls`: the text starts with
    `[rott-ui] Input: ` and names `pod install` and rebuilding the app
  - `without the module: drawing a phone field neither throws nor warns`
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement. In `PhoneInput.tsx` delete the permission request and `Platform`, and call
  `pickPhoneNumber()` on both platforms; a rejected or empty pick still keeps the text (the messages
  come in Task 9).
- [ ] **Step 4:** Rewrite `PhoneInputContacts.test.tsx` to mock `pickPhoneNumber`: a rejected pick,
  `null`, `''` and `'---'` keep the number, and `'+90 555 987 65 43'` replaces it. The Android
  permission test goes. Run it with `PhoneInput*.test.tsx` and `warnUnnamed.test.ts`. Expected: PASS.
- [ ] **Step 5:** Remove `react-native-select-contact` everywhere, `yarn install`, `pod install`.
- [ ] **Step 6:** Commit: `feat!: pick a phone number through our own module`.

### Task 7: The Android picker

**Files:**

- Create: `android/build.gradle`, `android/src/main/AndroidManifest.xml` (an empty `<manifest>`),
  `android/src/main/java/com/tansuk/rottui/RottUIPackage.kt`, `RottContactsModule.kt` beside it

**Interfaces:**

- Consumes: `NativeRottContactsSpec` (package `com.tansuk.rottui`), generated from Task 6's spec.
- Produces: the module `RottContacts`. Rejection codes: `E_CONTACTS_UNAVAILABLE` (no activity, no app
  to open) and `E_CONTACTS_READ` (the row could not be read).

**Build file:** plugins `com.android.library`, `org.jetbrains.kotlin.android`, `com.facebook.react`;
namespace `com.tansuk.rottui`; `compileSdkVersion`, `minSdkVersion` from `rootProject.ext`, else 36
and 24; Java and Kotlin 17; `implementation "com.facebook.react:react-android"`. No wrapper, no
`buildscript` versions.

**State, decided here because mistakes in it are silent:**

- One field holds the open call: its promise and its request code. Every call takes the next code of a
  small range, so a late result of an earlier call cannot settle a new one.
- A result takes the call out of the field first, and only then reads the row and settles the promise.
  Otherwise the return to the foreground below would settle it with `null` while the row is read.
- `pickPhoneNumber` runs on the UI thread. A call while the field is taken resolves with `null`.
- `onHostResume` with a call still in the field: take it out and resolve with `null`. Android delivers
  the result before it resumes the activity, so a real result is never lost.
- `ActivityNotFoundException`: take the call out and reject. The late `RESULT_CANCELED` finds nothing.
- The row is read with `contentResolver.query(uri, [Phone.NUMBER])` on the native modules thread.
- `invalidate` removes both listeners and settles an open call with `null`.

- [ ] **Step 1:** Write the four files. `RottUIPackage` is a `BaseReactPackage` that knows only
  `RottContacts` and returns null for every other name.
- [ ] **Step 2:** Build the example app's Release for `arm64-v8a`. Expected: BUILD SUCCESSFUL, and
  `grep -c READ_CONTACTS` on the merged manifest in
  `examples/consumer-app/android/app/build/intermediates/merged_manifests` gives 0.
- [ ] **Step 3:** On the Android 15 emulator with three contacts (one number; two numbers; none), on
  the example app's phone page:

| Do | Expect |
|---|---|
| Pick a number | it is in the field; no permission question at any time |
| Open and press Back | the text stays |
| Look at the list | two rows for the contact with two numbers, none for the one without |
| Press the button twice quickly | one picker |
| Rotate while the picker is open, then pick | the number is in the field |
| Turn on "Don't keep activities", then pick | the number is in the field |
| Disable every contacts app (`adb shell pm disable-user`), press, enable again, press | nothing happens, no crash; then the picker opens |
| Press inside a `Modal` | the picker opens above it and the number arrives |

- [ ] **Step 4:** Write down each result with a screenshot of the picker. Commit:
  `feat(android): add the contact picker module`.

### Task 8: The iOS picker

**Files:**

- Create: `ios/RottContacts.h`, `ios/RottContacts.mm`
- Modify: `RottUI.podspec` (`s.frameworks = "Contacts", "ContactsUI"`),
  `examples/consumer-app/ios/Podfile.lock`

**Interfaces:**

- Consumes: the `NativeRottContactsSpec` protocol from `<RottScreenSpec/RottScreenSpec.h>`; follow
  `RottScreen.h` and `RottScreen.mm`.
- Produces: the module `RottContacts` with the rejection code `E_CONTACTS_UNAVAILABLE`.

**Behaviour, on the main queue:**

- Present from `RCTPresentedViewController()`; nil: reject.
- `displayedPropertyKeys`: `CNContactPhoneNumbersKey`. `predicateForEnablingContact`:
  `phoneNumbers.@count > 0`. `predicateForSelectionOfContact`: `phoneNumbers.@count == 1`.
- `contactPicker:didSelectContact:` gives the first number, `contactPicker:didSelectContactProperty:`
  the tapped one, `contactPickerDidCancel:` null. All go through one method that takes the stored
  blocks out before it calls one, so a call settles once.
- Swiping the sheet down must give null. Check whether `contactPickerDidCancel:` is called for it; if
  not, use `presentationControllerDidDismiss:`.
- The module keeps a weak reference to the picker. A call while a picker is on screen resolves with
  null. When the stored picker is gone or no longer in a window, settle its call with null and open a
  new one.

- [ ] **Step 1:** Write the two files and the podspec line, then `pod install`.
- [ ] **Step 2:** Release build for an iPhone simulator. Expected: BUILD SUCCEEDED, and
  `grep -rn CNContactStore ios RottUI.podspec` finds nothing.
- [ ] **Step 3:** On the simulator, on the example app's phone page:

| Do | Expect |
|---|---|
| Pick a contact with one number | one tap, the number is in the field; no permission question |
| Pick one with two numbers | its card opens; the tapped number is in the field |
| Look at a contact without a number | grey, cannot be chosen |
| Cancel; swipe down; press again after each | the text stays; the picker opens again |
| Press the button twice quickly | one picker |
| Press inside a `Modal` | the picker opens above it and the number arrives |

- [ ] **Step 4:** Repeat the first row and the `Modal` row on an iPhone Duo simulator, open and
  closed. Write down each result. Commit: `feat(ios): add the contact picker module`.

### Task 9: The phone field refuses foreign numbers and says so

**Files:**

- Create: `src/features/Input/components/PhoneInputField.tsx` (today's `PhoneInput`),
  `src/features/Input/__tests__/PhoneInputMessage.test.tsx`
- Modify: `PhoneInput.tsx`, `phoneDigits.ts`, `phoneDigits.test.ts`, `Input.tsx`, `InputField.tsx`,
  `en-US.json`, `tr-TR.json`, the `formatMessage` snapshot

**Interfaces:**

- Consumes: `pickPhoneNumber` from Task 6.
- Produces, in `phoneDigits.ts` beside the functions that are there and do not change:

```ts
/** The ten digits after the 0 of a picked number, or null when it is not a Turkish one. */
export const pickedPhoneDigits: (text: string) => string | null
/** Whether the edit put a number with a foreign country code into the field. */
export const isForeignEdit: (before: string, text: string) => boolean
```

- Produces, internal: `type PhoneMessage = 'INPUT.PHONE.NOT_TURKISH' |
  'INPUT.PHONE.CONTACTS_UNAVAILABLE'`, and `PhoneInputField` with `PhoneInputProps` and
  `onMessage: (message: PhoneMessage | null) => void`. This is the split `CVCInput` and
  `CVCInputField` have: `Input` uses the field and draws the row itself; `PhoneInput` wraps the field
  and draws the row under it.

**Rules:** the spec's section "The phone field", with these details:

- "Read as above" in the spec means: drop everything except digits and `+`. A foreign number starts
  with `+` or `00`, has at least one digit after it, and those digits do not start with `90`.
- `isForeignEdit` finds the inserted piece as `nextPhoneDigits` does. Share that code.
- The field calls `onMessage(null)` when the contacts button is pressed, when an edit is taken, and
  when the shown text changes for another reason.
- `Input` shows the message only while `type` is `phone`. Its row is `InputValidation` with the
  field's `name`. While it shows, `errorMessage` and the separator are not drawn.
- Each refusal and each failed opening is announced with
  `AccessibilityInfo.announceForAccessibilityWithOptions(text, {queue: true})`.
- After the pick, the number goes to the field's current handler, kept in a ref, and nowhere when the
  field is gone.
- A `disabled` field's button is drawn but disabled: `IconSlot` passes `disabled` on to `Pressable`
  with `accessibilityState={{disabled: true}}`. The new `disabled` on the icon is an internal type of
  `InputField.tsx`, not part of `InputIconProps`.

- [ ] **Step 1: Write the failing tests for the digits**

```ts
it.each([
  ['+90 532 123 45 67', '5321234567'],
  ['+90 (0)532 123 45 67', '5321234567'],
  ['0090 532 123 45 67', '5321234567'],
  ['90 0532 123 45 67', '5321234567'],
  ['0532 123 45 67,,12', '5321234567'],
  ['0532 123 45 67;12', '5321234567'],
  ['\u202A+90 532 123 45 67\u202C', '5321234567'],
  ['905 321 23 45', '9053212345'],
  ['(415) 555-2671', '4155552671'],
  ['+49 151 12345678', null],
  ['(+47) 21 23 45 67', null],
  ['\u202A+49 151 12345678\u202C', null],
  ['0049 151 12345678', null],
  ['112', null],
  ['444 0 123', null],
  ['0212 123 45 67 / 12', null],
  ['', null],
  ['---', null],
])('a picked %j is %j', (text, digits) => expect(pickedPhoneDigits(text)).toBe(digits))

const SHOWN = '0(532) 123 45 67'
it.each([
  ['', '+49 151 12345678', true],
  ['', 'Tel: +49 151 12345678', true],
  ['', '\u202A+49 151 12345678\u202C', true],
  [SHOWN, '+49 151 12345678', true],
  [SHOWN, '0049 151 12345678', true],
  [SHOWN, '0(532) +49 151 12345678123 45 67', true],
  ['', '+90 532 123 45 67', false],
  ['', '0090 532 123 45 67', false],
  ['', '0532 123 45 67', false],
  ['', '00', false],
  ['', '0053', false],
  [SHOWN, '00(532) 123 45 67', false],
  ['0(505) 123 45 67', '005) 123 45 67', false],
  [SHOWN, '0(212) 123 45 67', false],
])('from %j to %j: foreign %j', (before, text, foreign) =>
  expect(isForeignEdit(before, text)).toBe(foreign)
)
```

  In the existing two-edits-deep test also expect `isForeignEdit(shown, text)` to be false for every
  edit it makes.
- [ ] **Step 2:** Run them, see them fail, implement the two functions, see them pass.
- [ ] **Step 3: Write the failing tests for the field** in `PhoneInputMessage.test.tsx`, each for
  `Input type='phone'` and, where marked, also for `PhoneInput` alone:
  - `a picked foreign number shows the message and changes nothing` (both): text kept,
    `onChangeText` not called, the row reads "This number is not a 10-digit Turkish number."
  - `a picker that cannot open shows its message` (both): "Contacts could not be opened. Type the
    number instead."
  - `a pasted foreign number shows the message and changes nothing`: into an empty field and over a
    number, with `value` and without
  - `cancelling shows nothing`
  - `a second press while the picker is open`: that call gives null, then the first one's number is
    reported once
  - `the message goes when: a digit is typed / the parent changes value / the button is pressed again`
  - `the app's error is hidden by the message and back after it`: with `onBlur`, `touched` and
    `errorMessage`, exactly one row at any time
  - `the message is announced once per refusal, queued`
  - `the message follows a language change`: the Turkish text of the spec
  - `the button of a disabled field is disabled and opens nothing`
  - `two fields: the number and the message stay in the field that asked`
  - `the screen closed while the picker was open`: no `onChangeText`, no console output
  - `the app rendered again while the picker was open`: only the new `onChangeText` is called
  - `without a message PhoneInput draws what it drew before` (its snapshot does not change)
- [ ] **Step 4:** Run them. Expected: FAIL. Implement. Run them with every `PhoneInput*`, `Input*`,
  `InputField*` and `formatMessage` test. Expected: PASS; the only snapshot change is the two new keys.
- [ ] **Step 5:** On the emulator and the simulator: pick a foreign number, paste one from another app
  (on iOS copied from Contacts), and delete and paste in the middle of the number. Take a screenshot
  of the message in the light and the dark theme.
- [ ] **Step 6:** Commit: `feat(input): say why a phone number was not taken`.

### Task 10: Docs

**Files:** `README.md`, `DEPLOYMENT_GUIDE.md`, `examples/consumer-app/README.md`; in `docs/docs` and
the same files in `docs/i18n/tr/docusaurus-plugin-content-docs/current`:
`getting-started/installation.md`, `guides/iphone-duo.md`, `guides/internationalization.md`,
`components/input-phone.md`, `input-credit-card.md`, `input-iban.md`, `input-expire-date.md`,
`input-date.md`, `notification.md`, `skeleton.md`, `release-notes.md`

- [ ] **Step 1:** Change what the spec's section "Packages and docs" lists. Check each statement
  against the code of Tasks 1 to 9, not against this plan. The iPhone Duo guide names React Native
  0.80 for the `fmt` workaround: name the versions Task 1 found to need it.
- [ ] **Step 2:** Complete `## 0.19.0` in the release notes, in the page's own order: breaking changes
  first, each with what to do; then new, then fixed. The four steps an app must do come from the
  spec. "Needs a device check" lists what the spec's "Not checked" lists.
- [ ] **Step 3:** `git grep -nE "select-contact|mask-input|linear-gradient|netinfo|date-fns|READ_CONTACTS"`
  outside `docs/superpowers`, `examples/consumer-app-external` and older release notes. Expected: only
  the samples that say the app installs the package itself, and the 0.19.0 notes.
- [ ] **Step 4:** Build the docs in both languages. Expected: no broken link. Commit:
  `docs: describe the contact picker without a permission and 0.19.0`.

### Task 11: The checks by hand and the version

**Files:** `package.json` (version), `examples/consumer-app/ios/Podfile.lock`

- [ ] **Step 1:** Full suites, one after the other: library, `yarn test:flashlist-v1`, example app;
  then `yarn typecheck`, `yarn typecheck:examples`, `yarn lint`, `yarn format:check`,
  `yarn install --immutable`, `yarn prepare`. The new test files once more under Node 20.19.
- [ ] **Step 2:** Set the version to `0.19.0`, `pod install`, commit
  `chore(release): prepare 0.19.0`.
- [ ] **Step 3:** Release builds of the example app on both platforms from this commit. The merged
  Android manifest has no `READ_CONTACTS`; the built iOS app has no `CNContactStore`
  (`strings` on the app binary). Repeat the first two rows of the tables in Tasks 7 and 8.
- [ ] **Step 4:** Deleting and pasting in the middle of the card, IBAN and expiry fields on both
  platforms, with the cursor right after a separator.
- [ ] **Step 5:** React Native 0.89, outside the repository, with Node 24: an empty app, the packed
  library (`npm pack`) installed without its peers, and an `App` that calls
  `TurboModuleRegistry.get('RottContacts').pickPhoneNumber()` from a button. Build and pick once on
  Android, delete the build output, then on iOS. Expected: both build, both give the number. Delete
  the app.
- [ ] **Step 6:** `npm pack --dry-run`: the package has `android/src`, `android/build.gradle`, `ios`
  and the podspec, and nothing from `android/build` or `android/.gradle`.
- [ ] **Step 7:** Write the results, and what was not checked, into the text of the pull request.
