---
title: Date Input
description: "Date Input opens the native date, time or datetime picker in React Native, with minimum and maximum date limits."
---

# Date Input

Date and datetime picker with native platform UI.

:::info Required package
The picker comes from `@react-native-community/datetimepicker` (8.0.0 or later), a peer dependency of Rott UI. Install it in your app; see [Installation](/docs/getting-started/installation#install-peer-dependencies).
:::

## Features

- 📅 Date picker
- ⏰ Time picker
- 🗓️ DateTime picker
- 🎨 Platform-native UI
- 🌍 Locale support

## Basic Usage

```tsx
import {format} from 'date-fns'
import {Input} from '@tansuk/rott-ui'

const [date, setDate] = useState<Date>()

<Input
  name='birthdate'
  type='date'
  mode='date'
  value={date && format(date, 'yyyy-MM-dd')}
  onDateChange={setDate}
/>
```

The samples on this page format dates with `format` from `date-fns`. Rott UI no longer needs that
package: install it in your app, or use another formatter. `value` needs a local date JavaScript can
parse, such as `2026-01-05`; `toISOString` and `toLocaleDateString` do not give that in every time
zone and language.

`value` is a string, while `onDateChange` gives you a `Date`:

- The field shows `value` exactly as you pass it, so format it the way it should read.
- The picker reads the same string with `new Date(value)`, so it must be a date JavaScript can parse. A `yyyy-MM-dd` value is taken in the device's time zone.
- An input that mounts with a `value` calls `onDateChange` once, with that date moved into `minimumDate` and `maximumDate` first and, in `date` mode, reported as the next point describes. So the date it reports can differ from `value`: on the day of a `minimumDate` that has a time of day, it is `minimumDate` itself.
- In `date` mode a date is a calendar day. `onDateChange` gives midnight of the chosen day on the app's clock, or `minimumDate` itself when that midnight would be earlier (a minimum with a time of day, on its own day). The picker gets every date (the value, the opening day, `minimumDate`, `maximumDate`) at noon of its day, so the day it shows does not move when the phone and the JavaScript engine disagree about the time zone offset of a past date by an hour or two. The `time` and `datetime` modes pass times through unchanged.

## Date Modes

### Date Only

```tsx
<Input
  name='birthdate'
  type='date'
  mode='date'
  label='Birth Date'
  value={date && format(date, 'yyyy-MM-dd')}
  onDateChange={setDate}
/>
```

### Time Only

```tsx
<Input
  name='appointmentTime'
  type='date'
  mode='time'
  label='Appointment Time'
  value={time && format(time, "yyyy-MM-dd'T'HH:mm")}
  onDateChange={setTime}
/>
```

### Date and Time

```tsx
<Input
  name='appointment'
  type='date'
  mode='datetime'
  label='Appointment'
  value={datetime && format(datetime, "yyyy-MM-dd'T'HH:mm")}
  onDateChange={setDatetime}
/>
```

## Accessibility

The field is a button for screen readers. It reads its own text: the shown date, or the
placeholder. The input's visible `label` is read on its own before it, as for the text inputs, so
the field is not named after it again. Pass `accessibilityLabel` to name the field yourself; the
shown date is then its value. A `disabled` field is announced as disabled, and its calendar icon is
then not a button. The calendar icon is named "Select Date" / "Tarih Seç" (an `accessibilityLabel`
on `rightIcon` replaces it), and the back button of the date sheet "Back" / "Geri".

## Props

| Prop | Type | Description |
|------|------|-------------|
| `name` | `string` | **Required** - Input identifier |
| `type` | `'date'` | **Required** - Must be 'date' |
| `mode` | `'date' \| 'time' \| 'datetime' \| 'modal-date' \| 'modal-time' \| 'modal-datetime'` | Picker mode. The `modal-*` modes first show the quick choices in `data` |
| `value` | `string` | Current value, shown as given |
| `data` | `DataModel[]` | Quick choices (`{ label, value }`) for the `modal-*` modes |
| `onDateChange` | `(date: Date) => void` | Date change handler |
| `minimumDate` | `Date` | Minimum selectable date. `onDateChange` never gives an earlier moment |
| `maximumDate` | `Date` | Maximum selectable date. `onDateChange` never gives a later moment |
| `date` | `Date` | The day the picker opens at while the field is empty. It fills nothing until the person confirms; `value` wins over it, and a day outside `minimumDate`/`maximumDate` becomes the nearest allowed one. Without it an empty field opens at now |
| `label` | `string \| InputLabelProps` | Input label |
| `placeholder` | `string` | Shown while there is no value. Defaults to "Select a date" in the active language |
| `modalId` | `number` | Replaces the id of the picker modal the input shows and hides. See [Picker modal id](#modal-id) |

## Platforms {#platforms}

On **iOS** the picker is a wheel in a sheet with an OK button (and Clear with `allowClear`).

On **Android** the picker is the system dialog, with no sheet around it:

- Its OK fills the field, in the same shape as on iOS. Cancel, the back button and a touch outside change nothing.
- With `allowClear` and a value, its third button clears the field.
- `datetime` asks for the day first, then for the time; cancelling the time changes nothing.
- The buttons read OK, Cancel and Clear in the library's language. Pass `positiveButton`, `negativeButton` or `neutralButton` (`{label, textColor}`) to change them.
- `display` picks the look: `spinner` (the default, wheels, which reach a distant year quickly, as for a birth date) or `calendar` for days, `spinner` or `clock` for times. A look is used only in the dialog it fits; otherwise that dialog uses `spinner`. In `datetime`, `calendar` applies to the day and `clock` to the time. These options also reach the dialog: `is24Hour`, `minuteInterval`, `firstDayOfWeek`, `design`, `title`, `initialInputMode`, `fullscreen`, `onError`.
- The dialog follows the app's Android theme, light or dark.
- A second tap while it is open opens no other; it closes when the field unmounts or becomes `disabled`.
- If the dialog cannot open (the package rejects an option, or the app has no activity), the field stays usable and the error goes to your `onError`, or to `console.error` without one.

Versions of `@react-native-community/datetimepicker` (8.0.0 or later): the button objects work in every 8.x. `firstDayOfWeek` reaches the Android dialog from 8.1.0, and `design: 'material'` with `title`, `initialInputMode` and `fullscreen` from 8.3.0; on earlier versions they are ignored and the default dialog opens. Rott UI declares the types of these options itself, so they type check with every 8.x.

### Testing on Android {#testing-on-android}

On Android there is no sheet, so `date-input-modal`, `date-input-confirm-button`, `date-input-clear-button` and the picker's `date-input-test-id` are not elements. Tap `date-input-value-container`, spy on `DateTimePickerAndroid.open` and answer through the `onChange` it received. Jest runs React Native tests as iOS by default, so set `Platform.OS = 'android'` in such a test and restore it afterwards:

```tsx
import {DateTimePickerAndroid} from '@react-native-community/datetimepicker'

const open = jest.spyOn(DateTimePickerAndroid, 'open').mockImplementation(() => {})
fireEvent.press(screen.getByTestId('date-input-value-container'))

const dialog = open.mock.calls[0][0]
act(() => dialog.onChange?.({type: 'set', nativeEvent: {timestamp: 0, utcOffset: 0}}, new Date(1990, 11, 17)))
```

The `modal-*` modes show the library's list of quick choices on both platforms; "Select Date" then opens the platform's picker.

## Picker modal id {#modal-id}

The picker is shown in a `Modal` with a fixed id. Pass `modalId` to use your own, as on `SelectInput`. It replaces the id of whichever picker modal the platform uses, in show and in every hide; the default ids are unchanged. On Android only the list of the `modal-*` modes is a modal; the date itself is the system dialog.

Modal nests a modal only under modals with smaller ids, so a picker opened from inside a sheet with a higher id is not drawn. Pass an id larger than the sheet's.

```tsx
<Input
  name='birthdate'
  type='date'
  mode='date'
  modalId={FORM_MODAL_ID + 1}
  value={date && format(date, 'yyyy-MM-dd')}
  onDateChange={setDate}
/>
```

## With Min/Max Dates

```tsx
const today = new Date()
const maxDate = new Date()
maxDate.setFullYear(maxDate.getFullYear() + 1)

<Input
  name='eventDate'
  type='date'
  mode='date'
  label='Event Date'
  value={eventDate && format(eventDate, 'yyyy-MM-dd')}
  onDateChange={setEventDate}
  minimumDate={today}
  maximumDate={maxDate}
/>
```

## Formatting Display

```tsx
import {format} from 'date-fns'

const [date, setDate] = useState(new Date())

<>
  <Input
    name='date'
    type='date'
    mode='date'
    value={format(date, 'yyyy-MM-dd')}
    onDateChange={setDate}
  />
  
  <Label 
    text={`Selected: ${format(date, 'MMM dd, yyyy')}`}
    marginTop={8}
  />
</>
```

## Validation Example

```tsx
import {format} from 'date-fns'
import {Formik} from 'formik'
import * as Yup from 'yup'

const DateSchema = Yup.object().shape({
  birthdate: Yup.date()
    .max(new Date(), 'Cannot be in future')
    .required('Required'),
})

<Formik
  initialValues={{birthdate: new Date()}}
  validationSchema={DateSchema}
  onSubmit={handleSubmit}>
  {({setFieldValue, handleBlur, values, errors, touched}) => (
    <Input
      name='birthdate'
      type='date'
      mode='date'
      label='Birth Date'
      value={format(values.birthdate, 'yyyy-MM-dd')}
      onDateChange={(date) => setFieldValue('birthdate', date)}
      errorMessage={touched.birthdate ? errors.birthdate : ''}
      touched={touched.birthdate}
      onBlur={handleBlur('birthdate')}
    />
  )}
</Formik>
```

## Age Restriction

```tsx
const eighteenYearsAgo = new Date()
eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18)

<Input
  name='birthdate'
  type='date'
  mode='date'
  label='Birth Date (18+ only)'
  maximumDate={eighteenYearsAgo}
  value={birthdate && format(birthdate, 'yyyy-MM-dd')}
  onDateChange={setBirthdate}
/>
```

## Related

- **[Input](/docs/components/input)** - Main input documentation
- **[Expire Date Input](/docs/components/input-expire-date)** - Card expiry
