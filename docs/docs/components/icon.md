---
sidebar_position: 2
title: Icon
description: "Icon renders 100+ built-in SVG icons in React Native, with custom size, theme color variants and stroke or fill modes."
---

# Icon

The Icon component provides access to 100+ built-in SVG icons with support for custom colors, sizes, and stroke/fill modes.

:::info Prerequisites
The Icon component renders SVG files as React components. This requires `react-native-svg` and `react-native-svg-transformer` to be installed, and your Metro config to include the SVG setup. If icons are not rendering, see [Installation - SVG Icon Support](/docs/getting-started/installation#configure-svg-icon-support).
:::

## Features

- 🎨 100+ built-in icons
- 📏 Customizable size
- 🖌️ Stroke and fill modes
- 🎯 Theme color variants
- 🔧 Stroke width control

## Basic Usage

```tsx
import {Icon} from '@tansuk/rott-ui'

;<Icon name='burgermenu' width={24} height={24} />
```

## Icon Sizes

```tsx
<Icon name="star" width={16} height={16} />
<Icon name="star" width={24} height={24} />
<Icon name="star" width={32} height={32} />
<Icon name="star" width={48} height={48} />
```

## Color Variants

```tsx
<Icon name="star" width={24} height={24} variant="primary" />
<Icon name="star" width={24} height={24} variant="danger" />
<Icon name="star" width={24} height={24} variant="success" />
```

## Stroke vs Fill

```tsx
{
  /* Stroke mode (outline) */
}
;<Icon name='star' width={24} height={24} mode='stroke' />

{
  /* Fill mode (solid) */
}
;<Icon name='star' width={24} height={24} mode='fill' />
```

## Available Icons

Icon names are lowercase and hyphenated, and they are case-sensitive: an unknown name renders nothing.

### Interface Icons

- `burgermenu`, `menu-dot`, `remove`, `remove-big`, `plus`, `minus`
- `arrow-left`, `arrow-right`, `chevron-left`, `chevron-right`
- `tick`, `check-circle`, `remove-circle`, `warning-circle`, `information-circle`
- `search`, `filter`, `settings`
- `user`, `notification`, `mail`
- `star`, `star-fill`, `eye`, `eye-disable`
- `lock`, `location`, `calendar`
- `camera`, `gallery`, `qr`
- And more; `name` autocompletes in TypeScript

Icons that belonged to the logos of an earlier app are gone. Generic ones are replaced by existing icons: use `location-map` instead of `near-map` and `bulleted-list` instead of `near-bulleted-list`. See the [0.18.0 release notes](/docs/release-notes#0180).

### Currency Icons

- `money-add`, `money-remove`, `money-transfer`
- `credit-card`, `menu-wallet`
- `tl`, `usd`, `euro`, `gbp`

## Props

| Prop          | Type                 | Default      | Description   |
| ------------- | -------------------- | ------------ | ------------- |
| `name`        | `IconKeys`           | **Required** | Icon name     |
| `width`       | `number`             | `16`         | Icon width    |
| `height`      | `number`             | `16`         | Icon height   |
| `variant`     | `Variant`            | `'white'`    | Color variant |
| `mode`        | `'stroke' \| 'fill'` | `'fill'`     | Render mode   |
| `strokeWidth` | `number`             | `0` for `'fill'`, `1` for `'stroke'` | Stroke width  |

## Examples

### Navigation

```tsx
<Icon name="arrow-left" width={24} height={24} />
<Icon name="burgermenu" width={24} height={24} />
<Icon name="remove-big" width={24} height={24} />
```

### Actions

```tsx
<Icon name="plus" width={20} height={20} variant="primary" />
<Icon name="remove" width={20} height={20} variant="danger" />
<Icon name="tick" width={20} height={20} variant="success" />
```

### In Buttons

```tsx
<Button variant='primary' leftIcon={{name: 'plus', width: 20, height: 20}}>
  Add Item
</Button>
```

### In Headers

```tsx
<Header
  title='Settings'
  leftIcon={{name: 'arrow-left', onPress: () => navigation.goBack(), accessibilityLabel: 'Back'}}
  rightIcon={{name: 'search', onPress: () => {}, accessibilityLabel: 'Search'}}
/>
```

### Custom Icons (Auto-Discovery)

With `withRottAssets` in your Metro config, SVG files in `src/assets/icons/svg/` are automatically available by filename (without extension):

```tsx
// src/assets/icons/svg/my-logo.svg → name="my-logo"
<Icon name="my-logo" width={48} height={48} />
```

See [rott.config.ts - Asset Auto-Discovery](/docs/theming/rott-config#asset-auto-discovery).
