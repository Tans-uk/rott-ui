---
title: Phone Input
description: "Phone Input, built-in Türkiye maskesi ve rehberden numara seçme sunan bir React Native telefon input'udur."
---

# Phone Input

Built-in Türkiye maskesi ve rehberden seçim sunan telefon numarası input'u.

## Özellikler {#features}

- 📱 Built-in `0(XXX) XXX XX XX` maskesi
- 📇 Rehberden numara seçme
- ⌨️ Sayısal klavye

## Temel Kullanım {#basic-usage}

```tsx
import {Input} from '@tansuk/rott-ui'

<Input
  name='phone'
  type='phone'
  value={phone}
  onChangeText={setPhone}
/>
```

## Label ile {#with-label}

```tsx
<Input
  name='phone'
  type='phone'
  label='Phone Number'
  value={phone}
  onChangeText={setPhone}
/>
```

## Format {#format}

Maske Türkiye formatına (`0(XXX) XXX XX XX`) sabittir ve değiştirilemez. `onChangeText`, numarayı maskesiz alır: `0` ve ardından rakamlar, örneğin `"05551234567"`. Yapıştırılan, otomatik doldurulan ya da rehberden seçilen bir numara `+90`, `0090`, `90` (on iki ya da daha çok rakamlı bir numarada), `090` (on üç ya da daha çok rakamlı bir numarada) ya da `0` ile başlayabilir; bu ön ekin yerini `0` alır ve on rakamın hepsi kalır.

Ön ek bir kez, numara geldiğinde atılır: boş alana, seçili bir numaranın üstüne ya da alanın herhangi bir yerine bütün bir numara yapıştırıldığında. Başka bir ülke kodu taşıyan yapıştırılmış bir numara [reddedilir](#numbers-the-field-takes). Bundan sonra alan `0(532) 123 45 67` gösterir; yazmak ya da silmek rakam rakam çalışır, bu yüzden `0(905) 321 23 45` gibi bir numara bütün kalır. Bir parantezi ya da boşluğu silmek önündeki rakamı siler. Sabit `0`'dan sonraki rakamlar hiçbir zaman başka bir `0` ile başlamaz: önlerine yazılan ya da bir silmeyle başa gelen `0` atılır, bu yüzden alan hiçbir zaman `00…` bildirmez. Numaranın önüne elle yazılan bir `90`, numara on rakamı aştığında ülke kodu sayılır: `905321234567` yazmak `0(532) 123 45 67` ile biter. `90` ile başlayan tam on rakamlı bir numara olduğu gibi kalır. Boşaltılan alan `''` bildirir.

Alan `value` ve `onChangeText` ile (controlled; ülke kodlu bir `value` kodsuz gösterilir) ve yalnız `onChangeText` ile (alan kendi metnini tutar) çalışır. Yeniden `undefined` olan bir `value` alanı temizler. Bildirilen bir değişikliği göstermeyen bir parent'ın kendi değeri ekranda kalır ve sonraki değişiklik ondan başlar.

Başka formattaki numaralar için [`type='numeric'`](/docs/components/input-numeric) ya da `type='default'` kullanın ve metni kendiniz biçimlendirin.

## Rehberden Seçim {#contacts-picker}

Sağdaki ikon, iOS ve Android'de telefonun kendi rehber seçicisini hiçbir izin istemeden açar.
Kütüphane yalnız kullanıcının seçtiği numarayı okur; bu yüzden uygulamanızın bu buton için Android'de
`READ_CONTACTS` iznine, iOS'ta `Info.plist` içinde bir rehber metnine ihtiyacı yoktur.

- **iOS:** tek numarası olan kişi tek dokunuşla seçilir. Birden fazla numarası olan kişinin kartı
  açılır, kullanıcı oradan bir numaraya dokunur. Numarası olmayan kişi gri görünür.
- **Android:** liste kişileri değil numaraları gösterir. İki numarası olan kişi iki satırdır,
  numarası olmayan kişi listede yoktur.

Vazgeçmek hiçbir şeyi değiştirmez. `disabled` bir alanın butonu da disabled olur.

Seçici native koddur; kütüphaneyi kurduktan ya da güncelledikten sonra
[uygulamayı rebuild edin](/docs/getting-started/installation#platform-specific-setup). O zamana kadar
buton "rehber açılamadı" mesajını gösterir ve development build konsola ne yapılacağını bir kez yazar.
Android'de kendi activity'si olan bir uygulamanın
[activity sonuçlarını iletmesi](/docs/getting-started/installation#forward-activity-results)
gerekebilir.

0.89'dan eski bir React Native ile iOS'ta, seçici üstünde açıkken bir `Modal`'ı kodla kapatmayın,
örneğin oturum süresi dolduğunda: uygulama takılı kalır. Bu hem React Native'in `Modal`'ı hem de
kütüphaneninki için geçerlidir. React Native 0.89'dan itibaren `Modal` kapanınca seçici de kapanır.

Butonu `selectContacts={false}` ile kapatabilirsiniz:

```tsx
<Input
  name='phone'
  type='phone'
  selectContacts={false}
  value={phone}
  onChangeText={setPhone}
/>
```

## Alanın Aldığı Numaralar {#numbers-the-field-takes}

Alan Türkiye numaralarını tutar. Rehberden seçilen bir numara, şu adımlardan sonra tam on rakam
kalıyorsa alınır:

1. İlk `,` ya da `;` işaretinden itibaren her şey atılır (bekleme ya da dahili numara); boşluklar,
   parantezler, noktalar, tireler ve kelimeler de atılır.
2. `+90` ya da `0090` ülke kodu atılır; ardından en az on rakam gelen `90` ya da `090` da.
3. Baştaki her `0` atılır.

`+` ya da `00` ile başlayıp başka bir ülke kodu taşıyan numara reddedilir.

| Seçilen | `onChangeText` ne alır |
|------|------|
| `+90 532 123 45 67`, `+90 (0)532 123 45 67`, `0532 123 45 67,,12` | `05321234567` |
| `905 321 23 45` | `09053212345` |
| `+49 151 12345678`, `112`, `444 0 123` | hiçbir şey, numara reddedilir |

Yapıştırılan ya da otomatik doldurulan bir numara, başka bir ülke kodu ve en az yedi rakam taşıyorsa
reddedilir. Diğer yapıştırılan metinler [Format](#format) bölümünde anlatıldığı gibi okunur.

Reddedilen bir numara hiçbir şeyi değiştirmez: alan metnini korur, `onChangeText` çağrılmaz ve bir
mesaj nedenini söyler.

## Mesajlar {#messages}

| Ne zaman | Key | `en-US` | `tr-TR` |
|------|------|------|------|
| Numara reddedildiğinde | `INPUT.PHONE.NOT_TURKISH` | This number is not a 10-digit Turkish number. | Bu numara 10 haneli bir Türkiye numarası değil. |
| Rehber açılamadığında ya da okunamadığında | `INPUT.PHONE.CONTACTS_UNAVAILABLE` | Contacts could not be opened. Type the number instead. | Rehber açılamadı. Numarayı elle yazın. |

Mesaj, alanın hata satırının yerine geçer. `onBlur` ve `touched` olmadan görünür ve
`errorMessage`'ınızdan önce gelir; mesaj gidince `errorMessage` geri döner. Mesaj, alanın metni
değiştiğinde (yazma ya da yeni bir `value`) veya rehber butonuna yeniden basıldığında kaybolur. Ekran
okuyucu mesajı bir kez okur. Tek başına kullanılan `PhoneInput` mesajı kendi altında gösterir.

## Sınırlar {#limits}

- Ülke kodu olmadan kaydedilmiş yabancı bir numara, örneğin `(415) 555-2671`, on rakamlıdır ve bir
  Türkiye numarasından ayırt edilemez. Alınır.
- Yabancı bir numara taşıyan `value` ya da `defaultValue` reddedilmez: alan ilk on rakamını gösterir.

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `name` | `string` | **Zorunlu** - Input tanımlayıcısı |
| `type` | `'phone'` | **Zorunlu** - 'phone' olmalıdır |
| `value` | `string` | Mevcut değer |
| `onChangeText` | `(text: string) => void` | Değişiklik handler'ı; maskesiz olarak `0` ve rakamları, boş alan için `''` alır |
| `selectContacts` | `boolean` | Rehber ikonunu gösterir. Varsayılan `true` |
| `placeholder` | `string` | Placeholder metni. Varsayılan `0(XXX) XXX XX XX` |
| `label` | `string \| InputLabelProps` | Input label'ı |

## Validation Örneği {#validation-example}

```tsx
import {Formik} from 'formik'
import * as Yup from 'yup'

const PhoneSchema = Yup.object().shape({
  phone: Yup.string()
    .matches(/^0\d{10}$/, 'Invalid phone')
    .required('Required'),
})

<Formik
  initialValues={{phone: ''}}
  validationSchema={PhoneSchema}
  onSubmit={handleSubmit}>
  {({handleChange, handleBlur, values, errors, touched}) => (
    <Input
      name='phone'
      type='phone'
      label='Phone'
      value={values.phone}
      onChangeText={handleChange('phone')}
      onBlur={handleBlur('phone')}
      errorMessage={errors.phone}
      touched={touched.phone}
    />
  )}
</Formik>
```

## Erişilebilirlik {#accessibility}

Alan `label`'ı ile adlandırılır. Rehber butonu "Choose from contacts" / "Rehberden seç" adını taşır;
`rightIcon`'a verilen `accessibilityLabel` onun yerine geçer.

## İlgili Sayfalar {#related}

- **[Input](/docs/components/input)** - Ana input dokümantasyonu
- **[IBAN Input](/docs/components/input-iban)** - IBAN maskeleme
- **[Credit Card Input](/docs/components/input-credit-card)** - Kart maskeleme
