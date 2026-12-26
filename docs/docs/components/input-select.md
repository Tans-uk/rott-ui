---
title: Select Input
description: "Select Input is a React Native dropdown for choosing from predefined options, with multiple selection and search."
---

# Select Input

Dropdown select input for choosing from predefined options.

## Basic Usage

```tsx
<Input
  name='country'
  type='select'
  placeholder='Select country'
  list={[
    {label: 'United States', value: 'us'},
    {label: 'Turkey', value: 'tr'},
    {label: 'United Kingdom', value: 'uk'},
  ]}
  value={country}
  onSelectChange={setCountry}
/>
```

## With Label

```tsx
<Input
  name='category'
  type='select'
  label='Category'
  list={categories}
  searchable
  onSelectChange={handleSelect}
/>
```

## Multiple Selection

`type='multiSelect'` lets the user pick several options. Set the initial selection with `defaultValue`.

```tsx
<Input
  name='cities'
  type='multiSelect'
  label='Cities'
  list={[
    {label: 'Istanbul', value: 'ist'},
    {label: 'Ankara', value: 'ank'},
    {label: 'Izmir', value: 'izm'},
  ]}
  defaultValue={['ist']}
  onSelectChange={(values) => setCities(values)}
/>
```

## Props

| Prop | Type | Description |
|------|------|-------------|
| `list` | `SelectProps[]` | Select options |
| `onSelectChange` | `(value: string) => void`, `(value: string[]) => void` | Selection handler; gets one value for `'select'` and all selected values for `'multiSelect'` |
| `value` | `string` | Selected value of a `'select'` |
| `defaultValue` | `string`, `string[]` | Initially selected value, or values for `'multiSelect'` |
| `searchable` | `boolean` | Show a search field above the options. Default `false` |
| `modalId` | `number` | Id of the modal that shows the options. Default `50` |
| `emptyState` | `EmptyStateProps` | Shown when no option matches the search. Default: the bundled `rott-curious` image. With an [empty `rott.config`](/docs/theming/rott-config#empty-config) no bundled image is registered, so pass your own `name` or an `icon` |

### SelectProps

| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | **Required** - Text of the option |
| `value` | `string` | **Required** - Value of the option |
| `description` | `string` | Second line; shown in the list with `showDescription` |
| `disabled` | `boolean` | The option cannot be selected |

## Accessibility

The select field is a button that reads its own text. In the sheet, the back button is named "Back" /
"Geri" and the clear button of the search "Clear" / "Temizle". A pressable icon of the field with an
`accessibilityLabel` is offered as an accessibility action of the field, unless it is disabled.

Selects without a `modalId` share one sheet id. Only the select whose sheet is open updates it.
A select that mounts while a sheet is open takes it over when the sheet has its id and `name` and
the select that opened it is no longer mounted, for example when a loader stood in for the field.
Selects that repeat with the same `name`, for example one in every row of a list, need a `modalId`
of their own each: the takeover goes by the `name`.

## Related

- **[Input](/docs/components/input)**
