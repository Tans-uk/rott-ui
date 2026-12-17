---
title: Date Input
description: Date and datetime picker input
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

`value` is a string, while `onDateChange` gives you a `Date`:

- The field shows `value` exactly as you pass it, so format it the way it should read.
- The picker reads the same string with `new Date(value)`, so it must be a date JavaScript can parse. A `yyyy-MM-dd` value is taken in the device's time zone.
- An input that mounts with a `value` calls `onDateChange` once with that date.
- In `date` mode a date is a calendar day. `onDateChange` gives midnight of the chosen day on the app's clock. The picker gets every date (the value, the opening day, `minimumDate`, `maximumDate`) at noon of its day, so the day it shows does not move when the phone and the JavaScript engine disagree about the time zone offset of a past date by an hour or two. The `time` and `datetime` modes pass times through unchanged.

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
then not a button.

## Props

| Prop | Type | Description |
|------|------|-------------|
| `name` | `string` | **Required** - Input identifier |
| `type` | `'date'` | **Required** - Must be 'date' |
| `mode` | `'date' \| 'time' \| 'datetime' \| 'modal-date' \| 'modal-time' \| 'modal-datetime'` | Picker mode. The `modal-*` modes first show the quick choices in `data` |
| `value` | `string` | Current value, shown as given |
| `data` | `DataModel[]` | Quick choices (`{ label, value }`) for the `modal-*` modes |
| `onDateChange` | `(date: Date) => void` | Date change handler |
| `minimumDate` | `Date` | Minimum selectable date |
| `maximumDate` | `Date` | Maximum selectable date |
| `date` | `Date` | The day the picker opens at while the field is empty. It fills nothing until the person confirms; `value` wins over it, and a day outside `minimumDate`/`maximumDate` becomes the nearest allowed one. Without it an empty field opens at now |
| `label` | `string \| InputLabelProps` | Input label |
| `placeholder` | `string` | Shown while there is no value. Defaults to "Select a date" in the active language |
| `modalId` | `number` | Replaces the id of the picker modal the input shows and hides. See [Picker modal id](#modal-id) |

## Picker modal id {#modal-id}

The picker is shown in a `Modal` with a fixed id. Pass `modalId` to use your own, as on `SelectInput`. It replaces the id of whichever picker modal the platform uses, in show and in every hide; the default ids are unchanged.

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
