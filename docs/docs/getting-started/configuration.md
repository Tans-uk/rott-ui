---
sidebar_position: 3
title: Configuration
description: "Configure Rott UI with RottProvider in your React Native app: language, custom theme, notifications and device detection."
---

# Configuration

Learn how to configure Rott UI using the `RottProvider` component.

## RottProvider

The `RottProvider` component wraps your entire app and provides theme configuration, device detection, and internationalization support.

## Basic Setup

```tsx title="App.tsx"
import React from 'react';
import { RottProvider } from '@tansuk/rott-ui';
import YourApp from './YourApp';

export default function App() {
  return (
    <RottProvider>
      <YourApp />
    </RottProvider>
  );
}
```

## Configuration Options

### Language

Set the default language for your app:

```tsx
<RottProvider
  config={{
    options: {
      language: { name: 'en-US' }, // 'en-US' or 'tr-TR'
    },
  }}
>
  <YourApp />
</RottProvider>
```

### Custom Theme

Provide a custom theme configuration:

```tsx
import { RottProvider, defaultThemeConfig } from '@tansuk/rott-ui';

<RottProvider
  config={{
    ...defaultThemeConfig,
    colors: {
      ...defaultThemeConfig.colors,
      primary: '#FF0000',
      secondary: '#00FF00',
    },
  }}
>
  <YourApp />
</RottProvider>
```

The `config` you pass to `RottProvider` (`colors`, `icons`, `images`, `fontSizes`,
etc.) is merged into the active theme. If you also use [`rott.config.ts`](/docs/theming/rott-config),
**`rott.config.ts` is the primary source and wins on any key collision** — values
from `RottProvider config` supplement it but do not override keys already defined
there. For `colors`, `tones`, `fontFamilies`, `modal`, `layout` and `referenceDevice`, a `rott.config.ts`
value equal to the library default does not count as defined, so the provider's value wins over it;
see [Colours from RottProvider](/docs/theming/colors#colours-from-rottprovider).

:::tip
Pass a **stable** `config` reference — define it at module scope or memoize it
with `useMemo`. A new inline object on every render (e.g. `config={{ ... }}`
written directly in JSX) causes the theme to be recomputed on each render.
:::

### Notifications

`RottProvider` also sets up the toast system. The app stays interactive while a toast
is visible. To ignore touches until the last toast closes, opt in:

```tsx
<RottProvider blockTouchesWhileNotificationVisible>
  <App />
</RottProvider>
```

See [Notification](/docs/components/notification) for the API.

## Complete Configuration

```tsx
import React from 'react';
import { RottProvider, defaultThemeConfig } from '@tansuk/rott-ui';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './navigation/RootNavigator';

export default function App() {
  return (
    <RottProvider
      config={{
        ...defaultThemeConfig,
        options: {
          language: { name: 'en-US' },
        },
        colors: {
          ...defaultThemeConfig.colors,
          // Add custom colors
          brandPrimary: '#123456',
          brandSecondary: '#654321',
        },
        goBack: () => {
          // Custom navigation back handler
          console.log('Go back pressed');
        },
      }}
    >
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </RottProvider>
  );
}
```

## Config Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `options.language` | `Language` | `{ name: 'en-US' }` | App language: `'en-US'` or `'tr-TR'`. Any other name falls back to `'en-US'` |
| `colors` | `Record<string, string>` | `defaultThemeConfig.colors` | Color palette |
| `images` | `Record<string, ImageSource>` | `defaultThemeConfig.images` | Image assets; the defaults are the four [bundled images](/docs/components/image#bundled-images) |
| `icons` | `Record<string, ImageSource>` | `defaultThemeConfig.icons` | Icon assets |
| `fontSizes` | `Record<string, number>` | `defaultThemeConfig.fontSizes` | Font sizes |
| `fontFamilies` | `Record<string, string>` | Public Sans, and Bricolage Grotesque for `display` | [Your own fonts](/docs/theming/typography#custom-fonts), keyed by [role](/docs/theming/typography#font-roles) (`light`, `regular`, `medium`, `semiBold`, `bold`, `extraBold`, `display`) |
| `referenceDevice` | `{ width, height }` | `390` × `844` | [Screen size](/docs/theming/rott-config#reference-device) your values are written for |
| `goBack` | `() => void` | - | Custom back handler |

## Device Detection {#device-detection}

`useRottContext` tells you whether the screen has a cut-out. Rott UI reads this from the safe area
insets of the window, not from a list of models:

- **hasNotch**: on an iPhone, `true` with a notch or a Dynamic Island. On Android, `true` when the
  status bar or the top inset is higher than 24.
- **hasDynamicIsland**: `true` on an iPhone with a Dynamic Island. Always `false` on Android.

On an iPad and an iPhone Duo both are `false`. Once a flag is `true` it stays `true`.

`useRottContext` also gives `deviceInfo`, with `operatingSystemVersion` and `apiLevel` (`-1` on
iOS).

```tsx
import { useRottContext } from '@tansuk/rott-ui';

function MyComponent() {
  const { hasNotch, hasDynamicIsland, language } = useRottContext();
  
  return (
    <View>
      <Text>Has Notch: {hasNotch ? 'Yes' : 'No'}</Text>
      <Text>Has Dynamic Island: {hasDynamicIsland ? 'Yes' : 'No'}</Text>
      <Text>Language: {language.name}</Text>
    </View>
  );
}
```

## Next Steps

- **[Theming](/docs/theming/overview)** - Learn about the theming system
- **[rott.config.ts](/docs/theming/rott-config)** - Type-safe theme configuration
- **[Components](/docs/components/overview)** - Explore all components
