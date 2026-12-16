---
sidebar_position: 2
title: Content
description: Scrollable content container with keyboard handling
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

## Scroll events and ref {#scroll-events-and-ref}

`scrollViewProps` passes props to the inner scroll view, which is where `onScroll`, `ref` and similar props belong. It is ignored when neither `scrollEnabled` nor `keyboardAvoidingView` is set.

Content's defaults (indicators, `bounces`, `overScrollMode`, `contentInsetAdjustmentBehavior`) can be overridden. These keys cannot be set through `scrollViewProps`: `children`, `contentContainerStyle`, `refreshControl`, `enabled` and `extraKeyboardSpace`. Use `contentContainerStyle`, `refreshControl` and `keyboardVerticalOffset` on `Content` instead.

Infinite scroll, loading more items near the bottom:

```tsx
<Content
  scrollEnabled
  scrollViewProps={{
    scrollEventThrottle: 16,
    onScroll: ({nativeEvent: {contentOffset, contentSize, layoutMeasurement}}) => {
      const distanceToEnd = contentSize.height - layoutMeasurement.height - contentOffset.y
      if (distanceToEnd < 200) loadMore()
    },
  }}>
  {items}
</Content>
```

Scrolling from code with a ref:

```tsx
import type {KeyboardAwareScrollViewRef} from 'react-native-keyboard-controller'

const scrollRef = useRef<KeyboardAwareScrollViewRef>(null)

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
