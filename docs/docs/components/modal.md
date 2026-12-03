---
sidebar_position: 1
title: Modal
description: Full-screen and partial modals with gestures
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

// Show modal
Modal.showModal({
  id: 'my-modal',
  children: <MyModalContent />,
});

// Hide modal
Modal.hideModal('my-modal');
```

## Partial Modal

Bottom sheet style modal:

```tsx
Modal.showModal({
  id: 'settings',
  height: 70, // 70% of screen height
  slideToClose: true,
  children: <SettingsContent />,
});
```

## With Header

```tsx
Modal.showModal({
  id: 'profile',
  height: 80,
  header: {
    title: 'Edit Profile',
    rightIcon: {
      name: 'CLOSE',
      onPress: () => Modal.hideModal('profile'),
    },
  },
  children: <ProfileForm />,
});
```

## Full Screen Modal

```tsx
Modal.showModal({
  id: 'fullscreen',
  fullScreen: true,
  header: {
    title: 'Details',
    closeButton: true,
  },
  children: <DetailsContent />,
});
```

## Closing Modals

- `Modal.hideModal(id)` closes the modal with that `id`.
- `Modal.hideModal()` without an `id` closes the top modal of the stack at the moment the call is applied. A modal shown earlier in the same tick counts as the top modal.
- `Modal.hideAllModal(predicate)` keeps only the modals for which `predicate` returns `true` and closes the rest.
- Calls made in the same tick apply in order, each on top of the previous one. Two `Modal.hideModal()` calls close the top two modals, and `Modal.showModal(...)` followed by `Modal.hideModal()` closes the modal that was just shown.
- To close one modal and open another from the same handler, close it first and show the next one after it, or close it by `id`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `id` | `number \| string` | **Required** | Modal ID |
| `children` | `ReactNode` | **Required** | Modal content |
| `fullScreen` | `boolean` | `false` | Full screen |
| `height` | `number` | `100` | Height % (0-100) |
| `header` | `ReactNode \| HeaderProps` | - | Header |
| `slideToClose` | `boolean` | `false` | Slide gesture |
| `sheetRadius` | `number` | `modal.sheetRadius` from `rott.config`, else `24` | Top corner radius of a sheet. A `fullScreen` modal is square: its radius is `0` everywhere. On any other sheet the radius is now visible on the content container, including header-less sheets, which used to have square corners. |
| `showHandle` | `boolean` | `slideToClose` | Shows the handle, independent of `slideToClose`. |
| `handleVariant` | `'strip' \| 'pill'` | `modal.handleVariant` from `rott.config`, else `'strip'` | Look of the handle. |
| `sheetAnimation` | `'slide-fade'` | - | Opt-in sheet motion: the card slides up while the scrim fades in, and the reverse on close. Ignored when `fullScreen`. When set, `animationType` is ignored. See [Sheet animation](#sheet-animation). |
| `backgroundColor` | `string \| Variant` | `'white'` | Background |

## Sheet radius and handle

`sheetRadius`, `showHandle` and `handleVariant` shape a bottom sheet. `sheetRadius` and `handleVariant` resolve in this order: the prop on the modal, then the `modal` section of [`rott.config`](/docs/theming/rott-config#modal) or the `config.modal` of `RottProvider` (`rott.config` wins per field), then the library default (`24` and `'strip'`). A `rott.config` value equal to the built-in default is ignored, so a `RottProvider` `config.modal` value wins over it (same as tones). `showHandle` resolves as the prop, then `slideToClose`.

```tsx
Modal.showModal({
  id: 'sheet',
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
  id: 'filters',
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

## Examples

### Confirmation Modal

```tsx
Modal.showModal({
  id: 'confirm',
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
  id: 'filters',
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
