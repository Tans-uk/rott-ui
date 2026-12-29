---
sidebar_position: 1
title: Modal
description: "Modal gives React Native apps full-screen and partial modals with slide-to-close, keyboard handling and stacking."
---

# Modal

The Modal component provides a flexible modal system with support for full-screen and partial modals, slide-to-close gestures, and keyboard handling.

## Features

- 📱 Full-screen and partial modals
- 👆 Slide-to-close gesture
- ⌨️ Keyboard handling
- 🎨 Customizable backgrounds
- 📏 Adjustable height (0-100%)
- 🔒 Multiple modal stacking
- 🔘 Configurable sheet radius and handle (`strip` or `pill`)

## Basic Usage

```tsx
import { Modal } from '@tansuk/rott-ui';

const MY_MODAL_ID = 1;

// Show modal
Modal.showModal({
  id: MY_MODAL_ID,
  height: 50,
  children: <MyModalContent />,
});

// Hide modal
Modal.hideModal(MY_MODAL_ID);
```

Give a partial modal a `height`; without one it has no height.

:::note
Before 0.18.0 a modal was drawn only when you passed `visible: true`.
:::

### Modal ids {#modal-ids}

Ids are numbers. Leave `id` out to get the next free one, or set it to hide or update that modal later.

A modal opened on top of another one needs a larger id than the one below it. Date inputs open their picker with id `40` or `41` and select inputs with id `50`, so give a modal that contains them a smaller id, or pass `modalId` to the input.

## Partial Modal

Bottom sheet style modal:

```tsx
Modal.showModal({
  id: 2,
  height: 70, // 70% of screen height; see Auto height for iPhone Duo
  slideToClose: true,
  children: <SettingsContent />,
});
```

On an [iPhone Duo](/docs/guides/iphone-duo#sheet-heights) a sheet follows the keyboard unless you pass
`sticksToKeyboard: false`, because the keyboard takes the half of the screen the sheet is in.

## With Header

```tsx
const PROFILE_MODAL_ID = 3;

Modal.showModal({
  id: PROFILE_MODAL_ID,
  height: 80,
  header: {
    title: 'Edit Profile',
    rightIcon: {
      name: 'remove-big',
      onPress: () => Modal.hideModal(PROFILE_MODAL_ID),
    },
  },
  children: <ProfileForm />,
});
```

## Full Screen Modal

```tsx
Modal.showModal({
  id: 4,
  fullScreen: true,
  closeButton: true,
  header: { title: 'Details' },
  children: <DetailsContent />,
});
```

### On iPhone Duo {#full-screen-on-iphone-duo}

On an [iPhone Duo](/docs/guides/iphone-duo) a `fullScreen` modal fills the window with its background,
and pads its header and its content by the window's insets. The title, the close button and the
content keep clear of the status area and of the strip at the side, also when the phone is folded or
turned while the modal is open. That is meant for every posture; on the simulator it was seen closed,
open sideways and open upright. Other devices are unchanged.

- Inside it `useSafeArea()` returns 0 for the top and the sides, so a `Container` or your own padding
  does not add that space again. The bottom keeps its value.
- The space that is kept clear does not show the colour of a `Container` inside. Beside the content it
  shows the modal's `backgroundColor` (`grey-900` by default). With a `header`, the space above and
  beside the header shows `headerBackgroundColor` (`grey-800` by default); without one, the space at
  the top shows `backgroundColor` too. Give `backgroundColor` the colour of your content, and
  `headerBackgroundColor` that of your header.
- With `presentationStyle` `'pageSheet'` or `'formSheet'` the modal is a card. When the phone is closed,
  the card reaches the strip, and the library keeps the header and the content clear of it. Open and
  sideways, the card is centered, clear of the strip, and gets no space at the sides. The top inset is
  never added, because the card starts below the status area. Where the card lies was seen on the
  simulator, but not in Split View, which is treated like the closed phone.
- A full-screen modal cannot draw content under the status area on a Duo. For full-bleed media there,
  use React Native's own `Modal`. Inside a `Container`, give a `Header` or `BottomMenu` in that modal
  [`sideBar='off'`](./header.md#iphone-duo).

## Closing Modals

- `Modal.hideModal(id)` closes the modal with that `id`.
- `Modal.hideModal()` without an `id` closes the top modal of the stack at the moment the call is applied. A modal shown earlier in the same tick counts as the top modal.
- `Modal.hideAllModal(predicate)` keeps only the modals for which `predicate` returns `true` and closes the rest.
- Calls made in the same tick apply in order, each on top of the previous one. Two `Modal.hideModal()` calls close the top two modals, and `Modal.showModal(...)` followed by `Modal.hideModal()` closes the modal that was just shown.
- To close one modal and open another from the same handler, close it first and show the next one after it, or close it by `id`.

## Toasts {#toasts}

A [toast](./notification.md#above-sheets-and-modals) shown while a modal is open appears above it,
and the rest of the modal stays usable. That does not hold for a `Modal` your app renders from React
Native itself.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `id` | `number` | next free id | Modal ID. See [Modal ids](#modal-ids) |
| `visible` | `boolean` | `true` | `false` keeps the modal in the stack without drawing it |
| `children` | `ReactNode` | **Required** | Modal content |
| `fullScreen` | `boolean` | `false` | Full screen |
| `height` | `number \| 'auto'` | `0`; `100` with `fullScreen` | Height % (0-100), or `'auto'` to size the sheet to its content (at most 90% of the device height). On iPhone Duo the number and the 90% cap are percentages of the [sheet's area](/docs/guides/iphone-duo#sheet-heights). See [Auto height](#auto-height) |
| `header` | `ReactNode \| HeaderProps` | - | Header |
| `closeButton` | `boolean` | `false` | Shows a close icon on the right of a `HeaderProps` header |
| `slideToClose` | `boolean` | `false` | Slide gesture |
| `sheetRadius` | `number` | `modal.sheetRadius` from `rott.config`, else `24` | Top corner radius of a sheet. A `fullScreen` modal is square: its radius is `0` everywhere. On any other sheet the radius is now visible on the content container, including header-less sheets, which used to have square corners. |
| `showHandle` | `boolean` | `slideToClose` | Shows the handle, independent of `slideToClose`. |
| `handleVariant` | `'strip' \| 'pill'` | `modal.handleVariant` from `rott.config`, else `'strip'` | Look of the handle. |
| `sheetAnimation` | `'slide-fade'` | - | Opt-in sheet motion: the card slides up while the scrim fades in, and the reverse on close. Ignored when `fullScreen`. When set, `animationType` is ignored. See [Sheet animation](#sheet-animation). |
| `backgroundColor` | `string \| Variant` | `'neutral-alpha-100'`; `'grey-900'` with `fullScreen` | Background |
| `headerBackgroundColor` | `Variant` | `'grey-800'` | Background behind the `header`. No effect without a `header` |
| `onClose` | `() => void` | - | Called when the user closes the modal (outside tap, Android back, swipe). The modal is hidden afterwards, so `onClose` need not hide it. An outside tap closes the modal only when `onClose` is set. See [Updating an open modal](#update-modal) |
| `disableOutsideClick` | `boolean` | `false` | An outside tap does not close the modal |
| `sticksToKeyboard` | `boolean` | - | Keeps the sheet above the soft keyboard. Off unless you pass it, and ignored for a numeric `height` of 50 or more; always applies to `'auto'`. On iPhone Duo every sheet that is not `fullScreen` follows the keyboard, whatever its `height`, unless you pass `false` |
| `onDismissed` | `() => void` | - | Called once, after the modal has left the stack. See [onDismissed](#on-dismissed) |

## Sheet radius and handle

`sheetRadius`, `showHandle` and `handleVariant` shape a bottom sheet. `sheetRadius` and `handleVariant` resolve in this order: the prop on the modal, then the `modal` section of [`rott.config`](/docs/theming/rott-config#modal) or the `config.modal` of `RottProvider` (`rott.config` wins per field), then the library default (`24` and `'strip'`). A `rott.config` value equal to the built-in default is ignored, so a `RottProvider` `config.modal` value wins over it (same as tones). `showHandle` resolves as the prop, then `slideToClose`.

```tsx
Modal.showModal({
  id: 5,
  height: 50,
  sheetRadius: 16,
  handleVariant: 'pill',
  showHandle: true, // decorative handle, no drag
  children: <SheetContent />,
});
```

### Handle looks

- `'strip'` is the original look: a full-width dark strip (`panResponderBackgroundColor`, default `grey-800`) with a `line` icon. The `grey-800` default applies only when the handle sits inside a header; on a header-less sheet the strip band is transparent unless you pass `panResponderBackgroundColor`.
- `'pill'` is a thin 40×4 pill centred in a 24pt transparent band, so the sheet or header colour shows through. With `slideToClose` the band is the drag area and the band is 24pt tall and a `hitSlop` extends it where nothing overlaps.

Handles are decorative. The pill and the invisible band are hidden from screen readers; the strip is unchanged from before.

### When the handle shows

For a sheet with a `header`:

| `slideToClose` | `showHandle` | Result |
|---|---|---|
| off | unset or `false` | No handle. |
| off | `true` | Handle drawn, visual only: it does not respond to drag. |
| on | unset or `true` | Handle drawn and it is the drag area. |
| on | `false` | Nothing is drawn, but an invisible band of the variant's height keeps the drag area. |

- With a `header`, the handle sits inside the header and `showHandle` defaults to `slideToClose`.
- Without a `header`, the table above does not apply. The handle, and with `slideToClose` its drag area, exist only when `showHandle={true}` is passed explicitly. A header-less sheet with `slideToClose` and `showHandle` unset or `false` has no handle and no drag area.
- `fullScreen` modals never draw a handle and are square (radius `0` everywhere).

### App-wide defaults

Set the radius and handle look once in `rott.config`. `showHandle` is per modal and is not part of the config.

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  modal: {
    sheetRadius: 16,
    handleVariant: 'pill',
  },
});
```

## Sheet animation {#sheet-animation}

By default a sheet uses the native `animationType` of React Native's `Modal` (`'fade'`), which fades the scrim and the card together and does not slide the card on open. Set `sheetAnimation: 'slide-fade'` for platform-style sheet motion: the card slides up from the bottom edge while the scrim (the dimmed backdrop) fades in, over 250 ms, and the reverse on close.

```tsx
Modal.showModal({
  id: 6,
  height: 50,
  sheetAnimation: 'slide-fade',
  slideToClose: true,
  children: <FiltersContent />,
});
```

- **Every close animates.** Outside tap, Android back, the close icon, a `slideToClose` drag and `Modal.hideModal(id)` all play the exit. Without `sheetAnimation`, `Modal.hideModal(id)` removes the modal at once, as before.
- **The modal leaves the stack after the exit.** While it is closing, `Modal.hasModalById(id)` is already `false` and `Modal.hideModal(id)` on it does nothing, but `modals` still lists it for about 250 ms. `Modal.hideModal()` without an `id` skips a closing modal and closes the next one. An `AlertDialog` closed without a button press resolves its Promise once the exit has finished.
- **`onClose` runs when the close starts**, not after the slide. This applies to an outside tap, Android back and the close icon.
- **`slideToClose` fades the scrim with the drag.** The scrim gets lighter as the card is dragged down, and a release that closes the sheet needs no further exit.
- **Showing it again while it closes** (same `id`) replaces the closing sheet and animates it back in from where the exit had got to; the entrance does not restart from zero.
- **`Modal.hideAllModal` stays immediate**: it removes the modals without the exit.
- **Reduce motion:** when the device uses reduce motion, the card does not slide. Card and scrim only fade.
- **`animationType` is ignored** when `sheetAnimation` is set: the native `Modal` opens without animation and the motion above replaces it.
- **Ignored for `fullScreen`**: a full screen modal behaves as it does without the option.

## Updating an open modal {#update-modal}

`Modal.updateModal(modal, id?)` changes a modal that is already open. It applies every field that is present on the object you pass:

- `children`, `header` and `height` keep the old value when they are `undefined`.
- `slideToClose`, `disableOutsideClick`, `onClose`, `sheetAnimation` and `onDismissed` apply whenever the key is present, so `{ onClose: undefined }` clears the callback. Keys that are absent are left alone.
- The update no longer needs a new `children` reference: a `height` or `header` passed with the same children is applied.
- Pass the modal's `id` as the second argument when the object does not carry it.

A typical use is locking a sheet while a request runs:

```tsx
const setSubmitting = (submitting: boolean) =>
  Modal.updateModal(
    {
      slideToClose: !submitting,
      disableOutsideClick: submitting,
      onClose: submitting ? undefined : handleCancel,
    },
    FORM_MODAL_ID
  );
```

## `onDismissed` {#on-dismissed}

`onDismissed` is called once, after the modal has left the stack, whatever closed it: `hideModal`, an outside tap, Android back, a swipe or `hideAllModal`. With `sheetAnimation: 'slide-fade'` it runs when the exit animation has ended. A closing sheet that is replaced by a new `showModal` with the same `id` is not dismissed.

```tsx
Modal.showModal({
  id: 6,
  height: 50,
  onDismissed: () => refreshList(),
  children: <FiltersContent />,
});
```

:::note
Without `sheetAnimation` the default `animationType` is `'fade'`, so the native fade may still be running when `onDismissed` fires.
:::

`SHEET_ANIMATION_DURATION` (250, in milliseconds) is exported from the package root; use it to time work that should follow a `slide-fade` exit.

## Auto height {#auto-height}

`height: 'auto'` sizes the sheet to its content, up to 90% of the device height (plus the Android bottom inset, as for numbers; on iPhone Duo, 90% of the area the sheet is laid out in). The content scrolls once it reaches that cap. It does not apply to `fullScreen` modals.

```tsx
Modal.showModal({
  id: 7,
  height: 'auto',
  sticksToKeyboard: true,
  sheetAnimation: 'slide-fade',
  header: { title: 'Add a note' },
  children: <NoteForm />,
});
```

- `sticksToKeyboard` works with `'auto'`. While the keyboard is open, the sheet's maximum height is reduced so the lifted sheet stays below the top safe area. On Android it shrinks once the keyboard is fully up.
- The slide-fade travel and the slide-to-close distance use the measured height; until the sheet has been measured they use the cap.
- Numeric heights behave as before, except on iPhone Duo: there `height` is a percentage of the area the sheet is laid out in (one half of the open screen, or the window beside the strip), and so is the 90% cap of `'auto'`. A sheet that follows the keyboard (on a Duo every sheet without `sticksToKeyboard: false`) also gets lower when the keyboard leaves too little room. See the [iPhone Duo guide](/docs/guides/iphone-duo#sheet-heights).

## Closing behaviour notes {#closing-notes}

- A swipe (`slideToClose`) calls `onClose` and then hides the modal, like an outside tap. An `onClose` that already hides by `id` still works.
- A closing `slide-fade` sheet ignores touches, and further outside taps or back presses during the exit do not call `onClose` again.
- When the last `slide-fade` modal leaves the stack, the native modal closes without its own fade. Check this on a device.

## Accessibility

Each title, field and button in a sheet or a dialog is an element of its own for screen readers.

- The scrim is a button named "Close" / "Kapat" when a tap on it closes the sheet (there is an
  `onClose` and `disableOutsideClick` is not set). Otherwise it is hidden from screen readers.
- The `closeButton` is named "Close" / "Kapat".

## Examples

### Confirmation Modal

```tsx
Modal.showModal({
  id: 8,
  height: 40,
  header: { title: 'Confirm Action' },
  children: (
    <Content paddingHorizontal={24}>
      <Label text="Are you sure?" marginBottom={24} />
      <Button variant="primary" size="full" onPress={handleConfirm}>
        Confirm
      </Button>
      <Button variant="secondary-outline" size="full" marginTop={12}>
        Cancel
      </Button>
    </Content>
  ),
});
```

### Filter Modal

```tsx
Modal.showModal({
  id: 6,
  height: 80,
  slideToClose: true,
  header: { title: 'Filters' },
  children: (
    <Content paddingHorizontal={24}>
      <Input name="minPrice" type="numeric" label="Min Price" />
      <Input name="maxPrice" type="numeric" label="Max Price" />
      <Button variant="primary" size="full" marginTop={24}>
        Apply Filters
      </Button>
    </Content>
  ),
});
```
