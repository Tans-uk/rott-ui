---
sidebar_position: 2
title: Toggle
description: "Toggle, boolean değerler için animasyonlu bir React Native switch'idir; boyut, devre dışı state'i ve erişilebilirlik sunar."
---

# Toggle

Toggle, boolean değerler için animasyonlu bir switch component'i sunar.

## Özellikler {#features}

- 🎨 Akıcı animasyonlar
- 🎯 Theme renkleri: track açıkken `primary`, kapalıyken `grey-200` olur; renk prop'u yoktur
- 🔒 Devre dışı state'i
- ♿ Erişilebilirlik desteği

## Temel Kullanım {#basic-usage}

```tsx
import { Toggle } from '@tansuk/rott-ui';
import { useState } from 'react';

function Example() {
  const [isOn, setIsOn] = useState(false);

  return (
    <Toggle 
      isOn={isOn}
      onToggleChange={setIsOn}
    />
  );
}
```

## Devre Dışı State'i {#disabled-state}

```tsx
<Toggle 
  isOn={true}
  disabled
  onToggleChange={() => {}}
/>
```

:::note Devre dışı switch'ler soluklaşır
Devre dışı bir `Toggle` artık %40 opaklıkla çizilir. Daha önce etkin olanla aynı görünüyordu. Bu,
`ToggleInput` dahil `Toggle`'ın kullanıldığı her yerde geçerlidir.
:::

## Boyutlar {#sizes}

```tsx
<Toggle size='md' isOn={isOn} onToggleChange={setIsOn} /> // 64x32, default
<Toggle size='sm' isOn={isOn} onToggleChange={setIsOn} /> // 52x32
```

## Erişilebilirlik {#accessibility}

`Toggle`, `accessibilityRole="switch"` taşır ve accessibility state'inde `checked` ile `disabled` bildirir. Ekran
okuyucunun adlandırabilmesi için `accessibilityLabel` (ve isteğe bağlı `accessibilityHint`) verin. Switch bir ayar
satırındaysa, tüm satırı tek bir etiketli element yapan [ToggleRow](/docs/components/toggle-row) tercih edin.

## Davranış Değişikliği: Controlled Switch {#controlled-switch}

Controlled bir `Toggle` (`isOn` verilmiş) artık basıldığında, parent `isOn`'u güncelleyene kadar hareket etmez. Parent
`onToggleChange`'i yok sayarsa switch olduğu yerde kalır. Switch'i tepkili tutmak için `isOn`'u `onToggleChange`
içinden (optimistic olarak) güncelleyin ve değişiklik başarısız olursa geri alın.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `isOn` | `boolean` | - | Toggle state'i. Verilmezse uncontrolled çalışır: switch kapalı başlar, her press'te yön değiştirir ve `onToggleChange` yeni değerle çağrılır. Verilirse controlled olur ve parent'ın değeri güncellemesi gerekir |
| `onToggleChange` | `(value: boolean) => void` | - | Yeni değerle çağrılır |
| `disabled` | `boolean` | `false` | Devre dışı state'i; switch soluklaşır |
| `size` | `'sm' \| 'md'` | `'md'` | `md` 64x32, `sm` 52x32 |
| `accessibilityLabel` | `string` | - | Ekran okuyucuların okuduğu ad |
| `accessibilityHint` | `string` | - | Ekran okuyucuların okuduğu hint |
| `hitSlop` | `Insets \| number` | - | Basma hedefini genişletir |
| `testID` | `string` | - | Switch'in dış elementinin test ID'si. İç track ve container sabit testID'lerini korur: `toggle-test-id` ve `toggle-container-test-id` |

## Örnekler {#examples}

Başlık, açıklama ve kilitli state içeren bir satır için [ToggleRow](/docs/components/toggle-row) kullanın.

### Ayarlar Toggle'ı {#settings-toggle}

```tsx
import { Toggle, Item, Label } from '@tansuk/rott-ui';

function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <>
      <Item row justifyContentSpaceBetween paddingVertical={12}>
        <Label text="Enable Notifications" />
        <Toggle isOn={notifications} onToggleChange={setNotifications} />
      </Item>

      <Item row justifyContentSpaceBetween paddingVertical={12}>
        <Label text="Dark Mode" />
        <Toggle isOn={darkMode} onToggleChange={setDarkMode} />
      </Item>
    </>
  );
}
```

### Form Toggle'ı {#form-toggle}

```tsx
<Item row alignItemsCenter marginBottom={16}>
  <Toggle 
    isOn={agreedToTerms}
    onToggleChange={setAgreedToTerms}
  />
  <Label 
    text="I agree to the terms and conditions"
    marginLeft={12}
  />
</Item>
```
