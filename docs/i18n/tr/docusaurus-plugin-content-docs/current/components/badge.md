---
sidebar_position: 3
title: Badge
description: "Badge; Ödendi, Beklemede gibi durumları ya da sayacı gösteren, renklerini tema tone'larından alan React Native etiketidir."
---

# Badge

Badge; Ödendi, Beklemede, Gecikmiş gibi durumları ya da bir sayacı gösteren küçük, yalnızca görüntüleme amaçlı bir etikettir. Renkleri bir tema **tone**'undan gelir; böylece uygulamanızdaki tüm badge'ler aynı renk çiftlerini kullanır ve bunları [`rott.config`](/docs/theming/rott-config#tones) üzerinden tek yerden değiştirebilirsiniz.

## Import {#import}

```tsx
import { Badge } from '@tansuk/rott-ui';
```

## Temel Kullanım {#basic-usage}

```tsx
<Badge label="Pending" />
<Badge label="Paid" tone="success" />
```

Hiçbir config olmadan badge `neutral` tone'unu, `soft` appearance'ı, `sm` boyutunu ve `rounded` şeklini kullanır.

## Tone'lar {#tones}

Altı built-in tone vardır: `neutral`, `primary`, `success`, `warning`, `danger` ve `info`. Her tone'un bir `soft` appearance'ı (açık tonlu arka plan, koyu metin) ve bir `solid` appearance'ı (güçlü arka plan, açık metin) vardır.

```tsx
<Badge label="Neutral" tone="neutral" />
<Badge label="Primary" tone="primary" />
<Badge label="Paid" tone="success" />
<Badge label="Pending" tone="warning" />
<Badge label="Overdue" tone="danger" />
<Badge label="Info" tone="info" />

<Badge label="Paid" tone="success" appearance="solid" />
<Badge label="Overdue" tone="danger" appearance="solid" />
```

Built-in her varsayılan çift WCAG AA kontrastını (en az 4.5:1) sağlar. `rott.config` içinde eklediğiniz özel tone'lar da geçerli `tone` değerleridir; bkz. [Tone'lar](/docs/theming/rott-config#tones).

## Boyutlar ve Şekiller {#sizes-and-shapes}

| | `sm` | `md` |
|---|---|---|
| Metin | 11pt, weight 700 | 12pt, weight 700 |
| Yükseklik | 20 | 24 |
| Yatay padding | 6 | 8 |
| İkon | 12 | 14 |

`shape="rounded"` köşe yarıçapı olarak 4 kullanır. `shape="pill"` yüksekliğin yarısı kadar yarıçap kullanır.

Sistem yazı boyutu büyütüldüğünde yükseklik bir minimumdur: badge label'ıyla birlikte büyür, hiçbir
zaman bir `minHeight` prop'unun altına inmez ve `pill` bir badge her yükseklikte uçlarını tamamen
yuvarlak tutar. Sayısal bir `height` ya da bir `maxHeight` prop'u, ya da yüzde bir `minHeight`
verilen bir badge varsayılan boyuttaki kutusunu korur. Label değişmez: tek satırda kalır ve üst
öğesi ona dar geldiğinde "..." ile biter. `rounded` bir badge 4 point'lik köşelerini korur.
Varsayılan yazı boyutunda badge tam olarak tablodaki gibidir.

```tsx
<Badge label="Small" size="sm" />
<Badge label="Medium" size="md" />
<Badge label="Pill" shape="pill" />
```

## İkon ile {#with-icon}

İkon label'ın soluna konur ve tone'un foreground rengiyle boyanır. Ekran okuyuculardan gizlenir.

```tsx
<Badge label="Verified" tone="success" icon="check-circle" />
<Badge label="Reminder" tone="warning" icon="alarm-check" size="md" />
```

## Sayaç {#counter}

Label'ı çağıran taraf verir; sayaçları kendiniz biçimlendirin (örneğin `"99+"`).

```tsx
<Badge label="7" tone="danger" appearance="solid" shape="pill" />
```

## Props {#props}

| Prop | Tip | Varsayılan | Açıklama |
|------|-----|------------|----------|
| `label` | `string` | - | Badge'de gösterilen metin |
| `tone` | `TThemeTone` | `'neutral'` | Built-in tone ya da `rott.config`'ten özel bir tone |
| `appearance` | `'soft' \| 'solid'` | `'soft'` | Açık tonlu ya da güçlü arka plan |
| `size` | `'sm' \| 'md'` | `'sm'` | Badge boyutu |
| `shape` | `'rounded' \| 'pill'` | `'rounded'` | Köşe stili |
| `icon` | `IconKeys` | - | Label'ın solundaki ikon |
| `testID` | `string` | - | Test tanımlayıcısı |
| `accessibilityLabel` | `string` | `label` | Erişilebilirlik adı |

Renkler, yükseklik, köşe yarıçapı ve yatay padding tone, size ve shape'ten gelir. Margin'ler ve diğer dış yerleşim [ortak prop'ları](/docs/components/item) badge'e uygulanır. Badge yalnızca görüntüleme amaçlıdır ve `onPress` almaz. Badge içeriğine göre boyutlanır; column parent içinde genişlemez.

Bilinmeyen bir `tone` `neutral` olarak render edilir ve development'ta bir uyarı loglanır.

## Erişilebilirlik {#accessibility}

Badge `accessibilityRole="text"` kullanır. Erişilebilirlik adı, verilmişse `accessibilityLabel`, aksi halde `label`'dır. Label tek satırdır; sığmazsa sonundan kısaltılır.
