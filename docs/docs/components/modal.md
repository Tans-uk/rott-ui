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
| `backgroundColor` | `string \| Variant` | `'white'` | Background |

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
