# 0.19.0: own contact picker and five fewer dependencies

Status: approved by the maintainer on 2026-12-27; corrected on 2026-12-28.

This is the second of four releases that take the required packages down. 0.18.1 fixed bugs; 0.20.0 (system bars, toasts, `react-native-device-info`) and 0.21.0 and later (`react-intl`, icons compiled in the package build) follow and are not part of this work.

## Why

An app that installs Rott UI has to install 19 other packages as well (one more, `react-native-tab-view`, is optional). Five of them do almost nothing for it:

| Package | What the library uses it for | State |
|---|---|---|
| `react-native-select-contact` | the contacts button of the phone field | last release June 2021 |
| `react-native-mask-input` | the masks of four fields | last release January 2023 |
| `react-native-linear-gradient` | one gradient in `Skeleton` | last release September 2023 |
| `date-fns` | one function, `startOfDay` | current, about 149 KB of JavaScript in the example app's bundle |
| `@react-native-community/netinfo` | nothing | current |

The contacts button is also broken. On Android 11 and later it asks for the `READ_CONTACTS` permission and then opens nothing, because the package first checks `resolveActivity`, which returns null there. Seen in the example app on an Android 15 emulator. The user gives away the whole address book and gets nothing back.

## Goals

1. The contacts button opens the system's own picker on iOS and Android without asking for any permission. The library reads the picked number and nothing else.
2. The five packages are gone from the peer dependencies: 20 entries become 15.
3. The phone field no longer turns a number with a foreign country code into a wrong Turkish one, and says why it took nothing.
4. In the card, IBAN and expiry fields, deleting a separator deletes the digit in front of it, as the phone field already does.
5. React Native 0.81 is the lowest supported version, and the example app runs on it.

Not goals: the contact's name, a public picker function, phone formats other than the Turkish one, `react-native-edge-to-edge`, toasts, `react-native-device-info`, `react-intl`, the icons, a native build in CI, and moving the example app above React Native 0.81.

It has failed, even if every test passes, when an app that updates still has `READ_CONTACTS` in its merged manifest because of this library, when a masked field or a `Skeleton` looks different at rest (except the card placeholder, which the waiting fix changes on purpose), or when the contacts button can be pressed and nothing at all happens.

## Facts this builds on

Measured or read on 2026-12-27.

**Android picker**, tried in a small app without permissions on an Android 15 (API 35) emulator with Google Contacts:

- `ACTION_PICK` with `ContactsContract.CommonDataKinds.Phone.CONTENT_TYPE` opens a list of numbers. A contact with two numbers is two rows; a contact without a number is not listed.
- The app can read the picked row and gets `SecurityException` for every other row.
- Back gives `RESULT_CANCELED`. The result still arrives after a rotation and after the system destroyed the activity below. That was the small app: in a React Native app, "Don't keep activities" starts the screens again, so the number has no field to go to.
- With no app to open it, `startActivityForResult` throws `ActivityNotFoundException`, and a `RESULT_CANCELED` still arrives afterwards.
- `resolveActivity` returned null although the picker opened.

**iOS picker**: Apple's header says `CNContactPickerViewController` needs no contacts permission; the app receives only what the user picks. Not yet tried in this library.

**Phone digits**: `phoneDigits('+49 151 12345678')` returns `4915112345`, so the field shows `0(491) 511 23 45`, a wrong number. The same happens to a pasted number.

**Masks**: formatting `12345678` with the card mask gives `1234-5678`, so deleting the hyphen changes nothing and the field seems stuck. A replacement for the package's format function gave the same result on 400,000 random texts across the four masks.

**`startOfDay`**: three lines with `setHours(0, 0, 0, 0)` matched `date-fns` on 170,580 dates in each of three time zones.

**Disabled phone field**: its contacts button still opens the picker and changes the number (seen in a test).

**Codegen**: a second spec file next to `src/specs/NativeRottScreen.ts` with `pickPhoneNumber(): Promise<string | null>` generates `NativeRottContactsSpec` for both platforms under the existing library name, in the Java package given to it.

**React Native's own gradient** is still called `experimental_backgroundImage` in 0.81 to 0.86, and that name is missing from the same type file in 0.89.1.

## Approaches

The maintainer picked the first option in each row.

| Part | Picked | Considered |
|---|---|---|
| Contacts | A small native module of our own on both platforms | Patching the old package: the permission stays and the package is unmaintained |
| Masks | One function of our own behind all four fields | Copying the package's code: it brings the stuck separator along |
| `Skeleton` | `react-native-svg`, already required | React Native's own gradient: experimental, and its name changes between versions |
| The message | The field's error row | A toast: rewritten in 0.20.0 anyway, and far from the field |

## Design

### 1. The contact picker

**Contract.** One internal JavaScript function, not exported from the package:

```ts
/** The number the user picked, as the address book has it, or null when nothing was picked. */
pickPhoneNumber(): Promise<string | null>
```

- It resolves with the text of the number, unchanged, or with `null` when the user cancels.
- It rejects when the picker cannot open or the picked number cannot be read.
- It always settles, and only once.
- A call made while a picker is open resolves with `null` at once; the open picker keeps its own result. Two quick presses therefore open one picker.
- When the native module is missing, because the app was not rebuilt, it rejects. In a development build it also prints one console warning that says to reinstall pods and rebuild the app.

The spec file is `src/specs/NativeRottContacts.ts`, read with `TurboModuleRegistry.get` like `NativeRottScreen`, so Jest and an app that was not rebuilt do not crash.

**iOS** (`ios/RottContacts.h`, `ios/RottContacts.mm`):

- `CNContactPickerViewController`, presented from React Native's `RCTPresentedViewController()`, so it opens above a `Modal` and in apps with a scene delegate.
- Only phone numbers are shown (`displayedPropertyKeys`). A contact without a number cannot be chosen (`predicateForEnablingContact`). A contact with one number is picked with one tap; one with several opens its card, where the user taps a number.
- Cancel and swiping the sheet down both resolve with `null`.
- If the picker disappears in another way, for example because the screen below it was closed, the next call must not be refused as "already open": it settles the old call with `null` and starts a new one.
- No view controller to present from, or a picked entry without a number to read: reject.
- The code never mentions `CNContactStore`. That class is the one that needs a permission text in `Info.plist`.
- `RottUI.podspec` links `Contacts` and `ContactsUI`.

**Android** (a new `android/` folder, Kotlin, package `com.tansuk.rottui`):

- `build.gradle` takes the SDK versions from the app and falls back to `minSdk` 24 and `compileSdk` 36, applies the `com.facebook.react` plugin and has no wrapper of its own. The library's manifest asks for no permission and declares no `<queries>`.
- `RottUIPackage` is a `BaseReactPackage` with one module, `RottContacts`. `RottScreen` stays iOS only; reading it on Android keeps returning null.
- The module calls `startActivityForResult` with `ACTION_PICK` and the phone content type. It never calls `resolveActivity`.
- `ActivityNotFoundException`: reject. The `RESULT_CANCELED` that follows must not settle anything a second time.
- `RESULT_OK`: read `Phone.NUMBER` of the returned row, away from the main thread. No row, or an exception: reject.
- `RESULT_CANCELED`: resolve with `null`.
- If the app comes back to the foreground and a call is still open after the result had its turn, settle it with `null`.
- No current activity: reject.

`package.json` gets `codegenConfig.android.javaPackageName: "com.tansuk.rottui"`. The library name `RottScreenSpec` stays: it is internal, and renaming it gains nothing. `files` already lists `android`.

### 2. The phone field

**The contacts button** calls `pickPhoneNumber()` on both platforms. The permission request is deleted. A `disabled` field's button does nothing and is announced as disabled.

**Which picked numbers are taken.** Everything from the first `,` or `;` on is dropped (a pause or an extension), and then everything except digits and `+`. So brackets, a word such as `Tel:` and the invisible direction marks that some systems put around a copied number do not hide a country code. Of what is left:

| It starts with | Rule |
|---|---|
| `+90` or `0090`, or `90` or `090` with at least ten digits after it | the prefix goes, then any `0` in front; exactly ten digits must remain |
| `+` or `00` and another country code | refused |
| anything else | any `0` in front goes; exactly ten digits must remain |

| Picked | Result |
|---|---|
| `+90 532 123 45 67`, `+90 (0)532 123 45 67`, `90 0532 123 45 67`, `0532 123 45 67,,12` | `0532 123 45 67` |
| `905 321 23 45` | `0905 321 23 45` |
| `+49 151 12345678`, `(+47) 21 23 45 67`, `112`, `444 0 123`, no digits | refused |

A refused number changes nothing: the field keeps its text, `onChangeText` is not called, and the message appears.

A foreign number saved without its country code, such as `(415) 555-2671`, has ten digits and cannot be told apart from a Turkish one. It is taken, as today, and the phone page says so.

**Pasted and autofilled numbers.** The field reads the pasted piece from its known selection. The
edit is refused when that piece has at least seven digits, so that fast typing is never taken for a
country code, and starts with `+` or `00` and a country code other than 90, read as above without
brackets, words and direction marks.

Only when no selection is known, or it does not fit the two texts, are the texts compared. The edit
is then refused when the smallest difference between them is such a number, or when it removed
something, put in at least two digits, and the whole text of the field is such a number.

A whole Turkish number replaces the shown one wherever it is pasted. Everything else about pasting
and typing stays as it is, including short numbers typed by hand.

**The message** takes the place of the field's error row and looks like it:

```
PHONE
0(XXX) XXX XX XX                           [contacts]
[!] This number is not a 10-digit Turkish number.
```

| When | Key | English | Turkish |
|---|---|---|---|
| a number is refused | `INPUT.PHONE.NOT_TURKISH` | This number is not a 10-digit Turkish number. | Bu numara 10 haneli bir Türkiye numarası değil. |
| the picker rejects | `INPUT.PHONE.CONTACTS_UNAVAILABLE` | Contacts could not be opened. Type the number instead. | Rehber açılamadı. Numarayı elle yazın. |

- It shows without `onBlur` and `touched`, unlike `errorMessage`.
- It goes before the app's own `errorMessage`, because it answers what the user just did. The two are never shown together; when the message disappears, `errorMessage` is back.
- It disappears when the text in the field changes for any reason, or when the contacts button is pressed again. Cancelling the picker shows nothing.
- It is announced to the screen reader once, queued behind what the reader is saying, because closing the picker moves the reader's focus.
- `PhoneInput` used on its own, without `Input`, shows the message under the field itself. Nothing about its layout changes while there is no message.
- Both texts follow a language change at runtime. They are read from the library's own messages, like most of its texts, so an app cannot override them.

**`value` and `defaultValue`** with a foreign number behave as today: the first ten digits are shown. This stays out of scope, because hiding or refusing what an app passes in is a different decision; the phone page says so.

### 3. The masks

One internal module formats a text with a mask and returns the masked and the unmasked text. A mask is a list of fixed texts and patterns, as today. It has no options that the library does not use (no obfuscation, no automatic completion).

The card, IBAN and expiry fields share one internal component on top of it. It replaces `MaskInput` and keeps what those fields do today:

- the same masks, placeholders, `maxLength`, `testID`s and reported values,
- an app's `TextInput` props still win over the field's own, in the same order,
- a `value` shows masked, including an IBAN with `*` in it.

New in it: when an edit removes only fixed characters, the character in front of them is deleted as well, and the caret stays where the person edits (in the phone field too). In the IBAN field the leading `TR` cannot be deleted, as today. The expiry field's own rules (a month above 12 becomes 12, a past year becomes this year) run on the result unchanged, so deleting the slash in `12/3` gives `13` and then `12`.

The phone field keeps its own editing rules and shares the format function and the handling of the caret.

The IBAN field's QR icon is decoration, not a button, when the app gives no `rightIcon.onPress`.

**The waiting fix comes first.** Commit `152e7a96` (branch `fix/docs-seo`, not pushed) makes the card, expiry and IBAN fields show typed text when the app passes no `value`, lets `maxLength` set the CVC length, applies `flex` on `Input` once, and matches the card placeholder to the hyphens. It goes in before the mask work, as its own commit without the search description commit below it, which is merged already. Conflicts are expected in `CVCInputField.tsx` and `IbanInput.tsx`. Its release notes move from 0.18.0 to 0.19.0.

### 4. `Skeleton`

A horizontal gradient drawn with `react-native-svg` replaces `LinearGradient`, inside the same animated view. Colours keep their type (`(string | number)[]`) and are spread evenly from left to right. One colour draws a plain block. `react-native-svg` ignores the transparency inside a colour, so each colour is split into a colour and an opacity; `transparent`, `rgba(…)` and the number `0` have to look as they do today. Size, radius, animation, reduce motion and `noAnimation` do not change.

### 5. `date-fns` and `netinfo`

- `DateInput` and its tests use an internal `startOfDay`.
- The date page's samples keep `format` from `date-fns`, with a note that the library no longer needs the package and that the app installs it itself or uses another formatter. The field shows `value` as it is given, so the samples need a readable local date such as `2026-01-05`, which `toISOString` and `toLocaleDateString` do not give in every time zone and language.
- `netinfo` leaves `package.json`, `jest.setup.ts` and the install commands. The sample on the notification page stays and says that the app installs the package itself.

### 6. React Native 0.81

- The `react-native` peer range becomes `>=0.81.0`.
- `examples/consumer-app` moves from 0.80.2 to 0.81.6 before anything else in this work, with the React version, SDK versions and native files that release's template has. Reanimated and Worklets move to versions that support it. `edgeToEdgeEnabled` stays off; 0.20.0 deals with it.
- `examples/consumer-app-external` is pinned to a published version of the library and is not touched.

### 7. Packages and docs

The five packages leave `peerDependencies`, `devDependencies`, the example app's `package.json` and `babel.config.js`, and the lockfiles, including `Podfile.lock`.

Docs, English and Turkish together:

- `README.md` and the installation page: install command, tables, the count, React Native 0.81, React 19.1, Node 20.19.4, `minSdkVersion` 24 and `compileSdkVersion` 36, and "Android gets no native code" becomes "rebuild on both platforms".
- The iPhone Duo guide: the same sentence.
- The phone page: the picker without a permission, which numbers are refused, the messages, and the two limits (`value`, and a foreign number without a country code).
- The card, IBAN and expiry pages: deleting a separator.
- The internationalization page: the two new keys.
- `DEPLOYMENT_GUIDE.md`: the removed packages.
- Release notes for 0.19.0, with what an app must do:
  1. Be on React Native 0.81 or later.
  2. Uninstall the five packages, unless the app uses them itself.
  3. Remove `READ_CONTACTS` from its own manifest if it was there for this button.
  4. Reinstall pods and rebuild on both platforms.

## Errors

| Situation | The user sees | The app gets |
|---|---|---|
| Cancelled | nothing | nothing |
| No contacts app, no activity or view controller, row not readable | the "could not be opened" message | nothing |
| App not rebuilt | the same message, and one console warning in a development build | nothing |
| Foreign, short or empty number | the "not a Turkish number" message | nothing |
| Second press while the picker is open | nothing | nothing |

## Testing

Tests are written first. Unit tests cover:

- `pickPhoneNumber`: number, cancel, reject, missing module with one warning, second call while open.
- The phone field: every number in the tables above, one with direction marks, pasted foreign numbers into an empty field, over a selection and into the middle, a `0` typed in front of a number, fast typing of `00`, both messages, when they disappear, `errorMessage` hidden while the message shows and back afterwards, the announcement, `disabled`, `PhoneInput` on its own.
- The masks: the package's results on fixed examples of all four masks, then deleting each separator, deleting and pasting in the middle, with and without `value`.
- `Skeleton`: colour stops for one, two and three colours, and transparent ones; `startOfDay` on days when the clock changes.

Existing tests keep their expectations. Four files change because they use a removed package: `DateInput.test.tsx`, `phoneDigits.test.ts`, `PhoneInputContacts.test.tsx` (its Android permission tests go) and `src/utils/__tests__/absoluteFill.test.tsx`. Only three kinds of snapshots may change: `Skeleton` and places that draw it, the card placeholder with the waiting fix, and the list of translation keys.

The random comparisons with `react-native-mask-input` and `date-fns` are run once more against the final code before the packages are removed, and are not kept in the repository.

**By hand, before the pull request** (CI builds no native code):

1. Release builds of the example app for Android and iOS, both opened.
2. The Android app's merged manifest has no `READ_CONTACTS`; the iOS library has no reference to `CNContactStore`.
3. On the Android 15 emulator and an iPhone simulator: pick, cancel, swipe down (iOS), a contact with two numbers, one without a number, a foreign number, two quick presses, and a press inside a `Modal`. On Android also a rotation while the picker is open, and no contacts app (disabled on the emulator).
4. Deleting and pasting in the middle of the card, IBAN, expiry and phone fields on both platforms.
5. `Skeleton` next to a screenshot from 0.18.1, and a screen with twenty of them on Android.
6. The native code once in an empty app on React Native 0.89, on both platforms, deleted afterwards.

**Not checked, and said so in the pull request and the release notes:** real phones, Samsung and Xiaomi contacts apps, Android 17 (its documentation says `ACTION_PICK` opens a new system picker there), Android 7 to 14, and the announcement with VoiceOver, which the simulator does not have.

## Order of work

One branch, one pull request, separate commits, so that each step can be reverted alone:

1. Example app to React Native 0.81.6; peer range.
2. The waiting input fix.
3. `netinfo` and `date-fns`.
4. The masks.
5. `Skeleton`.
6. The native module, iOS and Android.
7. The phone field.
8. Docs and release notes, the check by hand, and the version.

Version 0.19.0: removing packages an app may rely on and raising the lowest React Native version are breaking changes, which are minor versions in this project.

## Left to the builder

File names and internal structure beyond those named here, how `Input` and `PhoneInput` share the message, how the picker's state is kept on each platform, and how the row is read away from the main thread.
