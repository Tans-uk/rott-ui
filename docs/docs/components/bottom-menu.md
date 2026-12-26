---
sidebar_position: 5
title: BottomMenu
description: "BottomMenu is a React Native bottom navigation bar with icon or image items, safe area handling and phone or URL links."
---

# BottomMenu

BottomMenu provides a bottom navigation bar with customizable items, icons, and images.

## Features

- 📱 Bottom navigation
- 🖼️ Icon and image support
- 🎨 Customizable styling
- 📏 Safe area handling
- 🔗 Phone/URL linking

## Basic Usage

```tsx
import { BottomMenu, BottomMenuItemModel } from '@tansuk/rott-ui';

const menuItems: BottomMenuItemModel[] = [
  {
    icon: { name: 'banking', noStroke: true },
    title: 'Home',
    onPress: () => navigation.navigate('Home'),
  },
  {
    icon: { name: 'search', noStroke: true },
    title: 'Search',
    onPress: () => navigation.navigate('Search'),
  },
  {
    icon: { name: 'user', noStroke: true },
    title: 'Profile',
    onPress: () => navigation.navigate('Profile'),
  },
];

<BottomMenu menuItems={menuItems} />
```

## With Images

`scan-button` is an image of your own, see [Custom Images](./image.md#custom-images-auto-discovery).

```tsx
const menuItems: BottomMenuItemModel[] = [
  {
    icon: { name: 'banking' },
    title: 'Home',
    onPress: () => {},
  },
  {
    image: { name: 'scan-button', width: 56, height: 56 },
    accessibilityLabel: 'Scan',
    containerStyle: { top: -24 }, // Elevated button
    onPress: () => {},
  },
  {
    icon: { name: 'user' },
    title: 'Profile',
    onPress: () => {},
  },
];

<BottomMenu menuItems={menuItems} />
```

## Props

| Prop | Type | Description |
|------|------|-------------|
| `menuItems` | `BottomMenuItemModel[]` | Menu items |
| `sideBar` | `'auto' \| 'off'` | `'auto'` by default. On iPhone Duo, `'off'` keeps the items in this menu; see [iPhone Duo](#iphone-duo) |

### BottomMenuItemModel

| Prop | Type | Description |
|------|------|-------------|
| `icon` | `IconProps` | Item icon |
| `image` | `ImageProps` | Item image |
| `title` | `string` | Item title |
| `onPress` | `() => void` | Press handler |
| `containerStyle` | `ViewStyle` | Container style |
| `phone` | `string` | Phone number to call |
| `url` | `string` | URL to open |
| `accessibilityLabel` | `string` | Name read by screen readers; defaults to `title` |
| `accessibilityState` | `AccessibilityState` | For example `{selected: true}` on the item for the current place |

## Accessibility

Each item is a button for screen readers, named by its `title`. An item with only an icon or an
image has no title to read, so give it an `accessibilityLabel`; in development, an item with
neither logs a `[rott-ui] BottomMenu:` warning. Mark the item for the current place
with `accessibilityState={{selected: true}}`:

```tsx
const menuItems: BottomMenuItemModel[] = [
  {
    icon: { name: 'banking' },
    title: 'Home',
    accessibilityState: { selected: activeTab === 'home' },
    onPress: () => setActiveTab('home'),
  },
  {
    image: { name: 'scan-button', width: 56, height: 56 },
    accessibilityLabel: 'Scan',
    onPress: () => openQRScanner(),
  },
];
```

## Large system text {#large-system-text}

With a larger system text size the titles of the items grow up to 1.3 times their size and no
further; the menu keeps its height. The limit comes from
[`layout.barMaxFontSizeMultiplier`](/docs/theming/rott-config#layout) alone: there is no prop for
one item. In the side bar on iPhone Duo the limit is never above 2, because an item's height is
fixed there.

## iPhone Duo

On an iPhone Duo that is closed, or open and held sideways, the items move into the bar at the side
of the enclosing [Container](./container.md#iphone-duo), at the bottom and one below the other. The
menu then takes no space at the bottom of the screen, and `Content` ignores the extra space of
`hasBottomMenu`.

- An item raised with `containerStyle` (`top: -24`) sits in line with the others.
- Items that do not fit move into a last item, "More", which opens an
  [ActionMenu](./action-menu.md) with their titles, or their `accessibilityLabel` when they have
  none. An item chosen there is pressed with the press event of its row.
- The "More" menu shows text only. So items with neither `title` nor `accessibilityLabel` stay in the
  bar, and go behind "More" last.
- Only the outermost Container of the screen has the bar. A BottomMenu in a Container inside it,
  inside a [Content](./content.md) or outside a Container, for example in a navigator's tab bar,
  stays horizontal.
- A BottomMenu in React Native's own `Modal`, or in a portal, inside a Container puts its items in
  the bar behind the modal. Set `sideBar='off'` on it: it stays a horizontal menu where it is.
- To keep all bars horizontal and turn the system's vertical bar off, set
  [`layout.sideBar`](/docs/theming/rott-config#layout) to `'off'`.

## Examples

### Tab Navigation

```tsx
const [activeTab, setActiveTab] = useState('home');

const menuItems: BottomMenuItemModel[] = [
  {
    icon: { 
      name: 'banking', 
      variant: activeTab === 'home' ? 'primary' : 'grey-800' 
    },
    title: 'Home',
    onPress: () => setActiveTab('home'),
  },
  {
    icon: { 
      name: 'search', 
      variant: activeTab === 'search' ? 'primary' : 'grey-800' 
    },
    title: 'Search',
    onPress: () => setActiveTab('search'),
  },
  {
    icon: { 
      name: 'user', 
      variant: activeTab === 'profile' ? 'primary' : 'grey-800' 
    },
    title: 'Profile',
    onPress: () => setActiveTab('profile'),
  },
];

<BottomMenu menuItems={menuItems} />
```

### With Elevated Center Button

```tsx
const menuItems: BottomMenuItemModel[] = [
  { icon: { name: 'banking' }, title: 'Home', onPress: () => {} },
  { icon: { name: 'search' }, title: 'Search', onPress: () => {} },
  {
    image: { name: 'scan-button', width: 56, height: 56 },
    accessibilityLabel: 'Scan',
    containerStyle: { top: -24 },
    onPress: () => openQRScanner(),
  },
  { icon: { name: 'notification' }, title: 'Alerts', onPress: () => {} },
  { icon: { name: 'user' }, title: 'Profile', onPress: () => {} },
];
```

### With Phone Link

```tsx
const menuItems: BottomMenuItemModel[] = [
  {
    icon: { name: 'calling' },
    title: 'Call Support',
    phone: '+1234567890',
  },
];
```
