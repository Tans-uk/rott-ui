---
sidebar_position: 1
title: Container
description: Root wrapper component with safe area handling
---

# Container

The Container component is the root wrapper for your screens. It handles safe areas, provides consistent padding, and manages status bar configuration.

## Features

- 📱 Automatic safe area handling
- 🎨 Customizable backgrounds
- 📏 Optional padding control
- 🔒 Modal screen support
- 👆 Backdrop press handling

## Basic Usage

```tsx
import { Container } from '@tansuk/rott-ui';

<Container>
  {/* Your screen content */}
</Container>
```

## Without Padding

```tsx
<Container noPadding>
  {/* Full-width content */}
</Container>
```

## Centered Content

`center` centres the children both ways. An `alignItems*` or `justifyContent*` prop given with it
wins on its own axis.

```tsx
<Container center>
  <Label text="Centered Content" />
</Container>
```

## Modal Screen

```tsx
<Container isModalScreen>
  {/* Modal content */}
</Container>
```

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

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Screen content |
| `noPadding` | `boolean` | `false` | Remove padding |
| `center` | `boolean` | `false` | Center content |
| `isModalScreen` | `boolean` | `false` | Modal configuration |
| `disableSafeAreaView` | `boolean` | `false` | Remove the space for the top safe area |
| `backgroundColor` | `string` | `grey-800` | A theme colour name, such as `grey-900`, or a colour. Without one (or with `null`) the Container paints `grey-800`, the library's own when your palette has none |
| `closeOnClick` | `boolean` | `false` | Backdrop press enabled |
| `showStatusBar` | `boolean` | `false` | Show the status bar; it is hidden unless set |

## Example

```tsx
<Container noPadding>
  <Header title="My Screen" />
  <Content flex={1}>
    {/* Content */}
  </Content>
</Container>
```
