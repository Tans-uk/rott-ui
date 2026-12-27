---
title: CVC Input
description: "CVC Input, kart güvenlik kodu (CVV/CVC) için React Native input'udur; yardım ikonu kodu açıklayan bir diyalog açar."
---

# CVC Input

Kart güvenlik kodu (CVV/CVC) input'u.

## Temel Kullanım {#basic-usage}

```tsx
<Input name='cvc' type='cvc' placeholder='123' maxLength={3} />
```

## Label ile {#with-label}

```tsx
<Input name='cvc' type='cvc' label='CVC' placeholder='123' />
```

## Yardım Metni {#help-text}

CVC input'u soru işaretli bir yardım ikonuyla (`circle-help`) birlikte "(KART ARKASINDAKI ŞİFRE)"
yardım metnini gösterir; ikisinden birine dokunmak kodu açıklayan bir diyalog açar. `label` varsa
label satırında, label'dan sonra dururlar. Metnin tamamı oraya sığmazsa, örneğin son kullanma
tarihinin yanındaki dar bir alanda ya da uzun bir label'dan sonra, satırın sonunda yalnız ikon
görünür. Satıra sığmayacak kadar uzun bir label alt satıra geçer; böylece ikon her zaman yerini
korur. `label` yoksa yalnız ikon, rakamların yanında görünür; tek başına kullanılan `CVCInput`'ta da
öyle. Metin alanın üstüne hiç binmez.

Bilgi kontrolü ekran okuyucular için CVC bilgi başlığıyla ("CVC - Kart Doğrulama Kodu")
adlandırılmış bir butondur ve dokunma alanı 44 point yüksekliğindedir; input'un üst boşluğundan
(`label.marginTop`) daha yukarı uzanmaz, alanla çakıştığı yerde dokunuşu alan alır. Label satırını
yükseltmez; böylece bir CVC alanı yanındaki alanla aynı hizada durur.

## Props {#props}

- Varsayılan olarak en fazla 3 rakam; American Express gibi 4 rakamlı kodlar için `maxLength={4}`
  verin. `onChangeText` yalnız rakamları alır
- Sayısal klavye
- Rakamlar yazıldığı gibi görünür; gizlemek için `secureTextEntry` verin

## İlgili Sayfalar {#related}

- **[Credit Card Input](/docs/components/input-credit-card)**
- **[Expire Date Input](/docs/components/input-expire-date)**
