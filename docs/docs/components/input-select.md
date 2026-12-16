---
title: Select Input
description: Dropdown select input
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

## Related

- **[Input](/docs/components/input)**
