---
sidebar_position: 2
title: Toggle
description: "Toggle is an animated React Native switch for boolean values, with sizes, a disabled state and accessibility support."
---

# Toggle

Toggle provides an animated switch component for boolean values.

## Features

- 🎨 Smooth animations
- 🎯 Theme colors: the track is `primary` when on and `grey-200` when off; there is no color prop
- 🔒 Disabled state
- ♿ Accessibility support

## Basic Usage

```tsx
import { Toggle } from '@tansuk/rott-ui';
import { useState } from 'react';

function Example() {
  const [isOn, setIsOn] = useState(false);

  return (
    <Toggle 
      isOn={isOn}
      onToggleChange={setIsOn}
    />
  );
}
```

## Disabled State

```tsx
<Toggle 
  isOn={true}
  disabled
  onToggleChange={() => {}}
/>
```

:::note Disabled switches are dimmed
A disabled `Toggle` is now drawn at 40% opacity. Before, it looked the same as an enabled one. This applies
everywhere `Toggle` is used, including `ToggleInput`.
:::

## Sizes

```tsx
<Toggle size='md' isOn={isOn} onToggleChange={setIsOn} /> // 64x32, default
<Toggle size='sm' isOn={isOn} onToggleChange={setIsOn} /> // 52x32
```

## Accessibility

`Toggle` has `accessibilityRole="switch"` and reports `checked` and `disabled` in its accessibility state. Pass
`accessibilityLabel` (and optionally `accessibilityHint`) so a screen reader can name it. When the switch sits in a
settings row, prefer [ToggleRow](/docs/components/toggle-row), which makes the whole row one labelled element.

## Behaviour Change: Controlled Switch

A controlled `Toggle` (`isOn` set) no longer moves on press until the parent updates `isOn`. If the parent ignores
`onToggleChange`, the switch stays where it was. To keep the switch responsive, update `isOn` from `onToggleChange`
(optimistically) and revert it if the change fails.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `isOn` | `boolean` | - | Toggle state. Omit it for uncontrolled use: the switch starts off and flips on each press, and `onToggleChange` receives the new value. When set, it is controlled and the parent must update it |
| `onToggleChange` | `(value: boolean) => void` | - | Called with the new value |
| `disabled` | `boolean` | `false` | Disabled state; the switch is dimmed |
| `size` | `'sm' \| 'md'` | `'md'` | `md` is 64x32, `sm` is 52x32 |
| `accessibilityLabel` | `string` | - | Name read by screen readers |
| `accessibilityHint` | `string` | - | Hint read by screen readers |
| `hitSlop` | `Insets \| number` | - | Extends the press target |
| `testID` | `string` | - | Testing ID of the switch's outer element. The inner track and container keep the fixed testIDs `toggle-test-id` and `toggle-container-test-id` |

## Examples

For a row with a title, description and locked state, use [ToggleRow](/docs/components/toggle-row).

### Settings Toggle

```tsx
import { Toggle, Item, Label } from '@tansuk/rott-ui';

function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <>
      <Item row justifyContentSpaceBetween paddingVertical={12}>
        <Label text="Enable Notifications" />
        <Toggle isOn={notifications} onToggleChange={setNotifications} />
      </Item>

      <Item row justifyContentSpaceBetween paddingVertical={12}>
        <Label text="Dark Mode" />
        <Toggle isOn={darkMode} onToggleChange={setDarkMode} />
      </Item>
    </>
  );
}
```

### Form Toggle

```tsx
<Item row alignItemsCenter marginBottom={16}>
  <Toggle 
    isOn={agreedToTerms}
    onToggleChange={setAgreedToTerms}
  />
  <Label 
    text="I agree to the terms and conditions"
    marginLeft={12}
  />
</Item>
```
