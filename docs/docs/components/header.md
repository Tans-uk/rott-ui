---
sidebar_position: 3
title: Header
description: "Header is a React Native navigation bar with a logo, title, back button and left or right action icons."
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

The title, subtitle and icons are white by default. On `primary`, `secondary`, `danger`, `success`, `warning`, `info`, `mint`, `white`, `grey-100`, `grey-900` and `grey-800` they take the colour that is readable on it (at least 4.5:1): dark on `secondary`, `warning`, `white` and `grey-100`, white on the others. Light tones such as `primary-100`, and `grey-200`, get white, which is not readable there: pass the title's own `variant` (and the icons' `variant`). They stay white with `backgroundColor="transparent"`, with an `*-outline` background (transparent too), with `defaultBackgroundColor` (the bar is `grey-800`, whatever `backgroundColor` says) and with a literal colour such as `"#123456"`. A `variant` on an icon or a `variant` or `color` on the title always wins.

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
  leftIcon={{ name: 'arrow-left', onPress: () => navigation.goBack(), accessibilityLabel: 'Back' }}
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
  rightIcon={{ name: 'remove-big', onPress: () => navigation.goBack(), accessibilityLabel: 'Close' }}
/>
```

## Accessibility

The title has the header role, so screen readers can jump to it.

Every pressable icon is announced as a button: the back control, and `leftIcon` or `rightIcon`
when it has an `onPress`. An icon without `onPress` and without `accessibilityLabel` is hidden from screen
readers; with an `accessibilityLabel` it is read by that name and is not a button. The right slot
beside a `rightElement`, which draws nothing, is always hidden.

- The back control is named by the translated "Back" / "Geri" and follows the language set in
  `RottProvider`.
- An icon has no text, so give `leftIcon` and `rightIcon` an `accessibilityLabel`. It goes on the
  pressable control, not on the picture inside it. On the left it also replaces the back control's
  default name. In development, a pressable icon without one logs a `[rott-ui] Header:` warning.

```tsx
<Header
  title="Inbox"
  leftIcon={{ name: 'burgermenu', onPress: openDrawer, accessibilityLabel: 'Menu' }}
  rightIcon={{ name: 'search', onPress: openSearch, accessibilityLabel: 'Search' }}
/>
```

## Large system text {#large-system-text}

With a larger system text size (iOS Larger Text, Android Font size) the title and the subtitle grow
up to 1.3 times their size and no further, so they stay whole in the header's fixed height. Change
the limit for the whole app with
[`layout.barMaxFontSizeMultiplier`](/docs/theming/rott-config#layout), or for one label by passing
`maxFontSizeMultiplier` with it:

```tsx
<Header title={{ text: 'Orders', maxFontSizeMultiplier: 1.6 }} />
```

The header of a [Modal](./modal.md) is a `Header`, so the title of a sheet follows the same limit. A
title that does not fit at the default text size still ends in "...".

## iPhone Duo

On an iPhone Duo that is closed, or open and held sideways, the back control, `leftIcon` and
`rightIcon` move into the bar at the side of the enclosing [Container](./container.md#iphone-duo).
They keep their handlers, labels and `testID`.

- The title, subtitle, logo, `children`, `leftElement` and `rightElement` stay in the row above the
  content. When nothing is left there, the row is not drawn.
- The bar has the `BottomMenu`'s background when there is one, otherwise the Header's, or the
  Container's when the Header's is missing or transparent. An icon without a `variant` of its own
  takes its colour from that background: when it is a theme colour name, the text colour that goes
  with it (dark on `white`, `grey-100`, `secondary` and `warning`, white on the others); when it is a
  literal colour, white, also on a light one such as `"#FFFFFF"`. To set the colour, use a theme
  colour name for the background, or give the icon a `variant`:
  `rightIcon={{ name: 'search', variant: 'grey-900' }}`.
- Only the outermost Container of the screen has the bar. A Header in a Container inside it, inside a
  [Content](./content.md) or in a [Modal](./modal.md) stays horizontal.
- In React Native's own `Modal`, or in a portal, inside a Container, the buttons go to the bar behind
  the modal, where they cannot be reached. Set `sideBar='off'` on that Header: the buttons stay in it,
  and it lends its back button to no [TwoPane](./two-pane.md#back). That modal covers the strip too,
  so pad its content by the insets; see the
  [guide](/docs/guides/iphone-duo#which-bars-move) for an example.
- To keep all bars horizontal and turn the system's vertical bar off, set
  [`layout.sideBar`](/docs/theming/rott-config#layout) to `'off'`.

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
| `leftIcon` | `HeaderIconProps` | - | Left icon, with an optional `onPress` and `accessibilityLabel` |
| `rightIcon` | `HeaderIconProps` | - | Right icon, with an optional `onPress` and `accessibilityLabel` |
| `sideBar` | `'auto' \| 'off'` | `'auto'` | On iPhone Duo, `'off'` keeps the buttons in this Header. See [iPhone Duo](#iphone-duo) |

## Examples

### Navigation Header

```tsx
<Header
  title="Home"
  leftIcon={{ name: 'burgermenu', onPress: () => navigation.openDrawer(), accessibilityLabel: 'Menu' }}
  rightIcon={{ name: 'notification', onPress: () => {}, accessibilityLabel: 'Notifications' }}
/>
```

### Modal Header

```tsx
<Header
  title="Edit Profile"
  leftIcon={{ name: 'remove-big', onPress: () => Modal.hideModal(EDIT_PROFILE_MODAL_ID), accessibilityLabel: 'Close' }}
  rightIcon={{ name: 'tick', onPress: handleSave, accessibilityLabel: 'Save' }}
/>
```
