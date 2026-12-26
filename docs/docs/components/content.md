---
sidebar_position: 2
title: Content
description: "Content is a scrollable React Native container with keyboard avoidance, pull-to-refresh support and bottom menu spacing."
---

# Content

The Content component is a scrollable container for your main content with automatic keyboard avoidance and pull-to-refresh support.

## Features

- 📜 Automatic scrolling
- ⌨️ Keyboard avoidance
- 🔄 Pull-to-refresh
- 📏 Flexible layout
- 📱 Bottom menu spacing

## Basic Usage

```tsx
import { Content } from '@tansuk/rott-ui';

<Content flex={1} scrollEnabled>
  {/* Your scrollable content */}
</Content>
```

## Keyboard Avoidance

```tsx
<Content 
  flex={1}
  keyboardAvoidingView
  keyboardVerticalOffset={100}
>
  <Input name="email" type="email" />
  <Input name="password" type="password" />
</Content>
```

## Pull to Refresh

```tsx
import { useState } from 'react';

function MyScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  return (
    <Content
      flex={1}
      scrollEnabled
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Content */}
    </Content>
  );
}
```

## Horizontal Layout

```tsx
<Content row>
  <Item width={200} height={200} />
  <Item width={200} height={200} />
</Content>
```

## Layout in Scroll Mode

When `scrollEnabled` or `keyboardAvoidingView` is set, `gap`, `alignItems*`, `justifyContent*`, `row` and `flexWrap` apply to the scrolled children. A `contentContainerStyle` you pass overrides them. `row` lays the children out horizontally, but scrolling stays vertical. Layout keys passed through `style` stay on the outer view; use `contentContainerStyle` for raw layout styles such as `alignContent` in scroll mode.

```tsx
<Content scrollEnabled alignItemsCenter justifyContentCenter gap={20}>
  <Item width={200} height={200} />
  <Item width={200} height={200} />
</Content>
```

## Taps while the keyboard is up {#taps-while-the-keyboard-is-up}

When `Content` scrolls, it sets `keyboardShouldPersistTaps='handled'` on its scroll view: with the keyboard up, one tap on a button, row or chip acts at once, and a tap on empty space still closes the keyboard. A tap that a button handles does not close the keyboard, so a Submit or Next button acts with the keyboard still up, and a sheet, modal or alert it opens appears over the raised keyboard: call `Keyboard.dismiss()` in the handlers that open a sheet or move on. To get the old behaviour back, where the first tap only closes the keyboard, pass `scrollViewProps={{keyboardShouldPersistTaps: 'never'}}`.

## Scroll events and ref {#scroll-events-and-ref}

`scrollViewProps` passes props to the inner scroll view, which is where `onScroll`, `ref` and similar props belong. It is ignored when neither `scrollEnabled` nor `keyboardAvoidingView` is set.

Content's defaults (indicators, `bounces`, `overScrollMode`, `contentInsetAdjustmentBehavior`, `keyboardShouldPersistTaps`) can be overridden. These keys cannot be set through `scrollViewProps`: `children`, `contentContainerStyle`, `refreshControl`, `enabled` and `extraKeyboardSpace`. Use `contentContainerStyle`, `refreshControl` and `keyboardVerticalOffset` on `Content` instead.

`contentInsetAdjustmentBehavior` is `'always'`, with one exception: on an iPhone Duo, in the left app of Split View, it is `'scrollableAxes'`. With `'always'` the system pushes the content 84 points in from the left there, although the window has no inset at that side; `'scrollableAxes'` keeps the insets at the top and the bottom.

Infinite scroll, loading more items near the bottom:

```tsx
const loading = useRef(false)

const loadNextPage = async () => {
  // onScroll keeps firing near the end, so load one page at a time
  if (loading.current) return
  loading.current = true
  try {
    await loadMore()
  } finally {
    loading.current = false
  }
}

<Content
  scrollEnabled
  scrollViewProps={{
    onScroll: ({nativeEvent: {contentOffset, contentSize, layoutMeasurement}}) => {
      const distanceToEnd = contentSize.height - layoutMeasurement.height - contentOffset.y
      if (distanceToEnd < 200) loadNextPage()
    },
  }}>
  {items}
</Content>
```

Scroll events arrive about every 16 ms; the inner scroll view sets that rate itself, so `scrollEventThrottle` has no effect.

Scrolling from code with a ref:

```tsx
import {useRef, type ComponentRef} from 'react'
import type {KeyboardAwareScrollView} from 'react-native-keyboard-controller'

const scrollRef = useRef<ComponentRef<typeof KeyboardAwareScrollView>>(null)

<Content scrollEnabled scrollViewProps={{ref: scrollRef}}>
  {items}
</Content>

scrollRef.current?.scrollTo({y: 0, animated: true})
```

A `ref` on `Content` itself still points at the outer `View`. Pass the scroll view ref through `scrollViewProps`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Content |
| `flex` | `number` | - | Flex value |
| `row` | `boolean` | `false` | Horizontal layout |
| `noPadding` | `boolean` | `false` | Remove padding |
| `keyboardAvoidingView` | `boolean` | `false` | Keyboard avoidance |
| `scrollEnabled` | `boolean` | `false` | Enable scrolling |
| `refreshControl` | `ReactElement` | - | Pull-to-refresh |
| `scrollViewProps` | `ContentScrollViewProps` | - | Props for the inner scroll view (`onScroll`, `ref`, ...). Excludes `children`, `contentContainerStyle`, `refreshControl`, `enabled`, `extraKeyboardSpace` |
| `hasBottomMenu` | `boolean` | `false` | Bottom menu spacing |

## Example

```tsx
<Content 
  flex={1}
  keyboardAvoidingView
  paddingHorizontal={24}
>
  <Input name="name" type="default" label="Name" />
  <Input name="email" type="email" label="Email" />
  <Button variant="primary" marginTop={24}>Submit</Button>
</Content>
```
