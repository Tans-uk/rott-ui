---
sidebar_position: 5
title: Notification
description: "Notification shows React Native toast messages at the top of the screen in success, warning, danger and info variants."
---

# Notification

Notification shows short toast messages at the top of the screen (on [iPhone Duo](/docs/guides/iphone-duo), at the top of one half of the open screen or beside the strip). `RottProvider` sets
it up; once it has rendered, call the static methods from anywhere in your app, including
a component's first-mount effect.

A toast starts 30 points from the top of the window, or lower where the status bar needs it: on iOS
at the top inset (62 points on a phone with a Dynamic Island), on Android 8 points below the status
bar when the app draws under it (edge to edge). On iPhone Duo the 30 points are counted from the top of the area toasts appear in: when the phone is open and upright, that is the lower half.

## Features

- 🎨 Four variants: success, warning, danger and info
- ⏱️ Auto-dismiss after three seconds
- 👆 Tap to act: pass an `onPress` callback
- 🧹 Swipe up, left or right to close
- 🖐️ Optional touch blocking while a toast is visible

## Basic Usage

```tsx
import { Notification } from '@tansuk/rott-ui';

Notification.success('Changes saved');
Notification.warning('Please verify your email');
Notification.danger('Something went wrong');
Notification.info('New update available');
```

:::note
A call made before `RottProvider` has rendered does nothing.
:::

Call these methods in event handlers and effects, not while a component renders: React warns then.

## With a Description and an Action

```tsx
Notification.info('New message', 'You have a new message from John', () =>
  navigation.navigate('Inbox')
);
```

The toast runs `onPress` when the user taps it, then closes.

## How a Toast Behaves {#how-a-toast-behaves}

- It closes after 3 seconds. The time stands still while a finger is on it, and goes on afterwards.
- A tap runs `onPress` and closes it; without `onPress` it only closes. Two quick taps run `onPress`
  once.
- A swipe up, to the left or to the right closes it without running `onPress`: over some distance,
  or as a short quick flick. One that ends too early, turns back or goes down brings it back.
- At most three are open, the newest on top. A fourth closes the oldest.
- With the system's reduced motion on, a toast fades in and out without sliding.

## Above Sheets and Modals {#above-sheets-and-modals}

A toast shown while a sheet, a dialog, an action menu, a select or a full-screen modal of Rott UI is
open appears above it. The one opened last draws the toasts, and only the toasts take touches: the
rest of the sheet stays usable. A toast that is up while one opens or closes keeps its time and
does not come in again; in a `pageSheet` or `formSheet` on iOS it moves to the top of the card.

A toast does not appear above a `Modal` that your app renders from React Native itself, nor above
Android's date and time dialog.

## Screen Readers {#screen-readers}

- Each toast is announced once, title and description.
- A toast with `onPress` is a button named by its text; one without is plain text.
- Every toast offers a "Close" action, in the language of your app ("Kapat" in Turkish).
- While a screen reader is on, a toast with `onPress` has no timer: it stays until it is pressed,
  closed, or pushed out by a fourth one. When the screen reader is turned off, its 3 seconds start.
- Other toasts close after 3 seconds. With
  [touch blocking](#blocking-touches-while-visible) on, no toast waits.

## Static Methods

| Method | Parameters | Description |
|--------|------------|-------------|
| `success` | `(title: string, description?: string, onPress?: () => void)` | Show a success toast |
| `warning` | `(title: string, description?: string, onPress?: () => void)` | Show a warning toast |
| `danger` | `(title: string, description?: string, onPress?: () => void)` | Show an error toast |
| `info` | `(title: string, description?: string, onPress?: () => void)` | Show an info toast |
| `show` | `({ title, description?, variant, onPress? })` | Show a toast; `variant` is `'success'`, `'warning'`, `'danger'`, `'info'` or another colour of your palette |
| `hide` | `(id: string)` | Hide one toast; the methods above return its id |
| `hideAll` | `()` | Hide every visible toast |

With another colour of your palette as `variant`, `show` gives the same card in that colour, with
the icon of `info`; `description` and `onPress` work as usual. A `variant` that is neither one of the
four kinds nor a colour of the palette looks like `info`.

## Blocking Touches While Visible

By default the app stays interactive while a toast is on screen. To make the whole app
ignore touches until the last toast closes — the behavior before 0.10.0 — opt in on the
provider:

```tsx
<RottProvider blockTouchesWhileNotificationVisible>
  <App />
</RottProvider>
```

Blocking covers your app's own window only. There a toast cannot be tapped or swiped either, and
`onPress` does not run; it closes on its timer, or through `Notification.hide` or
`Notification.hideAll`. An open sheet or modal and the toasts above it can still be used.

## In Your Jest Tests {#jest-tests}

- A toast with `onPress` waits until React Native says whether a screen reader is on. Let that answer
  come before you move fake timers on:

  ```tsx
  await act(async () => Notification.success('Saved', 'Tap to open', onPress));
  ```

- React Native's own Jest mock is enough. A mock of `AccessibilityInfo` of your own needs
  `announceForAccessibilityWithOptions`; `isScreenReaderEnabled` and `isReduceMotionEnabled` that
  return a promise; and `addEventListener` that returns an object with `remove`. After
  `jest.resetAllMocks()`, set the same ones again. `isReduceMotionEnabled` and `addEventListener`
  are needed as soon as `RottProvider` renders, even without a toast.

- On Node 20, a test that goes from fake timers back to real ones needs
  [a guard in your Jest setup](../guides/testing.md#fake-timers-on-node-20).

## Examples

### After Form Submit

```tsx
const handleSubmit = async (values) => {
  try {
    await submitForm(values);
    Notification.success('Form submitted successfully');
    navigation.goBack();
  } catch (error) {
    Notification.danger('Failed to submit form');
  }
};
```

### After Delete

```tsx
const handleDelete = async (id) => {
  try {
    await deleteItem(id);
    Notification.success('Item deleted');
  } catch (error) {
    Notification.danger('Failed to delete item');
  }
};
```

### Network Status

Rott UI does not need `@react-native-community/netinfo`. Install it in your app to use this sample.

```tsx
import NetInfo from '@react-native-community/netinfo';

NetInfo.addEventListener(state => {
  if (!state.isConnected) {
    Notification.warning('No internet connection');
  } else {
    Notification.success('Connected to internet');
  }
});
```
