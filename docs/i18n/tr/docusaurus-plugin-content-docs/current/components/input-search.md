---
title: Search Input
description: "Default Rott UI input'u ile ikonlu, arama tuşlu ve temizle butonlu bir React Native arama alanı oluşturun."
---

# Search Input

Ayrı bir arama input tipi yoktur. Arama alanını `type='default'`, bir ikon ve klavyedeki arama tuşu ile oluşturun.

## Temel Kullanım {#basic-usage}

```tsx
<Input
  name='search'
  type='default'
  placeholder='Search...'
  returnKeyType='search'
  value={query}
  onChangeText={setQuery}
  onSubmitEditing={handleSearch}
/>
```

## İkon ile {#with-icon}

```tsx
<Input
  name='search'
  type='default'
  placeholder='Search products'
  leftIcon={{name: 'search', width: 20, height: 20, variant: 'grey-800'}}
/>
```

## Temizle Butonu ile {#with-a-clear-button}

```tsx
<Input
  name='search'
  type='default'
  placeholder='Search products'
  value={query}
  onChangeText={setQuery}
  rightIcon={query ? {name: 'remove-big', width: 16, height: 16, variant: 'grey-800', onPress: () => setQuery(''), accessibilityLabel: 'Clear'} : undefined}
/>
```

## Seçenek Listesinde Arama {#searching-a-list-of-options}

Kullanıcının sabit bir seçenek listesinde arama yapması için `searchable` ile bir [Select Input](/docs/components/input-select) kullanın.

## İlgili Sayfalar {#related}

- **[Input](/docs/components/input)**
- **[Select Input](/docs/components/input-select)**
