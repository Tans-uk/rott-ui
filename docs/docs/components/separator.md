---
sidebar_position: 1
title: Separator
description: "Separator draws horizontal or vertical dividers between React Native content, with custom color, size and opacity."
---

# Separator

Separator creates visual dividers between content sections.

## Features

- 📏 Horizontal and vertical
- 🎨 Customizable color
- 📐 Adjustable dimensions
- 🎯 Opacity control

## Basic Usage

```tsx
import { Separator } from '@tansuk/rott-ui';

<Separator size="full" />
```

Pass `size="full"` to a horizontal separator: without it, it is 1 wide.

## Horizontal

```tsx
<Separator orientation="horizontal" size="full" height={1} />
```

## Vertical

```tsx
<Separator orientation="vertical" width={1} height={50} />
```

## Custom Color

```tsx
<Separator size="full" variant="primary" />
<Separator size="full" variant="danger" />
<Separator size="full" variant="grey-200" />
```

## Custom Opacity

```tsx
<Separator size="full" opacity={0.5} />
<Separator size="full" opacity={0.2} />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Orientation |
| `size` | `Size` | - | Length as a share of the parent; `'full'` fills a column |
| `width` | `number \| string` | `1` | Width |
| `height` | `number \| string` | `1` | Height |
| `variant` | `Variant` | `'primary'` | Color variant |
| `opacity` | `number` | `1` | Opacity (0-1) |

## Examples

### Between List Items

```tsx
<Item paddingVertical={12}>
  <Label text="Item 1" />
</Item>
<Separator size="full" />
<Item paddingVertical={12}>
  <Label text="Item 2" />
</Item>
<Separator size="full" />
<Item paddingVertical={12}>
  <Label text="Item 3" />
</Item>
```

### In Forms

```tsx
<Input name="email" type="email" />
<Separator size="full" marginVertical={16} />
<Input name="password" type="password" />
```

### Vertical Divider

```tsx
<Item row alignItemsCenter>
  <Label text="Option 1" />
  <Separator orientation="vertical" height={20} marginHorizontal={12} />
  <Label text="Option 2" />
  <Separator orientation="vertical" height={20} marginHorizontal={12} />
  <Label text="Option 3" />
</Item>
```
