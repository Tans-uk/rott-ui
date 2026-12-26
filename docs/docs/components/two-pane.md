---
sidebar_position: 13
title: TwoPane
description: "TwoPane is a React Native layout that shows a list and its detail together in a wide window, and one at a time in a narrow one."
---

# TwoPane

TwoPane holds two related parts of a screen, such as a list and its detail. A wide window shows both.
A narrow one shows one of them and offers Back. On an open [iPhone Duo](../guides/iphone-duo.md) the
two meet where the screen folds. It was checked on simulators only, not on a real device; see
[what was checked](../guides/iphone-duo.md#what-was-checked).

## Basic Usage

```tsx
import React, { useState } from 'react';

import { Container, Content, Header, Item, Label, Pressable, TwoPane } from '@tansuk/rott-ui';

const orders = [
  { id: 1, title: 'Coffee beans' },
  { id: 2, title: 'Paper filters' },
];

export const OrdersScreen = () => {
  const [id, setId] = useState<number>();
  const order = orders.find((item) => item.id === id);

  return (
    <Container backgroundColor="white">
      <Header title="Orders" backgroundColor="white" />
      <TwoPane
        first={
          <Content flex={1} scrollEnabled>
            {orders.map((item) => (
              <Pressable key={item.id} text={item.title} onPress={() => setId(item.id)} />
            ))}
          </Content>
        }
        second={
          <Content flex={1} scrollEnabled>
            <Item>
              <Label>{order ? order.title : 'Choose an order'}</Label>
            </Item>
          </Content>
        }
        showSecond={order !== undefined}
        onBack={() => setId(undefined)}
      />
    </Container>
  );
};
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `first` | `ReactNode` | **Required** | The main part, a list for example |
| `second` | `ReactNode` | - | The part that belongs to it. Without it, `first` takes the whole area |
| `showSecond` | `boolean` | `false` | Where there is room for one part only, shows `second` instead of `first`. Ignored while both show |
| `onBack` | `() => void` | - | Set `showSecond` back to `false` here. With it, Back is offered while `second` shows alone |
| `testID` | `string` | `two-pane` | Of the component. The parts are always `two-pane-first` and `two-pane-second` |

## Where it goes {#where-it-goes}

- Put it directly in the screen's [Container](./container.md), beside the [Header](./header.md).
  Without a `Container` around it, content runs under the strip at the side of an iPhone Duo. A
  `Container` inside one of the parts does not keep the strip free, so it does not make up for that.
- Do not put it in a [Content](./content.md). Back is then always in a row above the part, also when
  the `Header` has a back button, so the screen can show two chevrons.
- It fills the space it gets and does not scroll. Give each part a `Content flex={1} scrollEnabled`
  or a list.
- It is for whole screens. In a sheet, a dialog, an action menu or a modal it shows one part, a
  `fullScreen` modal included. React Native's own `Modal` is not recognised.

## What shows {#what-shows}

| Device | Shows |
|--------|-------|
| iPhone Duo, open and held sideways | Both, side by side |
| iPhone Duo, open and held upright | Both, one above the other |
| iPhone Duo, closed or in Split View | One |
| Other devices, shorter window side at least 600 and width at least 700 | Both, side by side |
| Other devices, smaller windows | One |

- It follows the window, split screen and rotation included.
- The parts meet at the middle of the window. While the phone is half open, each adds padding beside
  the fold and nothing else moves. What you place absolutely in a part ignores that padding.
- `first` is on the leading side, or above. In a right-to-left layout it is on the right; the side
  bar does not move. The parts have no width setting.
- With one part showing, `showSecond` chooses it. With both showing it is ignored, so give `second`
  something to show when nothing is chosen, or leave `second` out: `first` then takes all. `null` and
  `false` count as left out.

## Back {#back}

Back needs `onBack`, and is offered only while `second` shows alone. A screen has one Back, one step
at a time. It is in one of three places:

1. **The `Header`'s back button.** A `Header` with `back` lends its button, also when it has a
   `leftIcon`. The button then calls `onBack` only, not `goBackFunction`, the theme's `goBack` or the
   `leftIcon`'s `onPress`, and `preventGoBack` does not matter. Screen readers call it by the library's "Back" text, in its language ("Geri" in Turkish). When
   `first` or both parts show, the button is the `Header`'s own again.
2. **The side bar** of an iPhone Duo, when no `Header` can lend its button: none has `back`, or the
   one that has it also has a `leftElement`.
3. **With horizontal bars,** when no `Header` can lend its button: on the left of the `Header` if that
   side is free. If it has a `leftIcon` or `leftElement`, or there is no `Header`, Back is in a row
   above the part.

A `Header` with [`sideBar='off'`](./header.md#iphone-duo) never lends its button, and Back is not put
on its left side either. Back is then in the side bar, or without one in the row above the part.

With two `TwoPane`s on a screen, the one opened last has the Back.

### Android's back button {#android-back-button}

Android's back button calls `onBack` whenever `second` shows alone, also when another screen has been
pushed on top. With a navigator, pass `onBack` only while the screen is focused:

```tsx
onBack={isFocused ? close : undefined}
```

### The colour of the chevron {#chevron-colour}

It follows the colour rules of [Header icons](./header.md#iphone-duo): readable on a theme colour,
white on a literal one. On a light screen write `backgroundColor="white"`, not `"#FFFFFF"`, on the
`Container` and the `Header`. A `Header` with `back` can also set the colour of the button it lends:

```tsx
import { Header } from '@tansuk/rott-ui';

<Header back leftIcon={{ name: 'chevron-left', variant: 'grey-900' }} />
```

## State and the keyboard {#state}

- Both parts stay mounted, so typed text, counters and scroll positions are kept. They are lost when
  you stop passing `second` or change its `key`.
- `second` is mounted from the start, also while hidden: an `autoFocus` field or a request in it runs
  while `first` shows.
- Changing from one part to the other closes the keyboard, where one part shows. Folding and turning
  keep it.

### Stacked parts and the keyboard {#stacked-keyboard}

On an open iPhone Duo held upright the parts are stacked, and the keyboard covers the lower one. When
it leaves less than 200 points of the lower part, TwoPane shows only the part that holds the focused
field, ending at the top of the keyboard. No Back is offered, and the keyboard stays. Both parts
return when the keyboard hides.

- When a tap in the first part should show its result in the second, for example a result under a
  search field, call `Keyboard.dismiss()`.
- A field in a `Modal` that you write inside the JSX of a part counts as being in that part.
- If a part avoids the keyboard itself, for example with `keyboardAvoidingView`, its space may be
  added on top of this.

## Bars in a part {#bars-in-a-part}

- A `Header` or `BottomMenu` inside a part stays there. It does not go to the side bar and is never
  asked for Back.
- When the parts are stacked, only the lower one reaches the bottom of the screen, so `hasBottomMenu`
  and `useBottomInset` in the upper one leave space that is not needed.
