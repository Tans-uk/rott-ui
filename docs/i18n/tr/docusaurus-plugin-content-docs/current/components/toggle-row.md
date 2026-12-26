---
sidebar_position: 3
title: ToggleRow
description: "ToggleRow; başlık, açıklama, switch ve kilitli state içeren tam genişlikte bir React Native ayar satırıdır."
---

# ToggleRow

ToggleRow tam genişlikte bir ayar satırıdır: bir başlık, isteğe bağlı açıklama ve sağda bir
[Toggle](/docs/components/toggle). Varsayılan olarak satırın tamamı tek bir basma hedefidir.

## Özellikler {#features}

- 📝 Başlık ve açıklama (string, `LabelProps` veya element)
- 🔒 Kilit ikonu ve isteğe bağlı badge ile `locked` state'i
- 👆 Tüm satıra basma (`pressableRow`) veya yalnız switch'e basma
- ➖ Ayar listeleri için `bottomSeparator`
- ♿ Ekran okuyucular için tek bir `switch` elementi

## Temel Kullanım {#basic-usage}

```tsx
import {ToggleRow} from '@tansuk/rott-ui'
import {useState} from 'react'

function Example() {
  const [checked, setChecked] = useState(false)

  return (
    <ToggleRow
      title='Randevu hatırlatmaları'
      description='Bir gün önceden haber veririz'
      checked={checked}
      onToggle={setChecked}
    />
  )
}
```

`ToggleRow` controlled çalışır: kendi değerini tutmaz. `onToggle` yeni değeri alır.

## Ayar Listesi {#settings-list}

Satırları kendi container'ınıza koyun ve aralarındaki çizgi için `bottomSeparator` kullanın. Son satırda vermeyin.

```tsx
<Item>
  <ToggleRow title='E-posta' description='Randevu hatırlatmaları' checked={email} onToggle={setEmail} bottomSeparator />
  <ToggleRow title='Push' checked={push} onToggle={setPush} bottomSeparator />
  <ToggleRow title='SMS' checked={sms} onToggle={setSms} />
</Item>
```

## Kilitli {#locked}

Kilitli satır, `disabled` artı bir kilit ikonudur. Başlığın yanında badge göstermek için `lockedLabel` ekleyin.

```tsx
// Kilit ikonu ve "Zorunlu" badge'i
<ToggleRow title='Güvenlik uyarıları' checked locked lockedLabel='Zorunlu' />

// Yalnız kilit ikonu
<ToggleRow title='Fatura bildirimleri' checked locked />
```

Kilitli satıra basmak hiçbir şey yapmaz. `lockedLabel` yalnız `locked` verildiğinde gösterilir.

## Yalnız Switch'e Basma {#switch-only-press}

`pressableRow={false}` ile yalnız switch toggle olur; satırın kendisi düzdür. Switch en az 44pt'lik bir hedefe sahip
kalır ve açıklamayı accessibility hint'i olarak taşır.

```tsx
<ToggleRow title='Kullanım verisini paylaş' pressableRow={false} checked={shared} onToggle={setShared} />
```

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `title` | `string \| LabelProps \| ReactNode` | **Zorunlu** | Satırın adı |
| `description` | `string \| LabelProps \| ReactNode` | - | Başlığın altında gösterilir |
| `checked` | `boolean` | `false` | Controlled değer |
| `onToggle` | `(checked: boolean) => void` | - | Yeni değerle çağrılır |
| `disabled` | `boolean` | `false` | Switch'i soluklaştırır; basmalar bir şey yapmaz |
| `locked` | `boolean` | `false` | `disabled` artı kilit ikonu |
| `lockedLabel` | `string` | - | Başlığın yanındaki badge metni; yalnız `locked` iken gösterilir |
| `pressableRow` | `boolean` | `true` | Satırın tamamı toggle eder. `false`: yalnız switch eder |
| `toggleSize` | `'sm' \| 'md'` | `'sm'` | Switch boyutu, bkz. [Toggle](/docs/components/toggle) |
| `bottomSeparator` | `boolean` | `false` | Satırın altında ince çizgi |
| `leftIcon` / `rightIcon` | `InputIconProps` | - | [Input](/docs/components/input) ile aynı ikon slot'ları. Kendi `onPress`'i olan ikon satırı toggle etmez. `variant` veya `color` verilmeyen ikon `grey-800` olur (`Icon`'un varsayılanı beyazdır, satırda görünmez) |
| `size` | `Size` | - | İkon slot'larının boyutu |
| `paddingHorizontal` | `number` | `16` | Basılabilir satırın kendisine uygulanır |
| `paddingVertical` | `number` | `12` | Basılabilir satırın kendisine uygulanır |
| `accessibilityLabel` | `string` | başlık metni | `title` bir element ise gerekir |
| `testID` | `string` | `'toggle-row'` | Kök testID. `-toggle`, `-badge`, `-lock`, `-description` ve `-separator` bunu önek alır; ikon slot'ları sabit testID'lerini korur: `input-field-left-icon` ve `input-field-right-icon` |

`ToggleRow`, diğer component'ler gibi ortak layout prop'larını (margin vb.) da kabul eder.

## Erişilebilirlik {#accessibility}

- `pressableRow` ile satır, `accessibilityRole="switch"` ve `accessibilityState={{checked, disabled}}` taşıyan tek bir
  elementtir.
- Label, verilmişse `accessibilityLabel`, yoksa başlık metnidir; kilitliyse `lockedLabel` eklenir (örneğin
  "SMS, Zorunlu"). Hint, açıklama string veya `LabelProps` ise açıklama metnidir.
- React element olan bir `title`'ın okunacak metni yoktur, bu yüzden `accessibilityLabel` gerekir. Verilmezse
  development'ta bir kez uyarı loglanır.
- `pressableRow={false}` iken rol, state, label ve hint'i switch taşır.
- `pressableRow` iken `onPress`'i ve `accessibilityLabel`'ı olan bir `leftIcon`/`rightIcon`, o label ile adlandırılan bir
  accessibility action olarak satıra eklenir; böylece satır tek bir `switch` elementi kalırken VoiceOver ve TalkBack
  kullanıcıları ona ulaşabilir. Action'ı çalıştırmak ikonun `onPress`'ini çağırır ve toggle etmez. Aynı label'lı iki ikon
  bir kez sunulur, soldaki.
- `accessibilityLabel`'ı olmayan basılabilir bir ikonun adı yoktur ve sunulmaz; development'ta bir kez uyarı yazılır.
- `onPress`'i ve `accessibilityLabel`'ı olmayan bir ikon süslemedir; `accessibilityLabel`'ı varsa, ekran okuyucunun
  ulaşabildiği yerde o adla okunur.
- Bir ikon ekran okuyucu action'ı ile tetiklendiğinde `onPress` bir dokunma event'i değil, accessibility action
  event'ini alır; bu yüzden handler'lar dokunma konumuna güvenmemelidir.
- `title` veya `description` içine koyduğunuz basılabilir bir element dokunan kullanıcılar için kendi basmasını korur;
  satır o durumda toggle etmez. `pressableRow` iken satır tek element olduğundan VoiceOver ona **ulaşamaz**.
  `title` veya `description` basılabilir bir şey içeriyorsa `pressableRow={false}` kullanın.
- Satır en az 52pt yüksekliğindedir.

## İlgili Sayfalar {#related}

- **[Toggle](/docs/components/toggle)** - Tek başına switch
- **[Input](/docs/components/input)** - `type='toggle'`, ToggleRow üzerine kuruludur
