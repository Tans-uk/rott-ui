---
sidebar_position: 4
title: ActionMenu
description: "ActionMenu is a React Native bottom sheet that lists actions to choose from, with a title, subtitle and item limit."
---

# ActionMenu

ActionMenu displays a bottom sheet with a list of actions for the user to choose from.

## Features

- 📱 Bottom sheet style
- 📝 Title and subtitle
- 🎯 Action list
- 📏 Max items limit
- 👆 Closes from its Cancel button or an outside tap

## Basic Usage

```tsx
import { ActionMenu } from '@tansuk/rott-ui';

ActionMenu.showActionMenu({
  title: 'Choose Action',
  data: [
    {
      name: 'edit',
      title: 'Edit',
      action: () => {
        ActionMenu.hideActionMenu();
        handleEdit();
      },
    },
    {
      name: 'delete',
      title: 'Delete',
      action: () => {
        ActionMenu.hideActionMenu();
        handleDelete();
      },
    },
  ],
});
```

The menu stays open after an action runs. Call `ActionMenu.hideActionMenu()` in the action to close it.

## With Subtitle

```tsx
ActionMenu.showActionMenu({
  title: 'Share Options',
  subTitle: 'Choose how to share this content',
  data: [
    { name: 'copy-link', title: 'Copy Link', action: copyLink },
    { name: 'share-email', title: 'Share via Email', action: shareEmail },
    { name: 'share-social', title: 'Share on Social', action: shareSocial },
  ],
});
```

## Max Items

```tsx
ActionMenu.showActionMenu({
  title: 'Actions',
  maxItem: 5,
  data: longActionList,
});
```

## Accessibility

Each item is announced as a button named by its `title`. Tapping an item calls its `action` and
leaves the menu open; close it in the action with `ActionMenu.hideActionMenu()` if you want it closed.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string \| null` | - | Menu title |
| `subTitle` | `string \| null` | - | Menu subtitle |
| `data` | `ActionModel[]` | - | Action items |
| `maxItem` | `number` | `4` | Max visible items; with more, the list scrolls |
| `itemHeight` | `number` | `56` | Height of one item |

### ActionModel

| Prop | Type | Description |
|------|------|-------------|
| `name` | `string` | **Required** - Identifies the item; its testID is `action-menu-data-<name>-test-id` |
| `title` | `string` | **Required** - Text shown in the menu |
| `action` | `() => void` | **Required** - Called when the item is pressed |

Items show text only; they have no icon or color variant.

## Examples

### File Actions

```tsx
ActionMenu.showActionMenu({
  title: 'File Options',
  data: [
    { name: 'download', title: 'Download', action: download },
    { name: 'share', title: 'Share', action: share },
    { name: 'delete', title: 'Delete', action: deleteFile },
  ],
});
```

### Profile Actions

```tsx
ActionMenu.showActionMenu({
  title: 'Profile',
  subTitle: 'Manage your account',
  data: [
    { name: 'edit-profile', title: 'Edit Profile', action: editProfile },
    { name: 'settings', title: 'Settings', action: openSettings },
    { name: 'logout', title: 'Logout', action: logout },
  ],
});
```
