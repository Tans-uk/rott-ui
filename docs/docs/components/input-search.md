---
title: Search Input
description: "Build a React Native search field from the default Rott UI input, with a search icon, search return key and clear button."
---

# Search Input

There is no separate search input type. Build a search field from `type='default'` with an icon and the search return key.

## Basic Usage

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

## With Icon

```tsx
<Input
  name='search'
  type='default'
  placeholder='Search products'
  leftIcon={{name: 'search', width: 20, height: 20, variant: 'grey-800'}}
/>
```

## With a Clear Button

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

## Searching a List of Options

To let the user search a fixed list of options, use a [Select Input](/docs/components/input-select) with `searchable`.

## Related

- **[Input](/docs/components/input)**
- **[Select Input](/docs/components/input-select)**
