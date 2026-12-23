# Every library control reachable and named for screen readers

Date: 2026-12-23. Lands in pull request 61 (`feature/iphone-duo`), by the maintainer's choice.

## Intent

A person who uses VoiceOver or TalkBack must be able to reach every control the library draws and
hear what it is. Today some controls cannot be reached at all, and others are read without a name
or with an internal id.

## What was found

An audit of every component (`.superpowers/sdd/a11y-audit.md`, not in git) and two checks of the
accessibility tree on the iOS simulator:

- **Not reachable.** The body of every sheet and dialog is wrapped in a pressable view that is
  itself an accessibility element. On iOS the whole sheet is then one element: the tree showed one
  entry, "Change the address Address Close". With that wrapper taken out of the tree (a one-line
  probe, reverted) the same sheet showed a heading, a text field and a button. A row that holds
  pressable icons (`CommonItem`, a select or checkbox field) is one element in the same way.
- **No name.** Sixteen controls, among them the close button of a sheet, the back button of the
  select and date sheets, the clear button of the select search, the scrim behind a sheet, and the
  amount, password, PIN, CVC and plate fields, whose visible label is not given to the field.
- **A meaningless name.** The show/hide icon of a password field, the contacts button of a phone
  field, the clear and QR buttons of an IBAN field and the calendar icon of a date field are read
  as "input-right-icon".

## Goals

- Every control inside a sheet or a dialog can be reached with a screen reader.
- Every control the library draws by itself has a translated name (English and Turkish).
- A text field is named by its visible label.
- Where only the app can know the name, the library says so in development.

## Non-goals

Left for a follow-up, by the maintainer's choice of scope: roles and states (a check box that says
whether it is checked, a selected tab, a disabled field), announcements (errors, toasts), the
escape gesture of a sheet, and header roles for dialog titles. One exception: a control that the
library names here also gets the `button` role when it is a button, because a name alone is read
as plain text.

## Anti-goals

- No invented names. A fallback such as the icon's file name or an id is worse than silence,
  because it hides the gap. The existing "input-left-icon" / "input-right-icon" fallbacks go.
- Nothing may change for sighted use: no layout, no press behaviour, no visible text.
- No warning in a release build.

## Approaches

For controls whose name only the app knows (the icons of `Header` and `CommonItem`, a `Button`
without text, a `BottomMenu` item with only a picture):

1. **A warning in development** (chosen by the maintainer). Not breaking, covers all four cases.
   Cost: an app that gives no name sees the warning in its tests too.
2. A type error when a pressable icon has no `accessibilityLabel`. Cannot be forgotten, but it is a
   breaking change for TypeScript apps and cannot express "a Button without text".
3. Documentation only. Forgotten controls stay unnamed.

## Design

### Rule 1: a view that only groups other controls is not an accessibility element

The pressable wrapper of a sheet's and a dialog's body (`ModalContainer`) gets `accessible={false}`.
Verified on the simulator, see above.

### Rule 2: a row with its own press keeps its inner controls reachable

`CommonItem`, the select field and the checkbox field stay one element, named by their text. An
inner icon that has its own `onPress` is offered as an accessibility action of the row, named by
the icon's `accessibilityLabel` (VoiceOver: the Actions rotor; TalkBack: the actions menu). An
inner icon without a name is not offered and falls under rule 5. My call: an action, not a second
element, because a second element would need the rows to be rebuilt.

### Rule 3: the library names what it draws by itself

| Control | Name (en / tr) |
| --- | --- |
| Close button of a `Modal` header (`closeButton`) | Close / Kapat (`COMMON.CLOSE`) |
| Back button of the select and date sheets | Back / Geri (`COMMON.BACK`) |
| Clear button of the select search | Clear / Temizle (`COMMON.CLEAR`) |
| Scrim behind a sheet, when a tap on it closes the sheet | Close / Kapat |
| Scrim behind a sheet, when a tap does nothing | hidden from screen readers |
| Scrim of a `Container` with `closeOnClick` | Close / Kapat |
| Show/hide icon of a password field | Show password / Şifreyi göster; Hide password / Şifreyi gizle |
| Calendar icon of a date field | Select Date / Tarih Seç (`COMMON.SELECT.DATE`) |
| Contacts button of a phone field | Choose from contacts / Rehberden seç |
| Clear button of an IBAN field | Clear / Temizle |
| QR button of an IBAN field | Scan QR code / QR kodu tara |
| Lock icon of a disabled field | hidden from screen readers (decoration) |
| A `Button` while it shows its spinner | keeps the name of its label |
| The check box of a selectable `CommonItem` | hidden; the row is the control |

New translation keys only where the table has no key. An app can still pass its own
`accessibilityLabel` where the control takes one.

### Rule 4: a text field is named by its visible label

When the app gives no `accessibilityLabel`, a field's label text becomes its accessible name, for
every text type (default, numeric, statement, email, password, PIN, CVC, credit card, IBAN, phone,
plate, expiry date). A label given as an object is named by its text. `AmountInput` has two fields:
"<label>, whole part" and "<label>, decimal part" (tr: "<label>, tam kısım" / "<label>, ondalık
kısım"), and an app's `accessibilityLabel` reaches them instead of the wrapper.

### Rule 5: where only the app knows the name, the library warns in development

Once per control and message, with `console.warn`, only when `__DEV__` is true. The text names the
component, the prop and what to pass, for example: `[rott-ui] Header: rightIcon has onPress but no
accessibilityLabel. A screen reader cannot name it.` Cases:

- `Header`: `leftIcon` / `rightIcon` with `onPress` and no `accessibilityLabel`.
- `Button`: no text, no children that are text, and no `accessibilityLabel`.
- `CommonItem`: a `leftIcon` / `rightIcon` with `onPress` and no `accessibilityLabel`.
- `BottomMenu`: an item with neither `title` nor `accessibilityLabel`.
- `Input`: an icon with `onPress` and no `accessibilityLabel` (the label's icon gets an
  `accessibilityLabel` field, which it lacks today).
- `CheckBoxInput`: neither a description nor an `accessibilityLabel`.
- A text field with no label, no `accessibilityLabel` and no placeholder of its own words.

An icon without `onPress` is decoration: it is no longer a stop for the screen reader (`Header`).

## Checks

- Unit tests for each row of the table, each text type, each warning (given once, absent with a
  name, absent when `__DEV__` is false), and the accessibility actions of a row.
- The library's own tests and the example app must run without a warning: the example app gets the
  names it lacks.
- Device: the accessibility tree of the Release example app on the iOS simulator (a sheet with a
  field, a select sheet, a date sheet, a dialog, an action menu, the input types) and the same
  screens with `uiautomator` on the Android emulator. VoiceOver and TalkBack themselves cannot be
  run there: what is read aloud, and the Actions rotor, stay unheard and are named as such.
- Docs: an "Accessibility" note on the pages of the touched components, the i18n page for the new
  keys, the 0.18.0 release notes (with the note that tests may now show a warning), Turkish mirrors.

## Left to the builder

Where the warning helper lives, the names of the new i18n keys, test names.
