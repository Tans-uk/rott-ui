---
title: Email Input
description: "Email Input, e-posta klavyesi açan ve otomatik büyük harf kullanmayan, controlled ya da uncontrolled React Native input'udur."
---

# Email Input

E-posta klavyesi açan ve otomatik büyük harf kullanmayan e-posta input'u.

## Özellikler {#features}

- ⌨️ E-posta klavye tipi
- 🔤 Otomatik büyük harf yok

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

## Label ile {#with-label}

```tsx
<Input
  name='email'
  type='email'
  label='Email Address'
  placeholder='you@example.com'
  value={email}
  onChangeText={setEmail}
/>
```

## Validation ile {#with-validation}

Component adresi doğrulamaz. Doğrulamayı uygulamanızda yapıp mesajı `errorMessage` ile verin;
mesaj, `touched` true olduğunda ve `onBlur` verildiğinde görünür.

```tsx
<Input
  name='email'
  type='email'
  label='Email'
  value={email}
  onChangeText={setEmail}
  errorMessage={errors.email}
  touched={touched.email}
  onBlur={() => setTouched({...touched, email: true})}
/>
```

## Controlled ve Uncontrolled {#controlled-and-uncontrolled}

Input'u controlled yapmak için `value` verin: input her zaman `value`'yu gösterir; bu
yüzden form state'inizi temizlemek ya da sıfırlamak alanı da temizler. Yazılan metni
`onChangeText` üzerinden `value`'ya geri besleyin. Beslemezseniz yazma geri alınır ve
alan fiilen read-only olur. Bir metinle başlamak için, verdiğiniz değerin initial
state'inde o metni kullanın.

Uncontrolled bir alan için `value`'yu set etmeyin: input kendi metnini tutar ve her
değişikliği yine `onChangeText` üzerinden bildirir.

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `name` | `string` | **Zorunlu** - Input tanımlayıcısı |
| `type` | `'email'` | **Zorunlu** - 'email' olmalıdır |
| `value` | `string` | Mevcut değer; verildiğinde input controlled olur ve `onChangeText` geri beslemedikçe yazma geri alınır |
| `onChangeText` | `(text: string) => void` | Değişiklik handler'ı |
| `placeholder` | `string` | Placeholder metni |
| `label` | `string \| InputLabelProps` | Input label'ı |
| `errorMessage` | `string` | Hata mesajı |
| `touched` | `boolean` | Validation touched state'i |

## Klavye Tipi {#keyboard-type}

Otomatik olarak şunları ayarlar:
- `keyboardType`: 'email-address'
- `autoCapitalize`: 'none'

`autoComplete` ve `autoCorrect` set edilmez. İsterseniz diğer `TextInput` prop'ları gibi verin,
örneğin `autoComplete='email'` ve `autoCorrect={false}`.

## Validation Örneği {#validation-example}

```tsx
import {Formik} from 'formik'
import * as Yup from 'yup'

const EmailSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Required'),
})

<Formik
  initialValues={{email: ''}}
  validationSchema={EmailSchema}
  onSubmit={handleSubmit}>
  {({handleChange, handleBlur, values, errors, touched}) => (
    <Input
      name='email'
      type='email'
      label='Email'
      value={values.email}
      onChangeText={handleChange('email')}
      onBlur={handleBlur('email')}
      errorMessage={touched.email ? errors.email : ''}
      touched={touched.email}
    />
  )}
</Formik>
```

## İlgili Sayfalar {#related}

- **[Input](/docs/components/input)** - Ana input dokümantasyonu
- **[Password Input](/docs/components/input-password)** - Şifre input'u
- **[Formlar Rehberi](/docs/guides/forms)** - Eksiksiz form örnekleri
