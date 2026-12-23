---
sidebar_position: 4
title: TabWidget
description: Tab navigation with an underline or segmented bar and optional swipeable content
---

# TabWidget

TabWidget provides a complete tab navigation system with swipeable tab content.

## Features

- 📱 Swipeable tabs (needs the optional `react-native-tab-view` and `react-native-pager-view`)
- 🎯 Multiple tab support
- 🎨 Customizable styling
- 🔒 Disable option
- 📏 Default index and controlled index
- 🎛️ Underline or segmented bar
- 📦 Works without `react-native-tab-view` (plain mode)

## Basic Usage

```tsx
import { TabWidget } from '@tansuk/rott-ui';

<TabWidget
  titles={['Tab 1', 'Tab 2', 'Tab 3']}
  tabs={[
    <Content><Label text="Content 1" /></Content>,
    <Content><Label text="Content 2" /></Content>,
    <Content><Label text="Content 3" /></Content>,
  ]}
/>
```

## With Default Index

```tsx
<TabWidget
  titles={['Home', 'Search', 'Profile']}
  defaultIndex={1} // Start on Search tab
  tabs={[
    <HomeScreen />,
    <SearchScreen />,
    <ProfileScreen />,
  ]}
/>
```

## Disable Swipe

```tsx
<TabWidget
  titles={['Tab 1', 'Tab 2']}
  swipeEnabled={false}
  tabs={[<Content1 />, <Content2 />]}
/>
```

## With Callback

```tsx
<TabWidget
  titles={['Overview', 'Details', 'Reviews']}
  onTabChange={(index) => console.log('Tab changed to:', index)}
  tabs={[
    <OverviewScreen />,
    <DetailsScreen />,
    <ReviewsScreen />,
  ]}
/>
```

## Installation

`react-native-tab-view` is an optional peer dependency. Install it, together with `react-native-pager-view`, only if you want swipeable pages:

```bash
yarn add react-native-tab-view react-native-pager-view
```

Without the package, `TabWidget` still works in **plain mode**: it renders the tab bar and then the selected tab. Plain mode is also used when you pass `pager={false}`, or `variant="segmented"` without `tabs`.

- Visited tabs stay mounted and are hidden while inactive, so a tab keeps its scroll position and input when you come back. A tab is mounted the first time it is selected.
- When `tabs` is given but the package is missing, a `__DEV__` warning is logged once per app session: `TabWidget: install react-native-tab-view (and react-native-pager-view) for swipeable pages. Falling back to plain tab switching.`
- Metro: `TabWidget` loads the package inside a `try/catch`. Metro bundles this without the package only when `transformer.allowOptionalDependencies` is `true`. `@react-native/metro-config` sets it to `true`, so apps on that config bundle fine. Expo's Metro config was not checked: if you use Expo and skip the package, make sure this flag is on, or install the package.

## Segmented Variant

`variant="segmented"` renders a track with a sliding indicator behind the selected segment.

```tsx
<TabWidget
  variant="segmented"
  titles={['Today', 'All', 'Pending (3)']}
  tabs={[<TodayList />, <AllList />, <PendingList />]}
/>
```

### Appearance and tone

`appearance` (`outline`, `soft`, `solid`) and `tone` control the indicator. They apply to the segmented variant only.

```tsx
<TabWidget variant="segmented" appearance="soft" tone="primary" titles={['Today', 'All']} />
<TabWidget variant="segmented" appearance="solid" tone="primary" titles={['Today', 'All']} />
```

- `outline`: a white indicator with a light shadow; a tone-coloured border for tones other than `neutral`. The shadow applies to `outline` only. On Android it is drawn with `boxShadow`, which React Native draws on Android 9 (API 28) and later, with the New Architecture; on older Android versions and on the old architecture the indicator is flat.
- `soft` and `solid`: the tone's soft or solid background, without border or shadow.

### Fit and many titles

With four titles or fewer the bar fills its width. `fit="equal"` (default) splits the width equally; `fit="content"` sizes each segment to its label and left-aligns them. With more than four titles the bar becomes a horizontal scroll and `fit` is ignored; the selected segment is scrolled into view when the index changes from outside (controlled `index` or a swipe), not after your own tap.

```tsx
<TabWidget fit="content" variant="segmented" titles={['Today', 'All', 'Pending (3)']} />
<TabWidget variant="segmented" titles={['Today', 'All', 'Pending', 'Done', 'Archived']} />
```

### Animation

`animationDuration` (default `200`, in ms) sets how long the indicator takes to slide; `0` turns the animation off. When the OS reduce motion setting is on, the indicator moves instantly whatever the duration.

```tsx
<TabWidget variant="segmented" animationDuration={400} titles={['Today', 'All']} />
```

## Controlled Index

Pass `index` and update it from `onTabChange` to own the selection. Without `index`, `defaultIndex` works as before (uncontrolled).

```tsx
const [index, setIndex] = useState(0);

<TabWidget
  variant="segmented"
  titles={['Today', 'All', 'Pending (3)']}
  index={index}
  onTabChange={setIndex}
/>
<Button onPress={() => setIndex(2)}>Jump to Pending</Button>
```

With a controlled `index`, a swipe that the parent ignores snaps back to the controlled value. Omit `tabs` to use the bar alone, for example as a filter for one list.

When `titles` shrinks below the selected index, the selection is clamped to the last tab. Without `index` (uncontrolled), the clamped value is kept and `onTabChange` is called once with it; with a controlled `index`, the clamp is display-only and the parent decides.

## Re-tap behaviour

In pager mode, tapping the already-selected tab of the underline bar still fires `onTabChange` (unchanged). The segmented bar and the plain underline bar do not fire it on a re-tap.

## Large system text {#large-system-text}

With a larger system text size the tab titles grow up to 1.3 times their size and no further, in the
segmented bar and in the pager's bars; the bars keep their height. The limit comes from
[`layout.barMaxFontSizeMultiplier`](/docs/theming/rott-config#layout) alone: there is no prop for
one `TabWidget`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `titles` | `string[]` | **Required** | Tab titles |
| `tabs` | `JSX.Element[]` | - | Tab content. Omit to render the bar alone |
| `defaultIndex` | `number` | `0` | Initial tab |
| `index` | `number` | - | Controlled selection. The parent owns it and updates it from `onTabChange` |
| `onTabChange` | `(index: number) => void` | - | Tab change callback |
| `swipeEnabled` | `boolean` | `true` | Enable swipe |
| `disabled` | `boolean` | `false` | Disable tabs |
| `backgroundColor` | `string` | - | Bar background (the track colour for `segmented`) |
| `variant` | `'underline' \| 'segmented'` | `'underline'` | Tab bar style |
| `pager` | `boolean` | `true` | Swipeable pages via `react-native-tab-view`, when the package is installed. `underline` uses the pager whenever `pager` is not `false`, with or without `tabs`; `segmented` uses it only with `tabs`. `false` gives plain mode |
| `appearance` | `'outline' \| 'soft' \| 'solid'` | `'outline'` | Segmented only |
| `tone` | `TThemeTone` | `'neutral'` | Segmented only |
| `fit` | `'equal' \| 'content'` | `'equal'` | Segmented only. Ignored with more than four titles |
| `animationDuration` | `number` (ms) | `200` | Duration of the indicator slide. `0` means no animation |

## Examples

### Product Details

```tsx
<TabWidget
  titles={['Overview', 'Specifications', 'Reviews']}
  tabs={[
    <Content paddingHorizontal={16}>
      <Label text="Product Overview" fontSize="lg" fontWeight="bold" />
      <Label text="Description..." marginTop={8} />
    </Content>,
    
    <Content paddingHorizontal={16}>
      <Label text="Specifications" fontSize="lg" fontWeight="bold" />
      <Label text="Size: Large" marginTop={8} />
      <Label text="Color: Blue" marginTop={4} />
    </Content>,
    
    <Content paddingHorizontal={16}>
      <Label text="Customer Reviews" fontSize="lg" fontWeight="bold" />
      {/* Reviews list */}
    </Content>,
  ]}
/>
```

### Settings Tabs

```tsx
<TabWidget
  titles={['Account', 'Privacy', 'Notifications']}
  onTabChange={(index) => trackTabView(index)}
  tabs={[
    <AccountSettings />,
    <PrivacySettings />,
    <NotificationSettings />,
  ]}
/>
```
