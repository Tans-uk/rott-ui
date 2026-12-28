---
sidebar_position: 4
title: Common
description: "Rott UI'ın yaygın React Native UI pattern'leri: CommonItem liste satırları, separator'lı CommonItemGroup ve CommonItemContainer."
---

# Common

Common, CommonItem, CommonItemGroup ve CommonItemContainer gibi yeniden kullanılabilir UI pattern'leri sunar.

## CommonItem {#commonitem}

İkon, başlık, alt başlık ve aksiyonlar içeren çok yönlü bir liste öğesi.

### Özellikler {#features}

- 🖼️ Sol/sağ ikonlar
- 📝 Başlık, alt başlık, açıklama
- ☑️ Seçim state'leri
- 💀 Skeleton desteği
- 🏷️ Badge'ler, trailing text ve chevron

### Temel Kullanım {#basic-usage}

`title` ve `subTitle` için en basit biçim düz bir string'dir. Metni stillemek için bir `LabelProps` nesnesi verin; loading skeleton yalnızca boş bir title ya da `text` içermeyen bir `LabelProps` nesnesinde görünür.

```tsx
import { CommonItem } from '@tansuk/rott-ui';

<CommonItem
  title="Item Title"
  subTitle="Item subtitle"
  leftIcon="user"
  showChevron
  onPress={() => {}}
/>
```

### Seçim ile {#with-selection}

```tsx
<CommonItem
  title="Option 1"
  showSelected
  selectedPosition="right"
  selected={selectedOption === 'option1'}
  selectedIconType="check"
  onPress={() => setSelectedOption('option1')}
/>
```

### Trailing Text ve Badge'ler {#trailing-text-and-badges}

`trailingText` sağ tarafta tutar ya da tarih gibi bir değer gösterir. Bir string ya da `LabelProps` nesnesi alır; verdiğiniz `LabelProps` değerleri varsayılanları (`grey-900`, `md`, weight 600, tek satır) ezer.

`badge` tek bir `BadgeProps` nesnesi ya da bunlardan oluşan bir dizi alır. `badgePosition` nereye gideceklerini belirler:

- `below` (varsayılan): son metin satırının altında, satıra sığmazsa alt satıra geçen bir sıra.
- `right`: sağ tarafta, trailing text'ten önce gelen bir sıra.

```tsx
<CommonItem
  title="Invoice #1042"
  subTitle="Due 12 Dec"
  trailingText="$240.00"
  badge={[
    { label: 'Pending', tone: 'warning' },
    { label: 'Overdue', tone: 'danger' },
  ]}
/>

<CommonItem
  title="Ayşe Demir"
  badge={{ label: 'Paid', tone: 'success' }}
  badgePosition="right"
  trailingText={{ text: '$120.00', variant: 'success' }}
/>
```

Sağ taraf soldan sağa şu sırayla dizilir: sağdaki badge'ler, `trailingText`, ardından sağ ikon, chevron ya da sağ seçim göstergesi.

### Chevron {#chevron}

Sağ slota bir `chevron-right` çizmek için `showChevron` verin. Opt-in'dir ve varsayılan değeri `false`'tur.

- Varsayılan chevron rengi `neutral-alpha-400`'tür.
- Açıkça verilen bir `rightIcon` chevron'a baskın gelir.
- `showSelected` açık ve `selectedPosition="right"` ise chevron gizlenir.

Sol ya da sağ ikona (chevron dahil) dokunmak, satıra dokunmak gibi `onPress(value)` çağırır (ikonun kendi `onPress`'i yoksa).

```tsx
<CommonItem title="Account" leftIcon="user" showChevron onPress={() => {}} />
```

### Yükseklik ve Flex {#height-and-flex}

Bir satır, sabit yükseklikli bir parent içinde de doğal yüksekliğini (padding artı içerik) korur; böylece alt alta dizilen satırlar uzamaz ya da çökmez. Satırın parent'ını doldurması için `flex` verin: `flex` satırın dış container'ına uygulanır, bu yüzden `flex={1}` sabit yükseklikli bir kutuyu doldurur ya da yatay (`row`) bir parent'ta diğer elemanların yanında kalan genişliği alır. `row` parent'ta satıra `flex={1}` (veya bir `width`) verin; verilmezse satır içeriği kadar yer kaplar.

```tsx
<Item row>
  <Avatar name="Ada Lovelace" />
  <CommonItem title="Ada Lovelace" flex={1} showChevron />
</Item>
```

### Solda Avatar {#avatar-on-the-left}

Herhangi bir React element'i `leftIcon` olabilir; böylece oraya bir [Avatar](/docs/components/avatar) koyabilirsiniz.

```tsx
import { Avatar, CommonItem } from '@tansuk/rott-ui';

<CommonItem
  leftIcon={<Avatar name="Ayşe Nur Demir" size="sm" />}
  title="Ayşe Nur Demir"
  subTitle="Designer"
  showChevron
/>
```

### Favori ile {#with-favorite}

```tsx
<CommonItem
  title="Favorite Item"
  rightIcon={{
    name: isFavorite ? 'star-fill' : 'star',
    variant: 'secondary',
    onPress: () => setIsFavorite(!isFavorite),
  }}
/>
```

### Büyük sistem yazısında trailing text {#trailing-text-large-system-text}

Title, subtitle ve description sistem yazı boyutuyla birlikte büyür, satır da onlarla büyür.
`trailingText` bunların yanında tek satırdır; bu yüzden boyutunun en çok 1,3 katına kadar büyür.
Sınırı uygulamanın tamamı için
[`layout.barMaxFontSizeMultiplier`](/docs/theming/rott-config#layout) ile ya da tek bir satır için
değiştirin:

```tsx
<CommonItem title="Rent" trailingText={{ text: '$1,200.00', maxFontSizeMultiplier: 1.6 }} />
```

### Erişilebilirlik {#accessibility}

Satır, ekran okuyucular için tek bir elementtir. `onPress`'i ve `accessibilityLabel`'ı olan bir
`leftIcon` ya da `rightIcon`, o label ile adlandırılan bir accessibility action olarak satıra eklenir
(VoiceOver'ın Actions rotor'u, TalkBack'in actions menüsü); satırın basması default kalır. Devre dışı
satır hiçbirini sunmaz; `disabled` verilen bir ikon da sunulmaz. Aynı label'lı iki ikon bir kez
sunulur, soldaki. Seçilebilir satırın check box'ı ekran okuyuculardan gizlenir.

Development'ta `accessibilityLabel`'ı olmayan basılabilir bir ikon `[rott-ui] CommonItem:` uyarısı
yazar.

```tsx
<CommonItem
  title="Savings"
  leftIcon="user"
  rightIcon={{ name: 'information-circle', accessibilityLabel: 'Details', onPress: showDetails }}
  onPress={openAccount}
/>
```

## CommonItemGroup {#commonitemgroup}

CommonItem satırlarını separator'larla ve isteğe bağlı bir title ile gruplar. Ayarlar ekranları ve listeler için kullanın. `CommonItemContainer` gruplama için tasarlanmamıştır; aşağıya bakın.

- `title`: satırların üstünde gösterilir, RottProvider dili ile büyük harfe çevrilir.
- `inset`: grubu bir kart olarak çizer (beyaz arka plan, radius 12, 1pt `grey-100` border). Varsayılan `false`.
- Separator'lar yalnızca satırlar arasına çizilir; falsy children (`false`, `null`) atlanır, bu yüzden koşullu satırlar çalışır.
- Grup içindeki satırlar varsayılan olarak transparent arka plana sahiptir; grup (ya da ekran) arkadan görünür. Satıra açıkça verilen `backgroundColor` baskın gelir. Grup dışında varsayılan `grey-200` kalır.
- Grup, paylaşılan `CommonUiProps` değerlerini kabul eder. Margin ve layout/boyut prop'ları (`marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `marginVertical`, `marginHorizontal`, `flex`, `flexGrow`, `flexShrink`, `width`, `height`, `maxWidth`, `minWidth`, `maxHeight`, `minHeight`, `position`, `top`, `bottom`, `left`, `right`, `zIndex`, `absolute`, `relative`) tüm grubu (title ve kart) etkiler; diğer tüm paylaşılan prop'lar kartı stiller ve kart varsayılanlarını ezer. Grup `flex`, `flexGrow` veya sayısal bir `height` aldığında kart grubu doldurur (`flex: 1`).
- Separator'lar `neutral-alpha-200` rengini kullanır.
- Bir React fragment child'ı tek satır sayılır, bu yüzden içinde separator çizilmez; satırları doğrudan ya da bir array olarak verin.

### Düz Liste {#plain-list}

```tsx
import { CommonItem, CommonItemGroup } from '@tansuk/rott-ui';

<CommonItemGroup title="Account">
  <CommonItem title="Profile" leftIcon="user" showChevron onPress={() => {}} />
  <CommonItem title="Password" leftIcon="lock" showChevron onPress={() => {}} />
</CommonItemGroup>
```

### Inset Kart {#inset-card}

```tsx
<CommonItemGroup title="Preferences" inset>
  <CommonItem title="Notifications" leftIcon="notification" showChevron />
  <CommonItem title="Favorites" leftIcon="star" trailingText="12" showChevron />
</CommonItemGroup>
```

## CommonItemContainer {#commonitemcontainer}

CommonItem'ın içinde kullanılan tek satırlık wrapper. Birden çok satırı gruplamak için [CommonItemGroup](#commonitemgroup) kullanın.

## Props {#props}

### CommonItem Prop'ları {#commonitem-props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `title` | `string \| LabelProps \| ReactNode` | Öğe başlığı |
| `subTitle` | `string \| LabelProps \| ReactNode` | Alt başlık |
| `description` | `string \| LabelProps \| ReactNode` | Açıklama |
| `leftIcon` | `IconKeys \| IconProps \| ReactNode` | Sol ikon |
| `rightIcon` | `IconKeys \| IconProps \| ReactNode` | Sağ ikon |
| `badge` | `BadgeProps \| BadgeProps[]` | Tek bir badge ya da badge listesi |
| `badgePosition` | `'below' \| 'right'` | Badge'lerin yeri. Varsayılan `'below'` |
| `trailingText` | `string \| LabelProps` | Sağda, sağ ikondan önce gösterilen metin |
| `showChevron` | `boolean` | `rightIcon` yoksa sağ slota `chevron-right` çizer. Varsayılan `false` |
| `showSelected` | `boolean` | Seçimi gösterir |
| `selected` | `boolean` | Seçili state'i |
| `selectedPosition` | `'left' \| 'right'` | Seçim göstergesinin yeri; verilmezse gösterge çizilmez |
| `selectedIconType` | `'check' \| 'radio'` | Seçim ikonu |
| `onPress` | `(value?) => unknown` | Satıra basıldığında (ve kendi `onPress`'i olmayan bir ikona basıldığında) satırın `value`'su ile çağrılır; döndürdüğü değer yok sayılır |

### CommonItemGroup Prop'ları {#commonitemgroup-props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `children` | `ReactNode` | Grubun satırları; falsy children atlanır |
| `title` | `string` | Satırların üstünde büyük harfle gösterilen başlık |
| `inset` | `boolean` | Grubu border'lı beyaz bir kart olarak çizer. Varsayılan `false` |
| `testID` | `string` | Test tanımlayıcısı |

Paylaşılan `CommonUiProps` değerlerini de kabul eder.

## Örnekler {#examples}

### Ayarlar Listesi {#settings-list}

```tsx
<CommonItemGroup inset>
  <CommonItem
    title="Account"
    subTitle="Manage your account"
    leftIcon="user"
    showChevron
    onPress={() => navigation.navigate('Account')}
  />
  <CommonItem
    title="Privacy"
    subTitle="Privacy settings"
    leftIcon="lock"
    showChevron
    onPress={() => navigation.navigate('Privacy')}
  />
  <CommonItem
    title="Notifications"
    subTitle="Notification preferences"
    leftIcon="notification"
    showChevron
    onPress={() => navigation.navigate('Notifications')}
  />
</CommonItemGroup>
```

### Seçim Listesi {#selection-list}

```tsx
const [selected, setSelected] = useState('option1');

<CommonItemGroup>
  {options.map((option) => (
    <CommonItem
      key={option.id}
      title={option.title}
      subTitle={option.description}
      showSelected
      selected={selected === option.id}
      selectedIconType="radio"
      onPress={() => setSelected(option.id)}
    />
  ))}
</CommonItemGroup>
```
