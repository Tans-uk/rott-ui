---
sidebar_position: 3
title: Tab
description: "Tab is a React Native button for tab navigation, with a selected state, custom styling and layout callbacks."
---

# Tab

Tab is a button component for tab navigation systems.

## Features

- 🎯 Selection state
- 🎨 Customizable styling
- 📏 Layout callbacks
- ♿ Accessibility

## Basic Usage

```tsx
import { Tab } from '@tansuk/rott-ui';

<Tab
  title="Home"
  isSelected={selectedTab === 'home'}
  onPress={() => setSelectedTab('home')}
/>
```

## Multiple Tabs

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

## Title colours

By default an unselected title is `grey-100` and the selected one `grey-900`, with nothing drawn behind them, so on a single ground one of the two cannot be read. Pass `titleVariant` and `selectedTitleVariant` to pick colours that read on the ground behind your tabs; both take a theme colour name. The example under [With Content](#with-content) sets them for a white bar and gives the selected tab a dark ground of its own, so the selection is not marked by colour alone.

## Props

| Prop | Type | Description |
|------|------|-------------|
| `title` | `string` | Tab title |
| `isSelected` | `boolean` | Selection state |
| `onPress` | `() => void` | Press handler |
| `onLayout` | `(event) => void` | Layout callback |
| `titleVariant` | `Variant` | Colour of an unselected title. Default `grey-100` |
| `selectedTitleVariant` | `Variant` | Colour of the selected title. Default `grey-900` |
| `width` | `number \| string` | Width: a number is scaled to the screen like other sizes, a percentage is used as it is. Without `width` or `size` a tab is 159.5 wide at the reference device |
| `size` | `Size` | Width as a share of the parent, from `xs` (10%) to `full` (100%); `width` wins over it |
| `borderRadius`, `borderTopStartRadius`, `borderTopEndRadius`, `borderBottomStartRadius`, `borderBottomEndRadius` | `number \| string` | Corner radii, drawn as on `Item` |

## With TabWidget

For complete tab navigation with swipeable content, use [TabWidget](/docs/components/tab-widget):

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

## Examples

### Simple Tabs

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

### With Content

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
            // The selected tab has a ground of its own, so colour is not all that marks it.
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
