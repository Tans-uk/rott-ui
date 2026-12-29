---
sidebar_position: 1
title: Container
description: "Container is the React Native screen root wrapper: it keeps the top safe area, paints the background and sets the system bars."
---

# Container

The Container component is the root wrapper for your screens. It keeps the space for the top safe area, paints the screen background and sets the system bars.
It adds no padding of its own.

## Features

- 📱 Automatic safe area handling
- 🎨 Customizable backgrounds
- 📏 Padding props, none by default
- 👆 Backdrop press handling

## Basic Usage

```tsx
import { Container } from '@tansuk/rott-ui';

<Container>
  {/* Your screen content */}
</Container>
```

## Padding

A Container has no padding unless you give it some, with `paddingHorizontal` or any other padding
prop. `noPadding` sets `paddingHorizontal` to 0, also over a `paddingHorizontal` you pass; it does
not change the other padding props, and without `paddingHorizontal` it changes nothing.

```tsx
<Container paddingHorizontal={16}>
  {/* Content 16 points from either edge */}
</Container>
```

Padding and `borderWidth` apply inside the Container, around its content. Margins, width (with
`minWidth` and `maxWidth`), `minHeight`, `maxHeight`, position and `opacity` apply to the Container
itself. A `height` without a `maxHeight` only limits the painted content; the Container itself keeps its
height.

Your `style` goes to the content. A padding in it wins over the same padding prop; a margin, a width,
a position or an opacity in it comes on top of the prop, so use one of the two.

## Centered Content

`center` centres the children both ways. An `alignItems*` or `justifyContent*` prop given with it
wins on its own axis.

```tsx
<Container center>
  <Label text="Centered Content" />
</Container>
```

## Modal Screen

`isModalScreen` has no effect. It is deprecated and will be removed in a future release.

## Status Bar

The status bar is hidden unless `showStatusBar` is set. When it shows, its icons follow the
background: light on colours that take white text (the default `grey-800`, `grey-900`, `primary`),
dark on light colours (`white`, `grey-100`, `secondary`), on `transparent` and on a literal colour.
With nested Containers, the one mounted last decides the status bar icons and whether the bar
shows, so a Container inside another, or on a screen opened later, wins over the outer one.

```tsx
<Container showStatusBar backgroundColor="grey-900">
  {/* Light status bar icons */}
</Container>
```

On iOS 27 an app on React Native 0.81 built with Xcode 27 has no say over the status bar: neither the
icon colour nor `showStatusBar` takes effect there. See [iOS](../guides/system-bars.md#ios).

The Container does this with a [SystemBars](../guides/system-bars.md), which also gives the buttons of
Android's navigation bar the same colour as the status bar icons. On a screen that stays mounted,
such as a tab, see [Tabs and stacks](../guides/system-bars.md#tabs-and-stacks).

## iPhone Duo

When an iPhone Duo is closed, or open and held sideways, the system reserves a strip at one side of
the window for its own controls. The Container keeps that strip free and draws a vertical bar in it,
with the buttons of its [Header](./header.md#iphone-duo) at the top and the items of its
[BottomMenu](./bottom-menu.md#iphone-duo) at the bottom. Without either there is no bar, unless a
[TwoPane](./two-pane.md) needs a Back button there. Open and held upright, and on every other device,
nothing changes. What an app needs for this is in the [iPhone Duo guide](../guides/iphone-duo.md).

- Only the outermost Container of the screen has the bar and keeps the strip free. Bars in a
  Container inside it stay horizontal, and so do bars outside a Container or in the library's
  [Modal](./modal.md).
- Bars inside a [Content](./content.md) are content: they stay where they are. A Container inside a
  Content has no bar and keeps no strip free. The `children` of a `Header`, a `Footer` and a
  `ButtonGroup` are inside a Content, so bars in them stay where they are too.
- React Native's own `Modal` inside a Container still belongs to that Container, so a `Header` in it
  sends its buttons to the bar behind the modal. Set `sideBar='off'` on that
  [Header](./header.md#iphone-duo) or [BottomMenu](./bottom-menu.md#iphone-duo), or give the modal's
  content a Container of its own; bars in that one stay horizontal.
- The bar has the background of the `BottomMenu`, or of the `Header`. When neither has one, or the
  Header's is transparent, it has the Container's.
- In the left app in Split View the system reserves no strip. There the Container makes room for
  the bar itself, and only when it has something to show.
- To keep all bars horizontal, set [`layout.sideBar`](/docs/theming/rott-config#layout) to `'off'`.
  That also turns the system's vertical bar off, so there is no strip to keep free. To keep one
  `Header` or `BottomMenu` horizontal, use its `sideBar` prop.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Screen content |
| `noPadding` | `boolean` | `false` | Sets `paddingHorizontal` to 0, also over one you pass. There is no padding by default |
| `center` | `boolean` | `false` | Center content |
| `isModalScreen` | `boolean` | `false` | Deprecated: has no effect |
| `disableSafeAreaView` | `boolean` | `false` | Remove the space for the top safe area |
| `backgroundColor` | `string` | `grey-800` | A theme colour name, such as `grey-900`, or a colour. Without one (or with `null`) the Container paints `grey-800`, the library's own when your palette has none |
| `closeOnClick` | `boolean` | `false` | Backdrop press enabled |
| `showStatusBar` | `boolean` | `false` | Show the status bar; it is hidden unless set |

## Accessibility

With `closeOnClick`, the backdrop is a button named "Close" / "Kapat" for screen readers.

## Example

```tsx
<Container noPadding>
  <Header title="My Screen" />
  <Content flex={1}>
    {/* Content */}
  </Content>
</Container>
```
