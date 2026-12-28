---
sidebar_position: 5
title: Skeleton
description: "Skeleton shows shimmering React Native loading placeholders with custom size and radius, and respects reduced motion."
---

# Skeleton

Skeleton displays animated loading placeholders while content is being fetched.

## Features

- ✨ Shimmer animation
- 📏 Customizable dimensions
- 🎯 Border radius control
- 🔒 Optional animation disable

## Basic Usage

```tsx
import { Skeleton } from '@tansuk/rott-ui';

<Skeleton show={isLoading} width={200} height={20} />
```

## Custom Dimensions

```tsx
<Skeleton show={true} width={300} height={100} radius={12} />
```

## No Animation

```tsx
<Skeleton show={true} width={200} height={20} noAnimation />
```

The skeleton is also still when the phone asks for less motion (Reduce Motion on iOS, Remove
animations on Android), and stops if that is turned on while it shows.

## Testing {#testing}

The shimmer is drawn with `react-native-svg`. If your Jest setup mocks that package by hand, the
mock needs `Defs`, `LinearGradient`, `Rect` and `Stop` as well as `Svg`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `show` | `boolean` | **Required** | Show skeleton |
| `width` | `number` | **Required** | Width |
| `height` | `number` | **Required** | Height |
| `radius` | `number` | `4` | Border radius |
| `noAnimation` | `boolean` | `false` | Disable animation |

`width` and `height` are numbers; percentages are not supported. Skeleton takes no margin props, so space skeletons with `gap` on the parent `Item`.

## Examples

### Loading Card

```tsx
function LoadingCard() {
  return (
    <Item paddingHorizontal={16} paddingVertical={16} gap={8} backgroundColor="white" borderRadius={12}>
      <Skeleton show={true} width={326} height={200} radius={8} />
      <Skeleton show={true} width={260} height={20} />
      <Skeleton show={true} width={196} height={16} />
    </Item>
  );
}
```

### Loading List

```tsx
function LoadingList() {
  return (
    <>
      {[1, 2, 3, 4, 5].map((i) => (
        <Item key={i} row gap={12} paddingVertical={12} paddingHorizontal={16}>
          <Skeleton show={true} width={48} height={48} radius={24} />
          <Item flex={1} gap={8}>
            <Skeleton show={true} width={210} height={16} />
            <Skeleton show={true} width={150} height={14} />
          </Item>
        </Item>
      ))}
    </>
  );
}
```

### With Item Component

```tsx
<Item skeletonShow={isLoading} skeletonStyle={{ width: 200, height: 100 }}>
  <Label text="Actual Content" />
</Item>
```
