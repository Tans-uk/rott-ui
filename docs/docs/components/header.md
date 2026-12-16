---
sidebar_position: 3
title: Header
description: Navigation header with logo and action buttons
---

# Header

The Header component provides a navigation bar with logo, title, and action buttons.

## Features

- 🎨 Logo support
- 📝 Title display
- 🔘 Left/right actions
- 🔙 Back button
- 📏 Custom height

## Basic Usage

```tsx
import { Header } from '@tansuk/rott-ui';

<Header title="My Screen" />
```

## With Logo

`logo` is the name of an image, here `company-logo.png` registered by [asset auto-discovery](/docs/theming/rott-config#asset-auto-discovery).

```tsx
<Header height={40} logo="company-logo" />
```

## Colours

The title, subtitle and icons are white by default. When `backgroundColor` is a built-in colour of your theme, they take the colour that is readable on it: dark on `secondary`, `warning`, `white` and `grey-100`, white on the others. With `backgroundColor="transparent"` or a literal colour such as `"#123456"` they stay white. A `variant` on an icon or a `variant` or `color` on the title always wins.

```tsx
<Header title="Home" backgroundColor="secondary" />
```

## With Actions

```tsx
<Header
  title="Settings"
  leftElement={<Icon name="burgermenu" width={24} height={24} />}
  rightElement={<Icon name="settings" width={24} height={24} />}
/>
```

## Multiple Icons

`leftIcon` and `rightIcon` take one icon each. For more, pass your own element:

```tsx
<Header
  title="Messages"
  leftIcon={{ name: 'arrow-left', onPress: () => navigation.goBack() }}
  rightElement={
    <Item row gap={16}>
      <Pressable onPress={() => {}}>
        <Icon name="search" width={24} height={24} />
      </Pressable>
      <Pressable onPress={() => {}}>
        <Icon name="menu-dot" width={24} height={24} />
      </Pressable>
    </Item>
  }
/>
```

## Close Button

Header has no close prop; use an icon with an `onPress`:

```tsx
<Header
  title="Modal Title"
  rightIcon={{ name: 'remove-big', onPress: () => navigation.goBack() }}
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string \| LabelProps` | - | Header title |
| `height` | `number` | `56` | Header height |
| `back` | `boolean` | `false` | Show a back control on the left |
| `goBackFunction` | `() => void` | `goBack` from the theme config | Called when the back control is pressed |
| `preventGoBack` | `boolean` | `false` | Keep the back control from navigating |
| `logo` | `ImageTypes` | - | Name of the logo image; shown instead of the title |
| `leftElement` | `ReactNode` | - | Left element |
| `rightElement` | `ReactNode` | - | Right element |
| `leftIcon` | `HeaderIconProps` | - | Left icon, with an optional `onPress` |
| `rightIcon` | `HeaderIconProps` | - | Right icon, with an optional `onPress` |

## Examples

### Navigation Header

```tsx
<Header
  title="Home"
  leftIcon={{ name: 'burgermenu', onPress: () => navigation.openDrawer() }}
  rightIcon={{ name: 'notification', onPress: () => {} }}
/>
```

### Modal Header

```tsx
<Header
  title="Edit Profile"
  leftIcon={{ name: 'remove-big', onPress: () => Modal.hideModal(EDIT_PROFILE_MODAL_ID) }}
  rightIcon={{ name: 'tick', onPress: handleSave }}
/>
```
