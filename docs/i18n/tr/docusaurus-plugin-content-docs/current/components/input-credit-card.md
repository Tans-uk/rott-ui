---
title: Credit Card Input
description: "Credit Card Input, otomatik biçimlendirme ve sayısal klavye sunan bir React Native kredi kartı numarası input'udur."
---

# Credit Card Input

Otomatik biçimlendirme ve sayısal klavye sunan kredi kartı numarası input'u.

## Özellikler {#features}

- 💳 Otomatik biçimlendirme (XXXX-XXXX-XXXX-XXXX)
- ⌨️ Sayısal klavye

## Temel Kullanım {#basic-usage}

```tsx
import {Input} from '@tansuk/rott-ui'

<Input
  name='cardNumber'
  type='creditCard'
  placeholder='0000-0000-0000-0000'
  value={cardNumber}
  onChangeText={setCardNumber}
/>
```

## Label ile {#with-label}

```tsx
<Input
  name='cardNumber'
  type='creditCard'
  label='Card Number'
  placeholder='1234-5678-9012-3456'
  value={cardNumber}
  onChangeText={setCardNumber}
/>
```

## Eksiksiz Kart Formu {#complete-card-form}

```tsx
import {Input, Item} from '@tansuk/rott-ui'

<>
  <Input
    name='cardNumber'
    type='creditCard'
    label='Card Number'
    placeholder='0000-0000-0000-0000'
    value={cardNumber}
    onChangeText={setCardNumber}
  />

  <Item row gap={16}>
    <Item flex={1}>
      <Input
        name='expireDate'
        type='expireDate'
        label='Expiry'
        placeholder='MM/YY'
        value={expireDate}
        onChangeText={setExpireDate}
      />
    </Item>
    <Item flex={1}>
      <Input
        name='cvc'
        type='cvc'
        label='CVC'
        placeholder='123'
        value={cvc}
        onChangeText={setCvc}
      />
    </Item>
  </Item>
</>
```

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `name` | `string` | **Zorunlu** - Input tanımlayıcısı |
| `type` | `'creditCard'` | **Zorunlu** - 'creditCard' olmalıdır |
| `value` | `string` | Tire içermeyen rakamlar. İsteğe bağlıdır: verilmezse alan yazılanı kendisi tutar |
| `onChangeText` | `(text: string) => void` | Yalnız rakamlarla çağrılır |
| `placeholder` | `string` | Placeholder metni |
| `label` | `string \| InputLabelProps` | Input label'ı |
| `errorMessage` | `string` | Hata mesajı |

## Biçimlendirme {#formatting}

- Her 4 rakamdan sonra bir tire ekler
- 16 rakamla sınırlar (tirelerle birlikte 19 karakter)
- Sayısal olmayan karakterleri kaldırır; `onChangeText` rakamları tiresiz alır
- Bir tireyi silmek önündeki rakamı siler
- İmleç, numaranın ortasında da olsa, yazdığınız ya da sildiğiniz yerde kalır

## Validation Örneği {#validation-example}

Component numarayı doğrulamaz. Doğrulamayı uygulamanızda yapın, örneğin bir Luhn kontrolüyle:

```tsx
import {Formik} from 'formik'
import * as Yup from 'yup'

const validateCardNumber = (value) => {
  // Luhn algoritması
  const digits = value.replace(/\s/g, '')
  if (!/^\d{13,19}$/.test(digits)) return false
  
  let sum = 0
  let isEven = false
  
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i])
    if (isEven) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    isEven = !isEven
  }
  
  return sum % 10 === 0
}

const CardSchema = Yup.object().shape({
  cardNumber: Yup.string()
    .test('valid-card', 'Invalid card number', validateCardNumber)
    .required('Required'),
})
```

## İlgili Sayfalar {#related}

- **[Input](/docs/components/input)** - Ana input dokümantasyonu
- **[CVC Input](/docs/components/input-cvc)** - Kart güvenlik kodu
- **[Expire Date Input](/docs/components/input-expire-date)** - Kart son kullanma tarihi
