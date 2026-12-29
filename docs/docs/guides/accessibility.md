---
sidebar_position: 6
title: Accessibility
description: "Build accessible React Native apps with Rott UI: roles and labels, color contrast, 44x44 touch targets and screen readers."
---

# Accessibility

Rott UI components are built with accessibility in mind, following WCAG 2.1 guidelines.

## Accessibility Features

All Rott UI components include:

- ✅ Proper accessibility roles
- ✅ Accessibility labels and hints
- ✅ Keyboard navigation support
- ✅ Screen reader compatibility
- ✅ Minimum touch targets (44x44)

## Names for Screen Readers

Rott UI names the controls it draws and exposes them to VoiceOver and TalkBack. Where only your app
knows what a control does, you give it the name.

### Sheets and dialogs

Each title, field and button inside a sheet or a dialog is an element of its own.

- The scrim behind a sheet is a button named "Close" / "Kapat" when a tap on it closes the sheet:
  there is an `onClose` and `disableOutsideClick` is not set. When a tap does nothing, the scrim is
  hidden from screen readers.
- The `closeButton` of a modal header and the scrim of a `Container` with `closeOnClick` are named
  "Close" / "Kapat".
- The back button of the select sheet and of the date sheet is named "Back" / "Geri", and the clear
  button of the select search "Clear" / "Temizle".

### Toasts

A screen reader hears every toast, and each one has a "Close" action. A toast with `onPress` is a
button and waits while a screen reader is on. See
[Notification](../components/notification.md#screen-readers).

### Text fields

A text field (`default`, `numeric`, `statement`, `email`, `password`, `pinPassword`, `cvc`,
`creditCard`, `iban`, `phone`, `plateNumber` and `expireDate`) is named by its visible `label`, as
you wrote it, not by the uppercased text on screen. Your own `accessibilityLabel` always wins, also
an empty string.

The `amount` type has two fields, named "&lt;label>, whole part" and "&lt;label>, decimal part"
("&lt;label>, tam kısım" and "&lt;label>, ondalık kısım" in Turkish). Your `accessibilityLabel` takes
the label's place in both.

The date and select fields are buttons that read their own text; they are not named by the `label`.

### Icons the library draws

| Control | English / Turkish |
|------|------|
| Password show and hide | Show password / Şifreyi göster, Hide password / Şifreyi gizle |
| Date field calendar icon | Select Date / Tarih Seç |
| Phone field contacts button | Choose from contacts / Rehberden seç |
| IBAN clear | Clear / Temizle |
| IBAN QR, with `rightIcon.onPress` | Scan QR code / QR kodu tara |

Replace a name by passing `accessibilityLabel` on that icon:

```tsx
<Input name='password' type='password' label='Password' rightIcon={{accessibilityLabel: 'Reveal password'}} />
```

The translation keys of these names are listed in
[Internationalization](/docs/guides/internationalization#screen-reader-keys).

### Decoration

An icon that cannot be pressed and has no name is not a stop for a screen reader: an `Input`
icon, a label icon, a `Header` icon or a `ToggleRow` icon without `onPress` and without
`accessibilityLabel`. Always hidden are the lock of a disabled field, the empty right slot of a
`Header` beside a `rightElement`, and the check box of a selectable `CommonItem`, where the row is
the control. These have `accessibilityElementsHidden` and
`importantForAccessibility='no-hide-descendants'`.

An icon that cannot be pressed but has an `accessibilityLabel` says something, for example a lock
named "Secure connection": it is read by that name and is not a button.

### Icons inside a row

`CommonItem`, the select field, the checkbox field and `ToggleRow` are one element for a screen
reader. An icon in the row with `onPress` and an `accessibilityLabel` is offered as an
accessibility action of the row, named by that label: in the Actions rotor of VoiceOver and the
actions menu of TalkBack. The action calls the icon's `onPress`; the row's own press stays the
default action. A disabled `CommonItem`, select or checkbox row offers none, and an icon with
`disabled` is not offered. Two icons with the same label are offered once, the left one.

### What you must name

| The library names | You name |
|------|------|
| Text fields, by their `label` | A text field without a `label` (`accessibilityLabel` or `placeholder`) |
| The `Header` back control, a modal's close button and scrim | `Header` `leftIcon` and `rightIcon` with `onPress` |
| The icons in the table above | `Input` `leftIcon`, `rightIcon` and `label.icon` with `onPress` |
| A `Button` with text | A `Button` with only an icon |
| A `BottomMenu` item with a `title` | A `BottomMenu` item without a `title` |
| | `CommonItem` and `ToggleRow` icons with `onPress` |
| | A checkbox field without a `description`, the input of a toggle without `inputLabel` |

In development, Rott UI logs a warning with `console.warn` for a control that only your app can
name. The text starts with `[rott-ui] <Component>:`, each text is logged once, and nothing is logged
in a release build. You get one for:

- `Header`: a `leftIcon` or `rightIcon` with `onPress` and no `accessibilityLabel`.
- `Button`: no `text`, no children and no `accessibilityLabel`. A button with element children does
  not warn: the screen reader reads the child text.
- `CommonItem`: a `leftIcon` or `rightIcon` with `onPress` and no `accessibilityLabel`.
- `BottomMenu`, in the menu and the side bar: an item with neither `title` nor `accessibilityLabel`.
- `Input`: a `leftIcon`, `rightIcon` or `label.icon` with `onPress` and no `accessibilityLabel`; a
  `checkbox` with neither `description` nor `accessibilityLabel`; a `toggle` that shows its input
  without `inputLabel`; a text field with no `label`, no `accessibilityLabel` and no `placeholder`
  of your own.
- `ToggleRow`: a pressable icon without `accessibilityLabel`.

### What was checked on devices

- On the iOS simulator (iPhone 18 Pro, iOS 27.3), in the app's accessibility tree: fields named by
  label, the amount parts, the password, contacts and QR buttons, rows with a check box as one
  element, and a sheet, a dialog, an action menu and a select sheet with their inner controls as
  separate elements.
- On the Android emulator (API 35) with TalkBack 15: a filled text field named by its label is read
  as the label and then the typed value ("Account holder", then "Ada. Edit box. Full name").
- Not checked: VoiceOver by ear, the Actions rotor, swipe navigation with TalkBack, older Android or
  TalkBack versions (on some older versions a content description on an edit field may be read in
  place of the typed value), a real device.

## Button Accessibility

```tsx
<Button
  variant='primary'
  accessibilityLabel='Submit form'
  accessibilityHint='Submits the registration form'
  accessibilityRole='button'
  onPress={handleSubmit}>
  Submit
</Button>
```

### Icon-Only Buttons

Always provide labels for icon-only buttons:

```tsx
<Button
  circle
  leftIcon={{name: 'remove-big', width: 24, height: 24}}
  accessibilityLabel='Close modal'
  accessibilityRole='button'
  onPress={handleClose}
/>
```

## Input Accessibility

```tsx
<Input
  name='email'
  type='email'
  label='Email Address'
  placeholder='Enter your email'
  accessibilityLabel='Email address input field'
  accessibilityHint='Enter your email address to sign in'
/>
```

## Label Accessibility

```tsx
<Label
  text='Important Message'
  accessibilityRole='header'
  accessibilityLabel='Important notification message'
/>
```

## Interactive Elements

### Pressable

```tsx
<Pressable
  accessibilityLabel='View details'
  accessibilityRole='button'
  accessibilityHint='Opens detailed information'
  onPress={openDetails}>
  <Label text='View Details' />
</Pressable>
```

### Toggle

```tsx
<Item row alignItemsCenter>
  <Toggle
    isOn={enabled}
    onToggleChange={setEnabled}
    accessibilityLabel='Enable notifications'
  />
  <Label text='Notifications' marginLeft={12} />
</Item>
```

`Toggle` sets the `switch` role and the checked state itself.

## Color Contrast

WCAG AA asks for 4.5:1 for normal text and 3:1 for large text. Not every default color reaches that on white:

| Color on white | Contrast | Use for text |
|------|------|------|
| `grey-900` | 11.25:1 | Any size |
| `danger-700` | 6.47:1 | Any size |
| `success-700` | 5.48:1 | Any size |
| `primary-700` | 5.41:1 | Any size |
| `danger` | 3.34:1 | Large text only |
| `primary` | 2.78:1 | No |
| `success` | 2.65:1 | No |

For colored text on a light background, use the `-700` or `-800` colors.

### Testing Contrast

Test your custom colors:

```tsx
// Good contrast
<Label text="Readable" variant="grey-900" />

// Poor contrast (avoid)
<Label text="Hard to read" variant="grey-200" />
```

## Touch Targets

Ensure minimum 44x44 touch targets:

```tsx
// Good
<Button
  circle
  size={{width: 44, height: 44}}
  leftIcon={{name: 'star', width: 24, height: 24}}
  accessibilityLabel="Add to favorites"
/>

// Too small (avoid)
<Pressable width={20} height={20}>
  <Icon name="star" />
</Pressable>
```

## Screen Reader Support

### Grouping Content

`accessible` makes the group one element for the screen reader:

```tsx
<Item accessible accessibilityLabel='User profile, John Doe, john@example.com'>
  <Label text='User Profile' />
  <Label text='John Doe' />
  <Label text='john@example.com' />
</Item>
```

### Live Regions

Announce dynamic content:

```tsx
<Label text={statusMessage} accessibilityLiveRegion='polite' accessibilityRole='alert' />
```

## Testing Accessibility

```tsx
import {render} from '@testing-library/react-native'

it('has proper accessibility labels', () => {
  const {getByLabelText} = render(<Button accessibilityLabel='Submit form'>Submit</Button>)

  expect(getByLabelText('Submit form')).toBeTruthy()
})

it('has proper accessibility role', () => {
  const {getByRole} = render(<Button accessibilityRole='button'>Submit</Button>)

  expect(getByRole('button')).toBeTruthy()
})
```

## Best Practices

### Do's ✅

- Provide meaningful accessibility labels
- Use semantic roles (button, header, link)
- Ensure sufficient color contrast
- Make touch targets at least 44x44
- Test with screen readers (VoiceOver/TalkBack)
- Provide hints for complex interactions

### Don'ts ❌

- Don't rely solely on color to convey information
- Don't forget labels for icon-only buttons
- Don't make touch targets too small
- Don't use vague labels like "Click here"
- Don't forget to test with assistive technologies

## Testing Tools

### iOS VoiceOver

Enable VoiceOver on iOS:
Settings → Accessibility → VoiceOver

### Android TalkBack

Enable TalkBack on Android:
Settings → Accessibility → TalkBack

## WCAG Compliance

Rott UI helps you meet WCAG 2.1 Level AA:

- ✅ Perceivable: Text alternatives; check [color contrast](#color-contrast) yourself
- ✅ Operable: Keyboard accessible, enough time
- ✅ Understandable: Readable, predictable
- ✅ Robust: Compatible with assistive technologies

## Related

- [Testing Guide](/docs/guides/testing)
- [Button Component](/docs/components/button)
- [Input Component](/docs/components/input)
