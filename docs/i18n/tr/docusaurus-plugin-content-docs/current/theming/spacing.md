---
sidebar_position: 5
title: Spacing
description: "Rott UI'ın responsive spacing sistemi: değerler 390 × 844 referans cihazdan ölçeklenir; margin, padding ve layout prop'ları."
---

# Spacing

Rott UI, cihaz boyutlarına göre otomatik olarak ölçeklenen responsive bir spacing sistemi sunar.

## Referans Cihaz {#reference-device}

Tüm spacing değerleri 390 × 844'lük bir referans cihaza (iPhone 12/13) göre hesaplanır. Başka bir cihaz kullanmak için [`referenceDevice`](/docs/theming/rott-config#reference-device) ayarlayın.

Spacing değerleri, tutarlı görsel oranları korumak için farklı cihazlarda otomatik olarak ölçeklenir.

## Ortak UI Prop'ları {#common-ui-props}

Tüm component'ler ortak spacing prop'larını destekler. `margin` ya da `padding` kısaltması yoktur; yatay ve dikey prop'ları verin.

### Margin'ler {#margins}

```tsx
<Button marginTop={16}>Top Margin</Button>
<Button marginBottom={24}>Bottom Margin</Button>
<Button marginLeft={8}>Left Margin</Button>
<Button marginRight={8}>Right Margin</Button>
<Button marginHorizontal={16}>Horizontal Margin</Button>
<Button marginVertical={24}>Vertical Margin</Button>
```

### Padding {#padding}

```tsx
<Content paddingTop={16}><Label text="Top Padding" /></Content>
<Content paddingBottom={24}><Label text="Bottom Padding" /></Content>
<Content paddingLeft={8}><Label text="Left Padding" /></Content>
<Content paddingRight={8}><Label text="Right Padding" /></Content>
<Content paddingHorizontal={16}><Label text="Horizontal Padding" /></Content>
<Content paddingVertical={24}><Label text="Vertical Padding" /></Content>
```

## Spacing Ölçeği {#spacing-scale}

Tutarlılık için önerilen spacing değerleri:

| Değer | Kullanım |
|-------|-------|
| 4 | Çok küçük spacing |
| 8 | Küçük spacing |
| 12 | Orta-küçük spacing |
| 16 | Orta spacing (default) |
| 24 | Büyük spacing |
| 32 | Çok büyük spacing |
| 48 | Bölüm spacing'i |
| 64 | Ana bölüm spacing'i |

## Responsive Utility'ler {#responsive-utilities}

### Yüzde Bazlı Boyutlandırma {#percentage-based-sizing}

`size`, genişliği parent'ın oranı olarak ayarlar: `xs` %10, `sm` %25, `md` %50, `lg` %75, `xl` %85, `xxl` %92,5, `full` %100. Başka bir yüzdeyi `width`'e verin; `height` ve `min*`/`max*` prop'ları da yüzde alır. Diğer string'ler yok sayılır. [Button](/docs/components/button#sizes)'ın kendi boyutları vardır.

```tsx
<Item size="md"><Label text="50% of the parent" /></Item>
<Item width="30%"><Label text="30% of the parent" /></Item>
```

### Piksel Normalizasyonu {#pixel-normalization}

Sayısal boyut, margin ve padding prop'ları sizin için cihaza göre ölçeklenir. `style` içindeki değerler verildiği gibi kullanılır:

```tsx
<Item width={200} height={100} />             // ölçeklenir
<Item style={{ width: 200, height: 100 }} />  // ölçeklenmez
```

## Layout Prop'ları {#layout-props}

### Flex {#flex}

```tsx
<Content flex={1}><Label text="Takes available space" /></Content>
<Item flex={2}><Label text="Takes 2x space" /></Item>
```

### Boyutlar {#dimensions}

```tsx
<Item width={200} height={100}><Label text="Fixed size" /></Item>
<Item size="full" height={50}><Label text="Full width" /></Item>
```

### Hizalama {#alignment}

```tsx
<Content alignItemsCenter><Label text="Center items" /></Content>
<Content justifyContentCenter><Label text="Center content" /></Content>
<Content justifyContentSpaceBetween><Label text="Space between" /></Content>
```

## Spacing Pattern'leri {#spacing-patterns}

### Form Spacing'i {#form-spacing}

```tsx
<Content paddingHorizontal={24}>
  <Input name="email" type="email" marginBottom={16} />
  <Input name="password" type="password" marginBottom={24} />
  <Button size="full" marginTop={8}>Submit</Button>
</Content>
```

### Kart Spacing'i {#card-spacing}

```tsx
<Item 
  paddingHorizontal={16}
  paddingVertical={16}
  marginHorizontal={16} 
  marginVertical={8}
  borderRadius={12}
>
  <Label text="Card Title" marginBottom={8} />
  <Label text="Card content" fontSize="sm" />
</Item>
```

### Liste Öğesi Spacing'i {#list-item-spacing}

```tsx
<Item 
  paddingHorizontal={16} 
  paddingVertical={12}
  marginBottom={1}
>
  <Label text="List Item" />
</Item>
```

## Border Radius {#border-radius}

```tsx
<Item borderRadius={4}><Label text="Small radius" /></Item>
<Item borderRadius={8}><Label text="Medium radius" /></Item>
<Item borderRadius={12}><Label text="Large radius" /></Item>
<Item borderRadius={24}><Label text="Extra large radius" /></Item>
<Item borderRadius={999}><Label text="Pill shape" /></Item>
```

## En İyi Uygulamalar {#best-practices}

### Yapılması Gerekenler ✅ {#dos-}

- Spacing için 4'ün veya 8'in katlarını kullanın
- Uygulamanızın genelinde spacing konusunda tutarlı olun
- Öngörülebilir layout'lar için spacing ölçeğini kullanın
- Farklı ekran boyutlarında test edin

### Yapılmaması Gerekenler ❌ {#donts-}

- Rastgele spacing değerleri kullanmayın
- Farklı spacing sistemlerini karıştırmayın
- Responsive gereksinimleri göz ardı etmeyin
- Negatif margin'leri aşırı kullanmayın

## Erişilebilirlik {#accessibility}

- Minimum dokunma alanı: 44x44 point
- Etkileşimli öğeler arasında yeterli spacing
- Spacing ile net görsel gruplama
- Öngörülebilir navigation için tutarlı spacing

## Sonraki Adımlar {#next-steps}

- **[Renkler](/docs/theming/colors)** - Renk sistemi
- **[Tipografi](/docs/theming/typography)** - Font config'i
- **[rott.config.ts](/docs/theming/rott-config)** - Özel config
