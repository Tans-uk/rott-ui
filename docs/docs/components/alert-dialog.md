---
sidebar_position: 3
title: AlertDialog
description: "AlertDialog shows React Native confirmation dialogs with custom buttons and content, a sheet style and a Promise result."
---

# AlertDialog

AlertDialog provides simple confirmation dialogs with customizable buttons and content.

## Features

- ✅ Simple API
- 🎨 Customizable buttons
- 📝 Title and text support
- 🖼️ Icon support
- 🎯 Empty state integration

## Basic Usage

```tsx
import { AlertDialog } from '@tansuk/rott-ui';

AlertDialog.show({
  title: 'Confirm Action',
  text: 'Are you sure you want to continue?',
  buttons: [
    {
      text: 'Cancel',
      variant: 'secondary',
      onPress: () => AlertDialog.hide(),
    },
    {
      text: 'Confirm',
      variant: 'primary',
      onPress: () => {
        handleConfirm();
        AlertDialog.hide();
      },
    },
  ],
});
```

## With Icon

```tsx
AlertDialog.show({
  title: 'Success',
  text: 'Your changes have been saved',
  icon: {
    name: 'check-circle',
    variant: 'success',
    width: 48,
    height: 48,
  },
  buttons: [
    {
      text: 'OK',
      variant: 'primary',
      onPress: () => AlertDialog.hide(),
    },
  ],
});
```

## Destructive Action

```tsx
AlertDialog.show({
  title: 'Delete Account',
  text: 'This action cannot be undone. Are you sure?',
  icon: {
    name: 'warning-circle',
    variant: 'danger',
    width: 48,
    height: 48,
  },
  buttons: [
    {
      text: 'Cancel',
      variant: 'secondary-outline',
      onPress: () => AlertDialog.hide(),
    },
    {
      text: 'Delete',
      variant: 'danger',
      onPress: handleDelete,
    },
  ],
});
```

## Waiting for the result {#waiting-for-the-result}

`AlertDialog.show()` returns a Promise that resolves once: when a button is pressed or, failing that, when the dialog closes. In the object form the confirm press resolves `true` even if the dialog stays open.

```tsx
const ok = await AlertDialog.show({
  title: 'Delete item',
  text: 'This cannot be undone.',
  buttons: {
    cancelButton: { text: 'COMMON.CANCEL', variant: 'secondary-outline' },
    confirmButton: { text: 'COMMON.OK', variant: 'danger', closeOnPress: true },
  },
});

if (ok) {
  await deleteItem();
}
```

**Object form** (`buttons` omitted, or `{ cancelButton, confirmButton }`) resolves with a boolean:

- `true` when the confirm button is pressed.
- `false` on any other close: cancel button, Android back, outside tap, swipe down, `AlertDialog.hide()`, `autoClose`, or replacement by another dialog with the same `id`.

**Array form** (`buttons` is an array) resolves with the index of the pressed button in the array exactly as you passed it (`null` entries are counted), or `undefined` on any other close.

```tsx
const index = await AlertDialog.show({
  title: 'Save changes?',
  buttons: [
    { text: 'COMMON.CANCEL', variant: 'secondary-outline' },
    null,
    { text: 'COMMON.CONTINUE', variant: 'primary' },
  ],
});
// index is 0 for cancel, 2 for continue, undefined if the dialog was closed otherwise
```

Array buttons render as full-width rows separated by dividers. A button without a `variant` uses `danger`, in every form and layout.

The confirm button of the object form leaves the dialog open unless it has `closeOnPress: true`, so you can keep it open while work is in progress and call `AlertDialog.hide()` yourself. The cancel button and array buttons always close the dialog.

If no AlertDialog provider is mounted, `show()` resolves immediately with the closed value (`false`, or `undefined` for the array form).

## Dismissible {#dismissible}

By default a dialog closes only through its buttons, `autoClose` or `AlertDialog.hide()`. Set `dismissible: true` to also close it with a tap outside the card or the Android back button. This applies to both presentations, and a sheet can also be swiped down by its handle. The Promise then resolves with the closed value.

```tsx
const ok = await AlertDialog.show({
  title: 'Heads up',
  text: 'You can tap outside to dismiss this.',
  dismissible: true,
  buttons: { confirmButton: { text: 'COMMON.OK', closeOnPress: true } },
});
```

## Button layout {#button-layout}

`buttonLayout` controls the object form. `'horizontal'` (default) places the buttons side by side. `'vertical'` stacks them full width, confirm on top and cancel below. It is ignored for array buttons.

```tsx
AlertDialog.show({
  title: 'Sign out',
  text: 'Do you want to sign out of this device?',
  buttonLayout: 'vertical',
  buttons: {
    cancelButton: { text: 'COMMON.CANCEL', variant: 'secondary-outline' },
    confirmButton: { text: 'COMMON.OK', variant: 'primary', closeOnPress: true },
  },
});
```

## Content {#content}

`content` renders any React node between the text and the buttons. It stays interactive, and the card moves above the soft keyboard, so an input is a good fit.

```tsx
// Reads the ref when it renders, so a remount shows the text typed so far.
const ReasonInput = ({ textRef }: { textRef: MutableRefObject<string> }) => (
  <Input
    name='reason'
    type='default'
    placeholder='Reason'
    defaultValue={textRef.current}
    onChangeText={(text) => {
      textRef.current = text;
    }}
  />
);

const reasonRef = useRef('');

reasonRef.current = '';

const ok = await AlertDialog.show({
  title: 'Cancel order',
  content: <ReasonInput textRef={reasonRef} />,
  buttons: {
    cancelButton: { text: 'COMMON.BACK' },
    confirmButton: { text: 'COMMON.OK', variant: 'danger', closeOnPress: true },
  },
});

if (ok) {
  await cancelOrder(reasonRef.current);
}
```

:::note
`content` is captured when `show()` is called: it is not re-rendered when your component's state changes later. A controlled input (`value={state}`) would stay frozen and the state you read after `await` would not be what the user sees, so leave the input uncontrolled and write its text to a ref, as above. The dialog can also remount `content` while it stays open (for example when a modal below it closes), which resets its component state: render the input from a component that reads the ref, with `defaultValue`, as above, so the text survives. Pass an element: a bare string or number is not rendered (wrap text in a `Label`).
:::

## Sheet {#sheet}

`presentation: 'sheet'` anchors the card to the bottom edge: full width, rounded top corners, height from its content, and it slides up (no slide when the device uses reduce motion). Like `content`, a sheet moves above the keyboard. On [iPhone Duo](/docs/guides/iphone-duo) the full width is that of the area dialogs are laid out in, one half of the open screen for example.

```tsx
const ok = await AlertDialog.show({
  title: 'Share report',
  text: 'Send the report to your team?',
  presentation: 'sheet',
  dismissible: true,
  buttonLayout: 'vertical',
  buttons: {
    cancelButton: { text: 'COMMON.CANCEL' },
    confirmButton: { text: 'COMMON.CONTINUE', variant: 'primary', closeOnPress: true },
  },
});
```

The drag handle and the swipe-down gesture appear only when `dismissible` is `true`. Without it the sheet closes through its buttons only.

### Sheet animation {#sheet-animation}

By default the sheet card slides up but the scrim (the dimmed backdrop) is at full strength from the first frame, and on close everything disappears at once. Set `sheetAnimation: 'slide-fade'` for platform-style motion: the card slides up while the scrim fades in, over 250 ms, and the reverse on close.

```tsx
const ok = await AlertDialog.show({
  title: 'Share report',
  text: 'Send the report to your team?',
  presentation: 'sheet',
  sheetAnimation: 'slide-fade',
  dismissible: true,
  buttons: {
    cancelButton: { text: 'COMMON.CANCEL' },
    confirmButton: { text: 'COMMON.CONTINUE', variant: 'primary', closeOnPress: true },
  },
});
```

- **Every close animates.** Buttons, `closeOnPress`, `autoClose`, an outside tap, Android back, `AlertDialog.hide(id)` and `Modal.hideModal(id)` all play the exit.
- **When the Promise resolves.** A button press resolves at the press, as without the option; the sheet then animates out. Every other close (`AlertDialog.hide`, `autoClose`, backdrop tap, back, swipe, escape) resolves the closed value once the exit has finished and the dialog has left the modal stack, about 250 ms after the close started. While it is closing, `Modal.hasModalById(id)` is already `false`, but `modals` still lists it.
- **Swipe-to-close differs from a `Modal` with `slideToClose`.** A `dismissible` sheet swiped down slides the card out first, then the scrim fades over 250 ms. In a `Modal` with `slideToClose` the scrim fades with the drag.
- **Reduce motion:** the card does not slide; card and scrim only fade.
- **Ignored for `presentation: 'dialog'`.** A centred dialog keeps its current behaviour.
- **Changing it on a replacement:** calling `show()` with an open dialog's `id` and a different `sheetAnimation` hides and re-adds the dialog, like a change of `dismissible`. A sheet that is still on screen does not slide in again when the option is removed, but adding the option plays the slide-fade entrance from the start.

## Untranslated button labels {#translate}

Button `text` is a translation key by default. Set `translate: false` to show the texts exactly as given, with no translation lookup. This applies to every button form (object and array), and `text` then accepts any string.

```tsx
const ok = await AlertDialog.show({
  title: 'Delete item',
  text: 'This cannot be undone.',
  translate: false,
  buttons: {
    cancelButton: { text: 'Keep it' },
    confirmButton: { text: 'Delete', variant: 'danger', closeOnPress: true },
  },
});
```

## No buttons {#no-buttons}

`buttons: null` renders a dialog without buttons. Close it with `dismissible`, `autoClose` or `AlertDialog.hide()`; the Promise resolves with a boolean (`false`).

```tsx
AlertDialog.show({
  title: 'Saved',
  buttons: null,
  autoClose: 1500,
});
```

## `onDismiss` {#on-dismiss}

`onDismiss` is called once when the dialog starts closing without a button press: an outside tap, Android back, a swipe, the screen-reader escape gesture, `autoClose`, `AlertDialog.hide(id)` and `AlertDialog.hide()` (without an `id` it applies to the topmost pending dialog). It is not called after a button press, when a show with the same `id` replaces the dialog, or when the provider unmounts. The Promise contract does not change.

```tsx
await AlertDialog.show({
  title: 'Heads up',
  dismissible: true,
  onDismiss: () => track('alert_dismissed'),
  buttons: { confirmButton: { text: 'COMMON.OK', closeOnPress: true } },
});
```

## Limitations {#limitations}

- Dialogs opened at the same time stack on top of each other; there is no queue.
- A dialog hidden in the same tick it is shown (by `AlertDialog.hide()`, `Modal.hideModal()` or any other modal removal) never appears, and its Promise resolves with the closed value. `AlertDialog.hide()` without an `id` closes the top modal at the time it runs, so two calls in one tick close two modals.
- Calling `show()` with the same `id` as an open dialog replaces it and resolves the first Promise with its closed value. The new call's `presentation` and `dismissible` apply when the dialog is the top modal; when another modal is open above it, the dialog keeps its place and the options of the first call.

## Props

| Prop | Type | Description |
|------|------|-------------|
| `title` | `string` | Dialog title |
| `text` | `string` | Dialog message |
| `icon` | `IconProps` | Icon to display |
| `buttons` | `AlertDialogButtonProps[]` \| `{ cancelButton?, confirmButton? }` \| `null` | Action buttons: an array (result is the pressed index) or the object form (result is a boolean). `null` renders no buttons (result is a boolean). See [No buttons](#no-buttons) |
| `emptyState` | `EmptyStateProps` | Empty state drawn above the text. Without a `name` or `icon` it shows the bundled `rott-curious` image. Its size is `width` and `height` (default 152; `height` falls back to `width`) |
| `id` | `number` | Identifies the dialog for `hide(id)` and replacement |
| `closeOnPress` | `boolean` | Confirm button of the object form only: closes the dialog after it is pressed (default `false`) |
| `dismissible` | `boolean` | Outside tap and Android back close the dialog (default `false`) |
| `buttonLayout` | `'horizontal' \| 'vertical'` | Object-form button layout (default `'horizontal'`) |
| `presentation` | `'dialog' \| 'sheet'` | Centered card or bottom sheet (default `'dialog'`) |
| `sheetAnimation` | `'slide-fade'` | Only with `presentation: 'sheet'`: the card slides up while the scrim fades in, and the reverse on close. Ignored for `'dialog'`. See [Sheet animation](#sheet-animation) |
| `translate` | `boolean` | `false` shows button texts as given instead of looking them up as translation keys (default `true`). See [Untranslated button labels](#translate) |
| `onDismiss` | `() => void` | Called once when the dialog starts closing without a button press. See [onDismiss](#on-dismiss) |
| `content` | `ReactNode` | Custom content between the text and the buttons |
| `autoClose` | `number` | Closes the dialog after this many milliseconds |

## Examples

### Confirmation

```tsx
const confirmDelete = () => {
  AlertDialog.show({
    title: 'Confirm Delete',
    text: 'Delete this item?',
    buttons: [
      { text: 'Cancel', variant: 'secondary' },
      { text: 'Delete', variant: 'danger', onPress: handleDelete },
    ],
  });
};
```

### Success Message

```tsx
AlertDialog.show({
  title: 'Success',
  text: 'Your payment was processed successfully',
  icon: { name: 'check-circle', variant: 'success' },
  buttons: [{ text: 'OK', variant: 'primary' }],
});
```

### Error Message

```tsx
AlertDialog.show({
  title: 'Error',
  text: 'Something went wrong. Please try again.',
  icon: { name: 'warning-circle', variant: 'danger' },
  buttons: [{ text: 'Retry', variant: 'primary', onPress: retry }],
});
```
