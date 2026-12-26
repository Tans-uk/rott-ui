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

Maske Türkiye formatına (`0(XXX) XXX XX XX`) sabittir ve değiştirilemez. `onChangeText`, numarayı maskesiz alır: `0` ve ardından rakamlar, örneğin `"05551234567"`. Yapıştırılan, otomatik doldurulan ya da rehberden seçilen bir numara `+90`, `0090`, `90` (ardından on iki rakam geliyorsa) ya da `0` ile başlayabilir; bu ön ekin yerini `0` alır ve on rakamın hepsi kalır.

Ön ek bir kez, numara geldiğinde atılır: boş alana, seçili bir numaranın üstüne ya da alana bütün bir numara yapıştırıldığında. Bundan sonra alan `0(532) 123 45 67` gösterir; yazmak ya da silmek rakam rakam çalışır, bu yüzden `0(905) 321 23 45` gibi bir numara bütün kalır. Bir parantezi ya da boşluğu silmek önündeki rakamı siler. Sabit `0`'dan sonraki rakamlar hiçbir zaman başka bir `0` ile başlamaz: önlerine yazılan ya da bir silmeyle başa gelen `0` atılır, bu yüzden alan hiçbir zaman `00…` bildirmez. Numaranın önüne elle yazılan bir `90`, numara on rakamı aştığında ülke kodu sayılır: `905321234567` yazmak `0(532) 123 45 67` ile biter. `90` ile başlayan tam on rakamlı bir numara olduğu gibi kalır. Boşaltılan alan `''` bildirir.

Alan `value` ve `onChangeText` ile (controlled; ülke kodlu bir `value` kodsuz gösterilir) ve yalnız `onChangeText` ile (alan kendi metnini tutar) çalışır. Yeniden `undefined` olan bir `value` alanı temizler. Bildirilen bir değişikliği göstermeyen bir parent'ın kendi değeri ekranda kalır ve sonraki değişiklik ondan başlar.

Başka formattaki numaralar için [`type='numeric'`](/docs/components/input-numeric) ya da `type='default'` kullanın ve metni kendiniz biçimlendirin.

## Rehberden Seçim {#contacts-picker}

Sağdaki ikon rehberi açar. Android'de önce `READ_CONTACTS` iznini ister. Kullanıcı vazgeçtiğinde, rehber açılamadığında ya da seçilen kişinin numarası olmadığında alan metnini korur ve `onChangeText` çağrılmaz. `selectContacts={false}` ile kapatabilirsiniz:

```tsx
<Input
  name='phone'
  type='phone'
  selectContacts={false}
  value={phone}
  onChangeText={setPhone}
/>
```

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
