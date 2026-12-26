---
sidebar_position: 3
title: ToggleRow
description: "ToggleRow is a full-width React Native settings row with a title, description, switch and locked state."
---

# ToggleRow

ToggleRow is a full-width settings row: a title, an optional description, and a [Toggle](/docs/components/toggle)
on the right. By default the whole row is one press target.

## Features

- 📝 Title and description (string, `LabelProps` or element)
- 🔒 `locked` state with a lock icon and an optional badge
- 👆 Whole-row press (`pressableRow`), or switch-only
- ➖ `bottomSeparator` for settings lists
- ♿ One `switch` element for screen readers

## Basic Usage

```tsx
import {ToggleRow} from '@tansuk/rott-ui'
import {useState} from 'react'

function Example() {
  const [checked, setChecked] = useState(false)

  return (
    <ToggleRow
      title='Appointment reminders'
      description='We notify you the day before'
      checked={checked}
      onToggle={setChecked}
    />
  )
}
```

`ToggleRow` is controlled: it never keeps its own value. `onToggle` receives the new value.

## Settings List

Wrap the rows in your own container and use `bottomSeparator` to draw the line between them. Leave it off the last row.

```tsx
<Item>
  <ToggleRow title='E-mail' description='Appointment reminders' checked={email} onToggle={setEmail} bottomSeparator />
  <ToggleRow title='Push' checked={push} onToggle={setPush} bottomSeparator />
  <ToggleRow title='SMS' checked={sms} onToggle={setSms} />
</Item>
```

## Locked

A locked row is `disabled` plus a lock icon (`grey-800`, so it stays visible against the dimmed switch). Add `lockedLabel` to show a badge next to the title.

```tsx
// Lock icon and a "Required" badge
<ToggleRow title='Security alerts' checked locked lockedLabel='Required' />

// Lock icon only
<ToggleRow title='Billing notices' checked locked />
```

Pressing a locked row does nothing. `lockedLabel` is shown only when `locked` is set.

## Switch-Only Press

With `pressableRow={false}` only the switch toggles; the row itself is plain. The switch keeps a target of at least
44pt and carries the description as its accessibility hint.

```tsx
<ToggleRow title='Share usage data' pressableRow={false} checked={shared} onToggle={setShared} />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string \| LabelProps \| ReactNode` | **Required** | The row's name |
| `description` | `string \| LabelProps \| ReactNode` | - | Shown under the title |
| `checked` | `boolean` | `false` | Controlled value |
| `onToggle` | `(checked: boolean) => void` | - | Called with the new value |
| `disabled` | `boolean` | `false` | Dims the switch; presses do nothing |
| `locked` | `boolean` | `false` | `disabled` plus a lock icon |
| `lockedLabel` | `string` | - | Badge text next to the title; shown only when `locked` |
| `pressableRow` | `boolean` | `true` | The whole row toggles. `false`: only the switch does |
| `toggleSize` | `'sm' \| 'md'` | `'sm'` | Size of the switch, see [Toggle](/docs/components/toggle) |
| `bottomSeparator` | `boolean` | `false` | A hairline under the row |
| `leftIcon` / `rightIcon` | `InputIconProps` | - | Icon slots, same as in [Input](/docs/components/input). An icon with its own `onPress` does not toggle the row. An icon without `variant` or `color` defaults to `grey-800` (the `Icon` default is white, which is invisible on the row) |
| `size` | `Size` | - | Sizes the icon slots |
| `paddingHorizontal` | `number` | `16` | Applied to the pressable row itself |
| `paddingVertical` | `number` | `12` | Applied to the pressable row itself |
| `accessibilityLabel` | `string` | title text | Needed when `title` is an element |
| `testID` | `string` | `'toggle-row'` | Root testID. `-toggle`, `-badge`, `-lock`, `-description` and `-separator` are prefixed with it; the icon slots keep the fixed testIDs `input-field-left-icon` and `input-field-right-icon` |

`ToggleRow` also accepts the common layout props (margins and so on), like other components.

## Accessibility

- With `pressableRow`, the row is a single element with `accessibilityRole="switch"` and
  `accessibilityState={{checked, disabled}}`.
- The label is `accessibilityLabel` when given, otherwise the title text, plus `lockedLabel` when locked (for example
  "SMS, Required"). The hint is the description text, when it is a string or `LabelProps`.
- A React element `title` has no text to read, so it needs `accessibilityLabel`. Without it, a warning is logged once
  in development.
- With `pressableRow={false}`, the switch carries the role, state, label and hint instead.
- With `pressableRow`, a `leftIcon`/`rightIcon` that has an `onPress` and an `accessibilityLabel` is offered as an
  accessibility action on the row, named by that label, so VoiceOver and TalkBack users can reach it while the row stays
  one `switch` element. Running the action calls the icon's `onPress` and does not toggle. Two icons with the same label
  are offered once, the left one.
- A pressable icon without `accessibilityLabel` has no name and is not offered; a warning is logged once in development.
- An icon without `onPress` and without `accessibilityLabel` is decoration; with an `accessibilityLabel` it is read by
  that name where a screen reader can reach it.
- When an icon is triggered through a screen-reader action, its `onPress` gets the accessibility action event, not a
  touch event, so handlers must not rely on a touch position.
- A pressable element you place inside `title` or `description` keeps its own press for touch users; the row does not
  toggle then. With `pressableRow` it is **not** reachable by VoiceOver, because the row is one element. Use
  `pressableRow={false}` when `title` or `description` holds something pressable.
- The row is at least 52pt tall.

## Related

- **[Toggle](/docs/components/toggle)** - The switch on its own
- **[Input](/docs/components/input)** - `type='toggle'` builds on ToggleRow
