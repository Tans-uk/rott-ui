---
sidebar_position: 6
title: Erişilebilirlik
description: "Rott UI ile erişilebilir React Native uygulamaları geliştirin: rol ve etiketler, renk kontrastı, dokunma alanları."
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

## Ekran Okuyucular İçin Adlar {#names-for-screen-readers}

Rott UI, çizdiği kontrolleri adlandırır ve VoiceOver ile TalkBack'e açar. Bir kontrolün ne yaptığını
yalnız uygulamanız biliyorsa adını siz verirsiniz.

### Sheet'ler ve dialog'lar {#sheets-and-dialogs}

Bir sheet ya da dialog içindeki her başlık, alan ve buton kendi başına bir elementtir.

- Sheet'in arkasındaki scrim, ona dokunmak sheet'i kapatıyorsa (`onClose` var ve
  `disableOutsideClick` verilmemiş) "Close" / "Kapat" adlı bir butondur. Dokunmak bir şey yapmıyorsa
  scrim ekran okuyuculardan gizlenir.
- Modal header'ının `closeButton`'ı ve `closeOnClick` verilmiş bir `Container`'ın scrim'i "Close" /
  "Kapat" adını taşır.
- Select sheet'inin ve tarih sheet'inin geri butonu "Back" / "Geri", select aramasının temizleme
  butonu "Clear" / "Temizle" adını taşır.

### Toast'lar {#toasts}

Ekran okuyucu her toast'u okur ve her birinin bir "Close" action'ı vardır. `onPress`'li toast bir
butondur ve ekran okuyucu açıkken bekler. Bkz. [Notification](../components/notification.md#screen-readers).

### Metin alanları {#text-fields}

Bir metin alanı (`default`, `numeric`, `statement`, `email`, `password`, `pinPassword`, `cvc`,
`creditCard`, `iban`, `phone`, `plateNumber` ve `expireDate`) görünen `label`'ı ile adlandırılır;
ekrandaki büyük harfli biçimiyle değil, sizin yazdığınız gibi. Kendi `accessibilityLabel`'ınız her
zaman kazanır, boş string de olsa.

`amount` tipinin iki alanı vardır: "&lt;label>, tam kısım" ve "&lt;label>, ondalık kısım"
(İngilizcede "&lt;label>, whole part" ve "&lt;label>, decimal part"). `accessibilityLabel`'ınız
ikisinde de label'ın yerini alır.

Tarih ve select alanları kendi metnini okuyan butonlardır; `label` ile adlandırılmazlar.

### Kütüphanenin çizdiği ikonlar {#library-icons}

| Kontrol | İngilizce / Türkçe |
|------|------|
| Şifre göster ve gizle | Show password / Şifreyi göster, Hide password / Şifreyi gizle |
| Tarih alanının takvim ikonu | Select Date / Tarih Seç |
| Telefon alanının rehber butonu | Choose from contacts / Rehberden seç |
| IBAN temizle | Clear / Temizle |
| IBAN QR, `rightIcon.onPress` ile | Scan QR code / QR kodu tara |

Bir adı, o ikona `accessibilityLabel` vererek değiştirirsiniz:

```tsx
<Input name='password' type='password' label='Password' rightIcon={{accessibilityLabel: 'Reveal password'}} />
```

Bu adların translation key'leri
[Internationalization](/docs/guides/internationalization#screen-reader-keys) sayfasında listelenir.

### Süsleme {#decoration}

Basılamayan ve adı olmayan bir ikon ekran okuyucu için bir durak değildir: `onPress`'i ve
`accessibilityLabel`'ı olmayan bir `Input` ikonu, label ikonu, `Header` ikonu ya da `ToggleRow`
ikonu. Şunlar her zaman gizlidir: devre dışı bir alanın kilidi, bir `rightElement` yanındaki
`Header`'ın boş sağ slot'u ve satırın kendisi kontrol olduğu için seçilebilir bir `CommonItem`'ın
check box'ı. Bunlarda `accessibilityElementsHidden` ve
`importantForAccessibility='no-hide-descendants'` vardır.

Basılamayan ama `accessibilityLabel`'ı olan bir ikon bir şey söyler, örneğin "Güvenli bağlantı"
adlı bir kilit: o adla okunur ve buton değildir.

### Satır içindeki ikonlar {#icons-inside-a-row}

`CommonItem`, select alanı, checkbox alanı ve `ToggleRow` ekran okuyucu için tek bir elementtir.
Satırdaki `onPress`'i ve `accessibilityLabel`'ı olan bir ikon, o label ile adlandırılan bir
accessibility action olarak satıra eklenir: VoiceOver'ın Actions rotor'unda ve TalkBack'in actions
menüsünde. Action ikonun `onPress`'ini çağırır; satırın kendi basması default action olarak kalır.
Devre dışı bir `CommonItem`, select ya da checkbox satırı hiçbirini sunmaz; `disabled` verilen bir
ikon da sunulmaz. Aynı label'lı iki ikon bir kez sunulur, soldaki.

### Sizin adlandırmanız gerekenler {#what-you-must-name}

| Kütüphanenin adlandırdığı | Sizin adlandırdığınız |
|------|------|
| Metin alanları, `label` ile | `label`'ı olmayan metin alanı (`accessibilityLabel` ya da `placeholder`) |
| `Header` geri kontrolü, modal'ın kapatma butonu ve scrim'i | `onPress` verilmiş `Header` `leftIcon` ve `rightIcon` |
| Yukarıdaki tablodaki ikonlar | `onPress` verilmiş `Input` `leftIcon`, `rightIcon` ve `label.icon` |
| Metni olan `Button` | Yalnız ikonlu `Button` |
| `title`'ı olan `BottomMenu` öğesi | `title`'ı olmayan `BottomMenu` öğesi |
| | `onPress` verilmiş `CommonItem` ve `ToggleRow` ikonları |
| | `description`'ı olmayan checkbox alanı, `inputLabel`'sız toggle'ın input'u |

Development'ta Rott UI, yalnız uygulamanızın adlandırabileceği bir kontrol için `console.warn` ile
uyarı yazar. Metin `[rott-ui] <Component>:` ile başlar, her metin bir kez yazılır ve release build'de
hiçbir şey yazılmaz. Uyarı şu durumlarda çıkar:

- `Header`: `onPress`'i olup `accessibilityLabel`'ı olmayan `leftIcon` ya da `rightIcon`.
- `Button`: `text`, children ve `accessibilityLabel` yok. Element children'ı olan buton uyarmaz:
  ekran okuyucu child metnini okur.
- `CommonItem`: `onPress`'i olup `accessibilityLabel`'ı olmayan `leftIcon` ya da `rightIcon`.
- `BottomMenu`, menüde ve side bar'da: ne `title`'ı ne `accessibilityLabel`'ı olan öğe.
- `Input`: `onPress`'i olup `accessibilityLabel`'ı olmayan `leftIcon`, `rightIcon` ya da
  `label.icon`; ne `description`'ı ne `accessibilityLabel`'ı olan `checkbox`; input'unu `inputLabel`
  olmadan gösteren `toggle`; `label`'ı, `accessibilityLabel`'ı ve sizin verdiğiniz bir `placeholder`'ı
  olmayan metin alanı.
- `ToggleRow`: `accessibilityLabel`'ı olmayan basılabilir ikon.

### Cihazlarda neler kontrol edildi {#checked-on-devices}

- iOS simulator'da (iPhone 18 Pro, iOS 27.3), uygulamanın accessibility tree'sinde: label ile
  adlandırılan alanlar, amount'un iki kısmı, şifre, rehber ve QR butonları, tek element olan check
  box'lı satırlar ve iç kontrolleri ayrı elementler olan bir sheet, bir dialog, bir action menu ve bir
  select sheet'i.
- Android emulator'de (API 35) TalkBack 15 ile: label'ı ile adlandırılmış dolu bir metin alanı önce
  label, sonra yazılan değer olarak okunuyor ("Account holder", sonra "Ada. Edit box. Full name").
- Kontrol edilmeyenler: VoiceOver'ı kulakla dinlemek, Actions rotor, TalkBack ile swipe navigation,
  daha eski Android ya da TalkBack sürümleri (bazı eski sürümlerde bir edit alanındaki content
  description, yazılan değerin yerine okunabilir), gerçek bir cihaz.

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
