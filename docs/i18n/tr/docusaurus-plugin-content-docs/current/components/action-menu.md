---
sidebar_position: 4
title: ActionMenu
description: "ActionMenu, aksiyonları başlık, alt başlık ve maksimum öğe sınırıyla listeleyen bir React Native bottom sheet'idir."
---

# ActionMenu

ActionMenu, kullanıcının aralarından seçim yapabileceği bir aksiyon listesini bottom sheet içinde gösterir.

## Özellikler {#features}

- 📱 Bottom sheet görünümü
- 📝 Başlık ve alt başlık
- 🎯 Aksiyon listesi
- 📏 Maksimum öğe sınırı
- 👆 Cancel butonuyla ya da dışarı dokunarak kapanır

## Temel Kullanım {#basic-usage}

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

Menü, aksiyon çalıştıktan sonra açık kalır. Kapatmak için aksiyonun içinde `ActionMenu.hideActionMenu()` çağırın.

## Alt Başlık ile {#with-subtitle}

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

## Maksimum Öğe {#max-items}

```tsx
ActionMenu.showActionMenu({
  title: 'Actions',
  maxItem: 5,
  data: longActionList,
});
```

## Erişilebilirlik {#accessibility}

Her öğe `title`'ıyla adlandırılmış bir buton olarak okunur. Bir öğeye dokunmak onun `action`'ını
çağırır ve menüyü açık bırakır; kapanmasını istiyorsanız action içinde `ActionMenu.hideActionMenu()`
çağırın.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `title` | `string \| null` | - | Menü başlığı |
| `subTitle` | `string \| null` | - | Menü alt başlığı |
| `data` | `ActionModel[]` | - | Aksiyon öğeleri |
| `maxItem` | `number` | `4` | Maksimum görünür öğe sayısı; daha fazlasında liste kaydırılır |
| `itemHeight` | `number` | `56` | Tek bir öğenin yüksekliği |

### ActionModel {#actionmodel}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `name` | `string` | **Zorunlu** - Öğeyi tanımlar; testID'si `action-menu-data-<name>-test-id` olur |
| `title` | `string` | **Zorunlu** - Menüde gösterilen metin |
| `action` | `() => void` | **Zorunlu** - Öğeye basıldığında çağrılır |

Öğeler yalnızca metin gösterir; ikonları ya da renk variant'ları yoktur.

## Örnekler {#examples}

### Dosya Aksiyonları {#file-actions}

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

### Profil Aksiyonları {#profile-actions}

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
