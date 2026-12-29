---
sidebar_position: 8
title: System Bars
description: "Set the colour of the status bar and Android's navigation bar, or hide the status bar, with the SystemBars component of Rott UI."
---

# System Bars

`SystemBars` sets the colour of the icons and buttons in the two system bars, and hides the top one.
It draws nothing. A [Container](../components/container.md#status-bar) renders one for you, so you
need it only where the screen calls for something else.

```tsx
import {SystemBars} from '@tansuk/rott-ui'

<SystemBars style='light' />
```

## Props {#props}

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `style` | `'light' \| 'dark' \| {statusBar?, navigationBar?}` | - | The colour of the icons and buttons: `'light'` ones for a dark surface, `'dark'` ones for a light one. A single value is for both bars |
| `hidden` | `boolean \| {statusBar?}` | - | Hides the top bar. The bottom one is never hidden |

The types `SystemBarsProps` and `SystemBarStyle` are exported as well. The navigation bar part is for
Android; on iOS it does nothing.

```tsx
<SystemBars style={{statusBar: 'light', navigationBar: 'dark'}} />
<SystemBars hidden />
```

## Which one wins {#which-one-wins}

The mounted `SystemBars` form a stack. **The last mounted one wins, value by value:** a value that
one leaves out comes from the one mounted before it. When it unmounts, the values before it come
back. Changing the props of one that is mounted does not move it to the front.

- A `Container` renders a `SystemBars` of its own: its icons follow the background, and it hides
  the status bar unless `showStatusBar` is set.
- React Native's own `StatusBar` is part of the same stack for the top bar.
- When the last one goes, the status bar shows again. A screen without a `Container` has the bar.
- Where no mounted one names a colour, the colour is the one that suits the system's light or dark
  theme. It follows a change of the theme while the app is open.

## Tabs and stacks {#tabs-and-stacks}

A screen that stays mounted, such as a tab or a screen below the top of a stack, does not take the
bars back when the user returns to it. Render `SystemBars` only while the screen is focused, inside
its `Container` or after it, so that it mounts after the `Container`'s own. With React Navigation:

```tsx
import {useIsFocused} from '@react-navigation/native'
import {Container, SystemBars} from '@tansuk/rott-ui'

/** `over` is what lies under the status bar: its icons take the opposite shade. */
function ScreenStatusBar({over}: {over: 'dark' | 'light'}) {
  const focused = useIsFocused()

  return focused ? (
    <SystemBars style={over === 'dark' ? 'light' : 'dark'} hidden={{statusBar: false}} />
  ) : null
}

export function HomeScreen() {
  return (
    <Container>
      <ScreenStatusBar over='dark' />
      {/* The screen's content */}
    </Container>
  )
}
```

## Android {#android}

### Edge to edge {#edge-to-edge}

Rott UI needs `edgeToEdgeEnabled=true` in `android/gradle.properties`, followed by a rebuild. See
[Installation](../getting-started/installation.md#edge-to-edge). When it is off, a development build
warns once. From React Native 0.86 on, Android 15 and later, which enforce it, count as on: without
the line a new emulator shows no warning, while your users on Android 14 and below are not edge to
edge.

### The navigation bar {#navigation-bar}

- On Android 8.1 and later the buttons take the colour you ask for, and the half transparent strip
  that the system draws under three buttons is left out.
- Before Android 8.1 the bar stays dark with light buttons, whatever the screens ask for.
- While a sheet or modal is open, its window has the system's own colour for the buttons, and its
  strip.

After Android creates the activity anew, for example when the font size was changed in the
settings, the bars are again what the screens ask for.

## iOS {#ios}

On iOS 27, in an app on React Native 0.81 built with Xcode 27, the system ignores the colour and
`hidden` that the app asks for, so also a `Container`'s `showStatusBar`. It picks black or white
icons itself, by what lies behind them, which can differ from your choice. iOS 26 and older follow
the app. `react-native-edge-to-edge` behaved the same way, so nothing changes with 0.20.0.

There is nothing to do in the app:

- On 0.81, do not set `UIViewControllerBasedStatusBarAppearance` to `true`.
- On iOS 27, do not lay a screen out so that it needs a certain colour or a hidden bar.

In a new app on React Native 0.89.1, whose template sets that key to `true`, the icons followed the
app on iOS 27.3. This was seen on simulators: an iPhone Duo (iOS 27.3), an iPhone 17 (26.0) and an
iPhone SE (18.6), and an ordinary iPhone with iOS 27 only in the 0.89.1 app.

## Your own `StatusBar` {#your-own-statusbar}

- Leave `translucent` and `backgroundColor` out. With older versions of
  `react-native-keyboard-controller` (1.18.5, for example), `<StatusBar translucent={false}>` brings
  an empty strip above the app, and `backgroundColor` paints the bar on Android 14 and below.
- Do not rely on the static `StatusBar.setBarStyle`. On Android it is overruled when a `SystemBars`
  mounts, changes or goes, or the system's theme changes, while none names a colour, because the
  icons then follow the theme. Render a `StatusBar` or a `SystemBars` instead.

## Coming from `react-native-edge-to-edge` {#from-react-native-edge-to-edge}

Change the import of `SystemBars` to `@tansuk/rott-ui`. The `style` and `hidden` props take the same
values, except that `'auto'`, `'inverted'`, hiding the navigation bar and the static methods are not
there. The other steps are in the [release notes](../release-notes.md#breaking-changes-0200).

In place of `'auto'`, leave `style` out: where nothing mounted before names a colour, the icons suit
the system's theme. A `Container` always names one. In an app without TypeScript, look for
`style='auto'` yourself: it is an invalid value now.
