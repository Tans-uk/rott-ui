---
sidebar_position: 3
title: Tab
description: "Tab, seçim state'i, özelleştirilebilir style ve layout callback'leri sunan bir React Native tab butonudur."
---

# Tab

Tab, tab navigation sistemleri için bir buton component'idir.

## Özellikler {#features}

- 🎯 Seçim state'i
- 🎨 Özelleştirilebilir style
- 📏 Layout callback'leri
- ♿ Erişilebilirlik

## Temel Kullanım {#basic-usage}

```tsx
import { Tab } from '@tansuk/rott-ui';

<Tab
  title="Home"
  isSelected={selectedTab === 'home'}
  onPress={() => setSelectedTab('home')}
/>
```

## Birden Fazla Tab {#multiple-tabs}

```tsx
import { useState } from 'react';

function TabExample() {
  const [selected, setSelected] = useState('home');

  return (
    <Item row>
      <Tab
        title="Home"
        isSelected={selected === 'home'}
        onPress={() => setSelected('home')}
      />
      <Tab
        title="Search"
        isSelected={selected === 'search'}
        onPress={() => setSelected('search')}
      />
      <Tab
        title="Profile"
        isSelected={selected === 'profile'}
        onPress={() => setSelected('profile')}
      />
    </Item>
  );
}
```

## Başlık renkleri {#title-colours}

Default olarak seçili olmayan başlık `grey-100`, seçili olan `grey-900` renktedir ve arkalarına hiçbir şey çizilmez; bu yüzden tek bir zemin üzerinde ikisinden biri okunamaz. Tab'larınızın arkasındaki zeminde okunan renkleri seçmek için `titleVariant` ve `selectedTitleVariant` verin; ikisi de bir theme renk adı alır. [İçerik ile](#with-content) altındaki örnek bunları beyaz bir bar için verir ve seçili tab'a kendine ait koyu bir zemin verir; böylece seçimi yalnızca renk işaretlemez.

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `title` | `string` | Tab başlığı |
| `isSelected` | `boolean` | Seçim state'i |
| `onPress` | `() => void` | Basma handler'ı |
| `onLayout` | `(event) => void` | Layout callback'i |
| `titleVariant` | `Variant` | Seçili olmayan başlığın rengi. Default `grey-100` |
| `selectedTitleVariant` | `Variant` | Seçili başlığın rengi. Default `grey-900` |
| `width` | `number \| string` | Genişlik: bir sayı diğer boyutlar gibi ekrana göre ölçeklenir, bir yüzde olduğu gibi kullanılır. `width` ya da `size` verilmezse bir tab referans cihazda 159.5 genişliğindedir |
| `size` | `Size` | Parent'ın payı olarak genişlik, `xs` (%10) ile `full` (%100) arası; `width` onun üstünde kazanır |
| `borderRadius`, `borderTopStartRadius`, `borderTopEndRadius`, `borderBottomStartRadius`, `borderBottomEndRadius` | `number \| string` | Köşe yarıçapları, `Item`'daki gibi çizilir |

## TabWidget ile {#with-tabwidget}

Kaydırılabilir içerikli, eksiksiz bir tab navigation için [TabWidget](/docs/components/tab-widget) kullanın:

```tsx
import { TabWidget } from '@tansuk/rott-ui';

<TabWidget
  titles={['Home', 'Search', 'Profile']}
  tabs={[
    <HomeContent />,
    <SearchContent />,
    <ProfileContent />,
  ]}
/>
```

## Örnekler {#examples}

### Basit Tab'lar {#simple-tabs}

```tsx
const tabs = ['All', 'Active', 'Completed'];
const [activeTab, setActiveTab] = useState('All');

<Item row marginBottom={16}>
  {tabs.map((tab) => (
    <Tab
      key={tab}
      title={tab}
      isSelected={activeTab === tab}
      onPress={() => setActiveTab(tab)}
    />
  ))}
</Item>
```

### İçerik ile {#with-content}

```tsx
function TabScreen() {
  const [tab, setTab] = useState('overview');

  return (
    <>
      <Item row backgroundColor="white" paddingHorizontal={16}>
        {(['overview', 'details', 'reviews'] as const).map((name) => (
          <Tab
            key={name}
            title={name[0].toUpperCase() + name.slice(1)}
            width="33%"
            paddingVertical={8}
            borderRadius={20}
            // Seçili tab'ın kendi zemini var; onu yalnızca renk işaretlemiyor.
            backgroundColor={tab === name ? 'grey-800' : undefined}
            titleVariant="grey-800"
            selectedTitleVariant="white"
            isSelected={tab === name}
            onPress={() => setTab(name)}
          />
        ))}
      </Item>

      <Content flex={1}>
        {tab === 'overview' && <OverviewContent />}
        {tab === 'details' && <DetailsContent />}
        {tab === 'reviews' && <ReviewsContent />}
      </Content>
    </>
  );
}
```
