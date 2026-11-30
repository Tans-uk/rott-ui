# OTP input — design (short)

Status: approved 2026-11-30 · Target: 0.14.0 (minor, additive) · Source: consumer feature request #5 · Builds on: Input

## Intent

Consumer apps enter 6-character verification codes through `type="pinPassword"`, a single masked field. Users expect
one box per character, the code arriving from SMS / one-time-code autofill, an error look on the boxes, and a callback
when the code is complete. This adds `<Input type="otp" />` for that, and leaves `pinPassword` exactly as it is.

## Goals / non-goals / anti-goals

- Goals: boxed code entry; configurable length; digits or letters; paste and SMS autofill; `onComplete`; error state on
  the boxes with or without a message; a masked mode; box size and colours set by the caller.
- Non-goals: editing a single box in the middle; a built-in resend countdown (the docs show one with `Timer`);
  a shake or other error animation.
- Anti-goal: any change to `pinPassword` or other input types. Existing snapshots stay unchanged.

## Approaches

- **A. One hidden `TextInput` under drawn boxes (chosen, maintainer).** The real field covers the box row with zero
  opacity, so a tap anywhere focuses it. SMS / one-time-code autofill and paste deliver one string, and deleting
  from the end is the field's own behaviour.
- B. One `TextInput` per box with focus jumping. Rejected: autofill lands in the first box and must be split by hand
  (unreliable on Android), and backspace on an empty box needs per-platform `onKeyPress` handling.
- C. A third-party code-field library. Rejected: a new dependency, and theme/variant integration would still be
  written here.

## Decided (maintainer)

- A new input type `type: 'otp'`, not a prop on `pinPassword`. `pinPassword` is unchanged.
- Editing deletes from the end. Tapping any box focuses the field with the cursor at the end; no box can be edited in
  the middle.
- `onComplete(value)` fires each time the value goes from shorter than `length` to exactly `length`. If the value stays
  complete it does not fire again; after a deletion and a new last character it fires again.
- Characters: `characters?: 'numeric' | 'alphanumeric'`, default `'numeric'` (number pad, non-digits removed).
  `'alphanumeric'`: letters A–Z and digits, uppercased locale-independently (`'i'` → `'I'`, never `'İ'`); every other
  character is removed.
- Layout: by default the boxes share the available width with equal gaps, never smaller than 44×52. The caller can
  size them: `cellWidth`, `cellHeight`, `cellGap`, `cellRadius`. When `cellWidth` is set the boxes keep that width and
  the row is aligned by `cellAlign?: 'start' | 'center' | 'end'` (default `'center'`).
- Errors: a non-empty `errorMessage` turns the boxes to the error colour and shows the message under them at once,
  without `touched` or `onBlur` (unlike other input types, because OTP errors usually come from the server).
  `hasError?: boolean` turns the boxes to the error colour without a message. The caller clears both.
- Keyboard on completion: `blurOnComplete?: boolean`, default `false` (the keyboard stays open).
- Masked mode: filled boxes always show `●`; the typed character is never drawn.
- Empty and active boxes: empty boxes are blank. The active box (next to fill; the last box when the code is complete)
  has the focus border colour and a blinking cursor line while the field is focused. With reduce motion on
  (`AccessibilityInfo.isReduceMotionEnabled`) the cursor is shown without blinking.

## My calls (check while reading)

- `length?: number`, default `6`. Values longer than `length` (paste, autofill, a controlled `value`) are cut to `length`.
- Masked mode uses the existing `secureTextEntry` prop from `TextInputProps`, default `false`, instead of a new
  `secure` prop. The hidden field is not `secureTextEntry` for sighted users, so autofill keeps working; only the drawing is
  masked. While a screen reader is running (`AccessibilityInfo.isScreenReaderEnabled()` plus the
  `screenReaderChanged` listener) the hidden field becomes `secureTextEntry` too, so the typing echo does not speak
  the code.
- Colours are `Variant`s: `cellVariant` (border, default `neutral-alpha-200`), `focusedVariant` (default `primary`),
  `errorVariant` (default `danger`). Box background follows `theme` (light: white, dark: `grey-800`), text follows the
  other inputs (`grey-900` / white).
- `placeholder` (from `TextInputProps`), when given, is a single character drawn in each empty box (e.g. `'–'`).
- Controlled or uncontrolled: with `value` the component draws `value`; without it, it keeps its own state.
  `onChangeText` receives the cleaned value.
- `autoFocus`, `editable`, `onFocus`, `onBlur`, `testID` pass through to the hidden field. `disabled` dims the row
  as other inputs do and makes the field not editable.
- Input wrapper: `label` works as on other types. For `otp` the wrapper draws no white padded box behind the cells and
  no separator line unless `renderSeparator` is passed `true`. `leftIcon` / `rightIcon` are not supported on `otp`.
- Native hints on the hidden field: iOS `textContentType="oneTimeCode"`, Android `autoComplete="sms-otp"`;
  `keyboardType` `number-pad` for numeric, `default` with `autoCapitalize="characters"` and `autoCorrect={false}` for
  alphanumeric.
- Accessibility: the boxes are hidden from screen readers; the hidden field carries the label and announces progress,
  e.g. "Verification code, 3 of 6 entered". In masked mode the value is not read out.

## Left to the builder

File layout under `src/features/Input/components/`; how the hidden field is laid over the row; cursor blink timing
(within 150–300 ms fade, ~1 s period); default box radius and font within existing theme values.

## Tests

- Typing fills boxes in order; backspace clears from the end; non-digits are removed (numeric).
- `alphanumeric`: `'a7k2'` → `'A7K2'`; `'i'` → `'I'`; symbols and spaces removed.
- Paste / autofill of `'123 456'` → `'123456'`; a longer string is cut to `length`.
- `onComplete` fires on reaching `length`, not again while complete, again after delete + retype; `blurOnComplete`
  blurs the field.
- `errorMessage` shows message and error colour without `touched`; `hasError` shows error colour with no message.
- `secureTextEntry` draws `●`, never the character.
- `cellWidth` keeps the width and `cellAlign` aligns the row; without it the boxes stretch, min 44×52.
- Active box carries the focus colour; reduce motion → cursor does not blink.
- `pinPassword` snapshot and tests unchanged.

## Docs

New page `docs/docs/components/input-otp.md` + TR mirror: basic use, letters, masked, sizing, errors, and a resend
countdown with `Timer`. On `input-pin.md` (EN + TR) remove the "Auto-submit on complete" feature line (it does not
exist) and point OTP users to the new page. Input README type table gains `otp`.

## Release notes (0.14.0)

- New `Input` type `otp`: boxed code entry with autofill, `onComplete`, error state, masked mode and sizing props.
