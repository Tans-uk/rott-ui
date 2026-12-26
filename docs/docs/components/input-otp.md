---
title: OTP Input
description: "OTP Input is a React Native verification code field with one cell per character, SMS autofill, paste and a masked mode."
---

# OTP Input

A verification code input that shows one cell per character. A single hidden text field sits under
the cells, so SMS autofill, paste and the system keyboard work the way they do for any other input.
A tap anywhere on the row focuses the field and opens the keyboard, unless the input is `disabled` or
`editable={false}`.

## Features

- One cell per character, 6 cells by default
- Numeric codes by default, letters and digits on request
- Masked mode that shows ● instead of the character
- SMS autofill (iOS `oneTimeCode`, Android `sms-otp`)
- `onComplete` callback when the last cell is filled
- Error state with an optional message
- Light and dark theme

## Basic Usage

```tsx
import {Input} from '@tansuk/rott-ui'

<Input
  name='otp'
  type='otp'
  label='Verification code'
  onComplete={(code) => verify(code)}
/>
```

The input is uncontrolled unless you pass `value`. To control it, pair `value` with `onChangeText`:

```tsx
const [code, setCode] = useState('')

<Input name='otp' type='otp' value={code} onChangeText={setCode} onComplete={verify} />
```

`onComplete` fires each time user input (typing, paste or autofill) produces a complete code different from the
previous one.
It does not fire when the parent sets a full `value` itself. If the parent ignores a change and keeps
`value` as it was, every later full input counts as a new completion and fires `onComplete` again.

When a code is pasted or autofilled over a partly typed one, the pasted code replaces it: the input
keeps the first `length` characters of what was inserted. This also holds when the pasted text replaces a
selection or a complete code, and a different full code that replaces a complete one fires `onComplete`.

## Letters and digits

```tsx
<Input name='otp' type='otp' length={8} characters='alphanumeric' />
```

With `characters='alphanumeric'` the field accepts `A-Z`, `a-z` and `0-9`. Letters are uppercased, and
every other character is dropped, so a pasted code with spaces or dashes still fits.

## Masked

```tsx
<Input name='otp' type='otp' secureTextEntry />
```

The cells show ● for every entered character. For sighted users the hidden field itself is not secure, so
the system can still autofill the code. While a screen reader (VoiceOver or TalkBack) is running, the hidden
field becomes `secureTextEntry` as well, so the typing echo does not speak the digits.

## Sizing

```tsx
<Input name='otp' type='otp' cellWidth={48} cellHeight={56} cellGap={12} cellAlign='start' />
```

Without `cellWidth` the cells stretch to fill the row, but never get narrower than 44 wide. They are 52
high with an 8 gap by default, so a 6-cell row needs at least 304px of width. A narrower container makes
the row overflow. Reduce `cellWidth` and `cellGap`, or use fewer cells, when space is tight.

`cellAlign` (`'start'`, `'center'` or `'end'`) positions the row when the cells do not fill it.

## Errors

```tsx
const [error, setError] = useState<string>()

<Input
  name='otp'
  type='otp'
  errorMessage={error}
  onChangeText={() => setError(undefined)}
  onComplete={async (code) => {
    if (!(await verify(code))) setError('Wrong code')
  }}
/>
```

- `errorMessage` shows the message under the cells at once and paints the cells in the error colour. Unlike
  the other input types it needs no `touched` or `onBlur`.
- `hasError` only paints the cells. Use it when the message is shown elsewhere.
- Neither clears itself. Reset them from the caller, for example when the user edits the code.

## Resend with a timer

```tsx
import {useEffect} from 'react'
import {Button, Input, Label, useTimer} from '@tansuk/rott-ui'

function VerifyScreen() {
  const {time, restart, start, finished} = useTimer(60)

  useEffect(() => {
    start()
  }, [])

  return (
    <>
      <Input name='otp' type='otp' onComplete={verify} />

      {finished ? (
        <Button
          variant='primary-outline'
          onPress={() => {
            resendCode()
            restart()
          }}>
          Resend code
        </Button>
      ) : (
        <Label>{`Resend code in ${time}s`}</Label>
      )}
    </>
  )
}
```

The [Timer](/docs/components/timer) component can render the remaining time in place of the `Label`.

## Autofill

The hidden field sets `textContentType='oneTimeCode'` on iOS and `autoComplete='sms-otp'` on Android, so the
keyboard offers the code from an incoming SMS. The caret always stays at the end of the code, and editing
deletes from the end.

## Localization

The accessibility label and progress text use your app's translations when your `IntlProvider` messages
contain the two keys below, and fall back to the English text otherwise, without logging a missing
translation. Add them to your own messages to localize:

```json
{
  "INPUT.OTP_LABEL": "Verification code",
  "INPUT.OTP_PROGRESS": "{entered} of {length} entered"
}
```

Turkish values:

```json
{
  "INPUT.OTP_LABEL": "Doğrulama kodu",
  "INPUT.OTP_PROGRESS": "{length} haneden {entered} hane girildi"
}
```

## Props

`OtpInput` also accepts input props such as `name`, `theme`, `disabled`, `editable` and `placeholderTextColor`.
The label, the `errorMessage` text, `renderSeparator` and the margin props are drawn by `Input` with
`type='otp'`; the standalone `OtpInput` only uses `label` as its accessibility label and `errorMessage` to paint
the error state. `size`, `border`, `touched`, `leftIcon`, `rightIcon`, `maxLength` and `isLoading` have no effect
on this type; size the cells with `cellWidth`, `cellHeight`, `cellGap` and `cellRadius` instead. The
accessibility label and progress text are localized, see [Localization](#localization).

| Prop             | Type                            | Default               | Description                                                              |
| ---------------- | ------------------------------- | --------------------- | ------------------------------------------------------------------------ |
| `name`           | `string`                        | **Required**          | Field name                                                               |
| `length`         | `number`                        | `6`                   | Number of cells (floored, at least 1)                                    |
| `characters`     | `'numeric' \| 'alphanumeric'`   | `'numeric'`           | Accepted characters                                                      |
| `value`          | `string`                        | -                     | Controlled value                                                         |
| `defaultValue`   | `string`                        | -                     | Initial value when uncontrolled (sanitized, no `onComplete`)             |
| `placeholderTextColor` | `string`                  | grey-500              | Colour of the placeholder character in empty cells                       |
| `onChangeText`   | `(text: string) => void`        | -                     | Called with the sanitized value on every change                          |
| `onComplete`     | `(value: string) => void`       | -                     | Called when user input fills every cell                                  |
| `blurOnComplete` | `boolean`                       | `false`               | Blurs the field once the code is complete                                |
| `secureTextEntry`| `boolean`                       | -                     | Shows ● instead of the characters; also secures the field for screen readers |
| `placeholder`    | `string`                        | -                     | First character is shown in each empty cell                              |
| `hasError`       | `boolean`                       | `false`               | Paints the cells in the error state                                      |
| `errorMessage`   | `string`                        | -                     | Message under the cells; also paints the error state                     |
| `disabled`       | `boolean`                       | -                     | Disables the field and dims it                                           |
| `cellWidth`      | `number`                        | stretch (min 44)      | Cell width in px                                                         |
| `cellHeight`     | `number`                        | `52`                  | Cell height in px                                                        |
| `cellGap`        | `number`                        | `8`                   | Gap between cells in px                                                  |
| `cellRadius`     | `number`                        | `8`                   | Cell border radius in px                                                 |
| `cellAlign`      | `'start' \| 'center' \| 'end'`  | `'center'`            | Horizontal alignment of the row                                          |
| `cellVariant`    | `Variant`                       | `'neutral-alpha-200'` | Border of an idle cell                                                   |
| `focusedVariant` | `Variant`                       | `'primary'`           | Border of the focused cell                                               |
| `errorVariant`   | `Variant`                       | `'danger'`            | Border of the cells in the error state                                   |
| `theme`          | `'light' \| 'dark'`             | `'light'`             | Cell background and text colours                                         |
| `renderSeparator`| `boolean`                       | `false`               | `Input` only: shows the separator line (off by default for this type)    |

## Related

- **[PIN Input](/docs/components/input-pin)**
- **[Timer](/docs/components/timer)**
