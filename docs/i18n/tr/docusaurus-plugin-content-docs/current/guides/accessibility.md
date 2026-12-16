---
sidebar_position: 6
title: Erişilebilirlik
description: Rott UI ile erişilebilir uygulamalar geliştirme
---

# Erişilebilirlik

Rott UI component'leri, WCAG 2.1 yönergelerine uygun olarak erişilebilirlik gözetilerek geliştirilmiştir.

## Erişilebilirlik Özellikleri {#accessibility-features}

Tüm Rott UI component'lerinde şunlar bulunur:

- ✅ Doğru erişilebilirlik rolleri
- ✅ Erişilebilirlik etiketleri ve ipuçları
- ✅ Klavye navigation desteği
- ✅ Ekran okuyucu uyumluluğu
- ✅ Minimum dokunma alanları (44x44)

## Button Erişilebilirliği {#button-accessibility}

```tsx
<Button
  variant='primary'
  accessibilityLabel='Submit form'
  accessibilityHint='Submits the registration form'
  accessibilityRole='button'
  onPress={handleSubmit}>
  Submit
</Button>
```

### Yalnızca Icon İçeren Button'lar {#icon-only-buttons}

Yalnızca ikon içeren butonlara her zaman etiket ekleyin:

```tsx
<Button
  circle
  leftIcon={{name: 'remove-big', width: 24, height: 24}}
  accessibilityLabel='Close modal'
  accessibilityRole='button'
  onPress={handleClose}
/>
```

## Input Erişilebilirliği {#input-accessibility}

```tsx
<Input
  name='email'
  type='email'
  label='Email Address'
  placeholder='Enter your email'
  accessibilityLabel='Email address input field'
  accessibilityHint='Enter your email address to sign in'
/>
```

## Label Erişilebilirliği {#label-accessibility}

```tsx
<Label
  text='Important Message'
  accessibilityRole='header'
  accessibilityLabel='Important notification message'
/>
```

## Etkileşimli Öğeler {#interactive-elements}

### Pressable {#pressable}

```tsx
<Pressable
  accessibilityLabel='View details'
  accessibilityRole='button'
  accessibilityHint='Opens detailed information'
  onPress={openDetails}>
  <Label text='View Details' />
</Pressable>
```

### Toggle {#toggle}

```tsx
<Item row alignItemsCenter>
  <Toggle
    isOn={enabled}
    onToggleChange={setEnabled}
    accessibilityLabel='Enable notifications'
  />
  <Label text='Notifications' marginLeft={12} />
</Item>
```

`Toggle`, `switch` role'ünü ve checked state'ini kendisi ayarlar.

## Renk Kontrastı {#color-contrast}

WCAG AA, normal metin için 4.5:1, büyük metin için 3:1 ister. Her default renk beyaz üzerinde bunu karşılamaz:

| Beyaz üzerinde renk | Kontrast | Metin için |
|------|------|------|
| `grey-900` | 11.25:1 | Her boyut |
| `danger-700` | 6.47:1 | Her boyut |
| `success-700` | 5.48:1 | Her boyut |
| `primary-700` | 5.41:1 | Her boyut |
| `danger` | 3.34:1 | Yalnızca büyük metin |
| `primary` | 2.78:1 | Hayır |
| `success` | 2.65:1 | Hayır |

Açık arka plan üzerindeki renkli metin için `-700` ya da `-800` renklerini kullanın.

### Kontrastı Test Etme {#testing-contrast}

Özel renklerinizi test edin:

```tsx
// İyi kontrast
<Label text="Readable" variant="grey-900" />

// Zayıf kontrast (kaçının)
<Label text="Hard to read" variant="grey-200" />
```

## Dokunma Alanları {#touch-targets}

Dokunma alanlarının en az 44x44 olmasını sağlayın:

```tsx
// İyi
<Button
  circle
  size={{width: 44, height: 44}}
  leftIcon={{name: 'star', width: 24, height: 24}}
  accessibilityLabel="Add to favorites"
/>

// Çok küçük (kaçının)
<Pressable width={20} height={20}>
  <Icon name="star" />
</Pressable>
```

## Ekran Okuyucu Desteği {#screen-reader-support}

### İçeriği Gruplama {#grouping-content}

`accessible`, grubu ekran okuyucu için tek bir element yapar:

```tsx
<Item accessible accessibilityLabel='User profile, John Doe, john@example.com'>
  <Label text='User Profile' />
  <Label text='John Doe' />
  <Label text='john@example.com' />
</Item>
```

### Live Region'lar {#live-regions}

Dinamik içeriği duyurun:

```tsx
<Label text={statusMessage} accessibilityLiveRegion='polite' accessibilityRole='alert' />
```

## Erişilebilirliği Test Etme {#testing-accessibility}

```tsx
import {render} from '@testing-library/react-native'

it('has proper accessibility labels', () => {
  const {getByLabelText} = render(<Button accessibilityLabel='Submit form'>Submit</Button>)

  expect(getByLabelText('Submit form')).toBeTruthy()
})

it('has proper accessibility role', () => {
  const {getByRole} = render(<Button accessibilityRole='button'>Submit</Button>)

  expect(getByRole('button')).toBeTruthy()
})
```

## En İyi Uygulamalar {#best-practices}

### Yapılması Gerekenler ✅ {#dos-}

- Anlamlı erişilebilirlik etiketleri verin
- Anlamsal roller kullanın (button, header, link)
- Yeterli renk kontrastı sağlayın
- Dokunma alanlarını en az 44x44 yapın
- Ekran okuyucularla test edin (VoiceOver/TalkBack)
- Karmaşık etkileşimler için ipuçları verin

### Yapılmaması Gerekenler ❌ {#donts-}

- Bilgi aktarmak için yalnızca renge güvenmeyin
- Yalnızca ikon içeren butonlarda etiketleri unutmayın
- Dokunma alanlarını çok küçük yapmayın
- "Buraya tıklayın" gibi belirsiz etiketler kullanmayın
- Yardımcı teknolojilerle test etmeyi unutmayın

## Test Araçları {#testing-tools}

### iOS VoiceOver {#ios-voiceover}

iOS'ta VoiceOver'ı açın:
Ayarlar → Erişilebilirlik → VoiceOver

### Android TalkBack {#android-talkback}

Android'de TalkBack'i açın:
Ayarlar → Erişilebilirlik → TalkBack

## WCAG Uyumluluğu {#wcag-compliance}

Rott UI, WCAG 2.1 AA seviyesini karşılamanıza yardımcı olur:

- ✅ Algılanabilir: Metin alternatifleri; [renk kontrastını](#color-contrast) kendiniz kontrol edin
- ✅ Kullanılabilir: Klavyeyle erişilebilir, yeterli süre
- ✅ Anlaşılabilir: Okunabilir, öngörülebilir
- ✅ Sağlam: Yardımcı teknolojilerle uyumlu

## İlgili Sayfalar {#related}

- [Test Rehberi](/docs/guides/testing)
- [Button component'i](/docs/components/button)
- [Input component'i](/docs/components/input)
