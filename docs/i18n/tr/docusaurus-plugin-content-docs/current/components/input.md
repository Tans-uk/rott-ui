---
sidebar_position: 1
title: Input
description: "Input; e-posta, şifre, tarih, telefon, IBAN, kredi kartı ve daha fazlası dahil 14+ tip sunan React Native component'idir."
---

# Input

Input component'i; metin, e-posta, şifre, tarih, telefon, IBAN, kredi kartı ve daha fazlası dahil 14+ farklı input tipini destekler.

## Özellikler {#features}

- 📝 14+ input tipi
- ✅ Validation desteği
- 🎭 Input maskeleme
- 📅 Date/DateTime picker'ları
- 🔍 Aramalı seçim listeleri
- 💰 Tutar input'u
- ☑️ Checkbox variant'ı
- 🎨 Light/dark theme'ler
- 🖼️ Baştaki/sondaki ikon slot'ları (`leftIcon` / `rightIcon`)

## Temel Kullanım {#basic-usage}

```tsx
import {Input} from '@tansuk/rott-ui'

<Input
  name='email'
  type='email'
  placeholder='Enter your email'
  value={email}
  onChangeText={setEmail}
/>
```

## Input Tipleri {#input-types}

Her input tipinin kendine özgü prop'ları, örnekleri ve en iyi uygulamaları içeren ayrı bir sayfası vardır:

- **[Amount](/docs/components/input-amount)** - Biçimlendirmeli para birimi ve sayısal input
- **[Checkbox](/docs/components/input-checkbox)** - Checkbox input'u
- **[Credit Card](/docs/components/input-credit-card)** - Maskelemeli kredi kartı numarası
- **[CVC](/docs/components/input-cvc)** - Kart güvenlik kodu
- **[Date](/docs/components/input-date)** - Tarih ve tarih-saat picker'ı
- **[Email](/docs/components/input-email)** - E-posta klavyeli input
- **[Expire Date](/docs/components/input-expire-date)** - Kart son kullanma tarihi
- **[IBAN](/docs/components/input-iban)** - Biçimlendirmeli IBAN
- **[Numeric](/docs/components/input-numeric)** - Yalnızca rakamlar
- **[Password](/docs/components/input-password)** - Göster/gizle özellikli şifre
- **[Phone](/docs/components/input-phone)** - Maskelemeli telefon numarası
- **[PIN](/docs/components/input-pin)** - PIN/OTP input'u
- **[Search](/docs/components/input-search)** - Default input'tan oluşturulan arama alanı
- **[Select](/docs/components/input-select)** - Dropdown seçim

## Label ile {#with-labels}

```tsx
<Input
  name="email"
  type="email"
  label="Email Address"
  placeholder="Enter your email"
/>
```

String bir label büyük harfle gösterilir; üstünde 16 boşluk olur, alanla arasında boşluk
olmaz. Bunu değiştirmek için bir nesne verin:

```tsx
<Input
  name="email"
  type="email"
  label={{text: 'E-posta adresi', uppercase: false, gap: 8, marginTop: 24}}
/>
```

| Label seçeneği | Tip | Default | Açıklama |
|----------------|-----|---------|----------|
| `text` | `string` | - | Label metni |
| `uppercase` | `boolean` | `true` | Metni ve `description`'ı büyük harfle gösterir |
| `gap` | `number` | `0` | Label ile alanı arasındaki boşluk |
| `marginTop` | `number` | `16` | Label'ın üstündeki boşluk |
| `inset` | `'field' \| 'border' \| number` | `'field'` | Label satırının yatay boşluğu. `'field'` label'ı alanın içindeki metinle hizalar, `'border'` alanın dış kenarına yaslar, number açıkça belirler (diğer spacing prop'ları gibi ölçeklenir) |
| `description` | `string` | - | Label'ın yanında parantez içinde gösterilir |

Alt alta dizilen bir formda `gap`'i `marginTop`'tan küçük tutmak, her label'ı kendi alanıyla
gruplar.

`type="otp"` için alan padding'i olmadığından varsayılan inset `0`'dır. İçeri almak için bir number
verin.

Android'de native text field kendi 4dp yatay padding'ini ekler; bu yüzden metin orada `'field'`
label'ının 4dp sağından başlar.

## Multiline {#multiline}

`type="default"` bir input'a `multiline` ekleyince text area elde edersiniz. Alanın sabit bir
yüksekliği yoktur: `rows` satırla başlar ve kullanıcı yazdıkça büyür.

```tsx
<Input
  name="notes"
  type="default"
  multiline
  rows={4}
  maxHeight={160}
  label="Notes"
  placeholder="Write a note"
  border={{width: 1, variant: 'grey-200', radius: 8}}
  leftIcon={{name: 'information-circle'}}
/>
```

- `rows` (ya da `numberOfLines`) görünen en az satır sayısıdır, üst sınır değildir. İkisi birlikte
  verilirse `rows` geçerlidir. İkisi de yoksa alan tek satırdır; tek satırlık yükseklik daha
  büyükse o kullanılır. Multiline modda bu prop'ların hiçbiri native input'a iletilmez.
- Alan, metniyle birlikte büyür. `maxHeight` büyümeyi sınırlar; sınır aşılınca metin alanın içinde
  kayar. Minimum yükseklikten küçük bir `maxHeight` geçerlidir.
- Minimum yükseklik sistem font boyutunu izler. `allowFontScaling={false}` iken izlemez,
  `maxFontSizeMultiplier` ise üst sınır koyar.
- Metin üstten başlar. Değiştirmek için `textAlignVertical` verin.
- `leftIcon` ve `rightIcon` dikey ortada değil, ilk metin satırında durur.
- `keyboard="alphanumeric"` ile satır sonları korunur.
- Verdiğiniz `style`, tek satırlı moddaki gibi tüm text style'ın yerine geçer. Bu durumda yukarıdaki
  text area davranışı kapanır: prop'lar native input'a olduğu gibi gider, icon'lar dikey ortada kalır.

## Validation {#validation}

```tsx
<Input
  name="email"
  type="email"
  placeholder="Email"
  value={email}
  onChangeText={setEmail}
  errorMessage={errors.email}
  touched={touched.email}
  onBlur={() => setTouched({...touched, email: true})}
/>
```

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `name` | `string` | **Zorunlu** | Input tanımlayıcısı |
| `type` | `InputType` | **Zorunlu** | Input tipi |
| `value` | `string` | - | Input değeri |
| `onChangeText` | `(text: string) => void` | - | Değişiklik handler'ı |
| `placeholder` | `string` | - | Placeholder metni |
| `label` | `string \| InputLabelProps` | - | Input label'ı |
| `errorMessage` | `string` | - | Hata mesajı; `touched` true olduğunda ve `onBlur` verildiğinde gösterilir. `type="otp"` hemen gösterir |
| `touched` | `boolean` | `false` | Touched state'i |
| `theme` | `'light' \| 'dark'` | `'light'` | Theme |
| `disabled` | `boolean` | `false` | Devre dışı state'i |
| `leftIcon` | `InputIconProps` | - | Baştaki ikon slot'u (yalnızca verildiğinde render edilir) |
| `rightIcon` | `InputIconProps` | - | Sondaki ikon slot'u (yalnızca verildiğinde render edilir) |

### `InputIconProps` {#inputiconprops}

`leftIcon` ve `rightIcon`, `IconProps`'u extend eder (yani `name`, `variant`, `color`,
`width`, `height`, `mode`, … hepsi geçerlidir) ve buna ek olarak isteğe bağlı bir `onPress` handler'ı alır:

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `name` | `IconKeys` | **Zorunlu** | Render edilecek ikon |
| `variant` | `Variant` | Input'un metin rengi | Theme variant'ı ile renklendirme |
| `color` | `string` | - | Ham renk değeri ile renklendirme (`variant`'a göre önceliklidir) |
| `onPress` | `(event) => void` | - | İkonu basılabilir yapar |
| `disabled` | `boolean` | `false` | `onPress` verilen bir ikonun butonunu devre dışı bırakır: basmak hiçbir şey yapmaz, ekran okuyucu butonu devre dışı olarak okur |
| `accessibilityLabel` | `string` | - | Ekran okuyucuların okuduğu ad; basılabilir ikonda gerekir |

## Hızlı Örnek {#quick-example}

```tsx
import {Input} from '@tansuk/rott-ui'

// Temel metin input'u
<Input name='username' type='default' placeholder='Username' />

// E-posta klavyeli input
<Input name='email' type='email' label='Email' />

// Göster/gizle özellikli şifre
<Input name='password' type='password' label='Password' />

// Maskelemeli telefon
<Input name='phone' type='phone' />
```

### Border'lı input'lar {#bordered-inputs}

`border` verdiğinizde kutu şeklinde bir border çizilir ve alttaki alt çizgi
`Separator`'ı otomatik olarak gizlenir (kutu ve alt çizgi birbirini dışlar). Alt
çizgiyi de korumak için `renderSeparator` prop'unu açıkça verin:

```tsx
<Input name='boxed' type='default' border={{width: 1, radius: 8, variant: 'grey-200'}} />
<Input name='boxed-with-line' type='default' border={{width: 1}} renderSeparator />
```

### Baştaki ve sondaki ikonlar {#leading--trailing-icons}

Her input tipi `leftIcon` ve `rightIcon` kabul eder. Bir slot **yalnızca ilgili
prop verildiğinde** render edilir ve alan, ikonlar arasındaki boşluğu dolduracak
şekilde esner; böylece metin alanı, hangi ikonların bulunduğuna göre otomatik
olarak büyür veya küçülür:

```tsx
// Yalnızca baştaki ikon — metin kalan genişliği doldurur
<Input name='email' type='email' leftIcon={{name: 'mail'}} />

// İki slot da dolu — metin iki ikonun arasında durur
<Input
  name='search'
  type='default'
  leftIcon={{name: 'search'}}
  rightIcon={{name: 'remove-big', onPress: clear, accessibilityLabel: 'Clear'}}
/>

// İkon yok — metin tüm genişliği kaplar
<Input name='plain' type='default' />
```

İkon ile metin arasındaki boşluk spacing'e duyarlıdır (4'ün katıdır ve `size`'a
göre ölçeklenir).

#### Renklendirme {#tinting}

İkonlar, prop'larla renklendirilebilmeleri için `variant` ve `color` kabul eder
(rengi SVG'nin içine gömmeniz gerekmez). `color`, `variant`'a göre önceliklidir:

```tsx
<Input name='email' type='email' leftIcon={{name: 'mail', variant: 'primary'}} />
<Input name='locked' type='default' leftIcon={{name: 'lock', color: '#FF6B6B'}} />
```

`variant` ya da `color` verilmemiş bir ikon input'un metin rengini alır: `light` temada `grey-900`,
`dark` temada `white`. Aşağıdaki hazır trailing ikonlar kendi renklerini korur.

#### Basılabilir ikonlar {#pressable-icons}

Bir slot'u etkileşimli yapmak için `onPress` verin (erişilebilir bir buton olarak render edilir):

```tsx
<Input
  name='iban'
  type='default'
  label='IBAN'
  rightIcon={{name: 'information-circle', onPress: showHelp, accessibilityLabel: 'Help'}}
/>
```

#### Built-in sondaki ikonlar {#built-in-trailing-icons}

İşlevsel tipler built-in sondaki davranışlarını korur, ancak **görünümü**
`rightIcon` ile override etmenize izin verir. İşlev kilitli kalır:

- `password` → göster/gizle gözü (açıp kapatma her zaman gözün işidir)
- `phone` → rehberden kişi seçici
- `iban` → temizle / QR
- `amount` → para birimi göstergesi
- `date` → takvim (picker'ı açar)
- `select` / `multiSelect` → chevron (veya salt okunur `id-card`)

```tsx
// Gözün görünümünü değiştirin, göster/gizle işlevini koruyun
<Input name='password' type='password' rightIcon={{name: 'eye', variant: 'primary'}} />
```

#### Toggle input {#toggle-input}

`type='toggle'`, bir switch içeren satır çizer ([ToggleRow](/docs/components/toggle-row) üzerine kuruludur) ve açıkken
altında bir input gösterir.

```tsx
<Input
  type='toggle'
  name='limit'
  label='Harcama limiti'
  description='Kart ödemeleri için geçerli'
  locked
  lockedLabel='Zorunlu'
  checked={enabled}
  onToggle={setEnabled}
  inputLabel='Limit'
  value={limit}
  onChangeText={setLimit}
/>
```

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `description` | `string \| LabelProps \| ReactNode` | - | Label'ın altında gösterilir. Verilmezse ve `label` `description` içeren bir objeyse o metin kullanılır |
| `locked` | `boolean` | `false` | Switch'i devre dışı bırakır ve kilit ikonu gösterir. Input yine görünür |
| `lockedLabel` | `string` | - | Label'ın yanındaki badge metni; yalnız `locked` iken gösterilir |
| `pressableRow` | `boolean` | `true` | Üst satırın tamamı toggle eder. `false`: yalnız switch eder |
| `accessibilityLabel` | `string` | label metni | `label` bir element ise gerekir |

Mevcut kullanıcılar için davranış değişiklikleri:

- **Üst satırın tamamı toggle eder.** Daha önce yalnız string label toggle ediyordu; artık element label dahil satırın
  tamamı toggle ediyor. Kendi `onPress`'i olan ikonlar yine toggle etmez. Yalnız switch'e basma davranışını korumak için
  `pressableRow={false}` verin.
- **Basılabilir ikonlar accessibility action'ı olarak sunulur.** `pressableRow` iken satır tek bir `switch` elementidir;
  `onPress`'i ve `accessibilityLabel`'ı olan `leftIcon`/`rightIcon`, o label ile adlandırılan bir satır action'ı olarak
  VoiceOver ve TalkBack'e açılır. `label` içindeki basılabilir bir element ise VoiceOver ile erişilemez; bunun için
  `pressableRow={false}` kullanın.
- **Devre dışı switch soluklaşır**, [Toggle](/docs/components/toggle) gibi.
- **Bug fix:** `InputLabelProps` nesnesi olarak verilen `label` daha önce hiçbir şey render etmiyordu. Artık `text`'ini
  (ve `variant`'ını) render eder.

#### Kontrol tipleri {#control-types}

`checkbox` ve `toggle`, `leftIcon`/`rightIcon` ikonlarını içeriklerinin (kutu veya
switch) etrafına yerleştirir. İkon slot'ları basma izolasyonu kullanır; bu yüzden
basılabilir bir ikona dokunmak kontrolü **açıp kapatmaz**. `toggle`'da `variant` veya `color` verilmeyen ikon `grey-800` olur.

:::note `icon` prop'undan geçiş
Eski `icon` prop'u kaldırıldı. `icon={{…}}` yerine `leftIcon={{…}}` kullanın
(aynı yapı). `Input`'a verdiğiniz margin/padding, alanın dış container'ına
uygulanır; artık içteki `TextInput`'a sızmaz.
:::

## Erişilebilirlik {#accessibility}

- Metin alanı görünen `label`'ı ile, yazdığınız gibi adlandırılır. `accessibilityLabel`'ınız her zaman
  kazanır, boş string de olsa. Tarih ve select alanları kendi metnini okuyan butonlardır.
- Kütüphanenin kendi çizdiği ikonların (şifre gözü, takvim, rehber, IBAN temizle ve QR) çevrilmiş
  adları vardır; o ikona `accessibilityLabel` vermek adı değiştirir. IBAN QR ikonu yalnız
  `rightIcon.onPress` verdiğinizde butondur.
- Sizin basılabilir ikonunuz `accessibilityLabel` ister. Basılabilir bir `label.icon` de öyle; artık bu
  alanı alır: `label={{text: 'Limit', icon: {name: 'information-circle', onPress: showHelp, accessibilityLabel: 'Help'}}}`.
- `onPress`'i ve `accessibilityLabel`'ı olmayan bir ikon ya da label ikonu ekran okuyuculardan
  gizlenir; `accessibilityLabel`'ı varsa o adla okunur ve buton değildir. Devre dışı alanın kilidi her
  zaman gizlidir.
- Development'ta `[rott-ui] Input:` uyarısı; adı olmayan basılabilir bir ikonu, ne `description`'ı ne
  `accessibilityLabel`'ı olan `checkbox`'ı, input'unu `inputLabel` olmadan gösteren `toggle`'ı ve
  `label`'ı, `accessibilityLabel`'ı ya da sizin verdiğiniz `placeholder`'ı olmayan metin alanını
  bildirir.

Gerisi için [Erişilebilirlik Rehberi](/docs/guides/accessibility#names-for-screen-readers).

## İlgili Sayfalar {#related}

- **[Formlar Rehberi](/docs/guides/forms)** - Validation içeren eksiksiz form örnekleri
- **[Toggle](/docs/components/toggle)** - Toggle switch component'i
