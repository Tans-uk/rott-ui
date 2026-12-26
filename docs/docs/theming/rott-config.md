---
sidebar_position: 4
title: rott.config.ts
description: "Use rott.config.ts for type-safe theming in React Native, with autocomplete for colors, tones and auto-discovered assets."
---

# rott.config.ts

The `rott.config.ts` file provides a Tailwind-style configuration system with full TypeScript autocomplete for your custom theme.

## Why rott.config.ts?

- ✅ **Type-safe**: Full TypeScript autocomplete
- ✅ **Centralized**: Single source of truth
- ✅ **Autocomplete**: Your custom colors appear in IDE
- ✅ **Compile-time**: Catch errors before runtime

## Setup

### Step 1: Create rott.config.ts

Create a `rott.config.ts` file in your project root:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  colors: {
    brandPrimary: '#123456',
    brandSecondary: '#654321',
    brandAccent: '#ff00aa',
    customButton: '#00ff00',
    customBackground: '#f5f5f5',
  },
} as const);
```

:::note
Import `defineRottConfig` from `@tansuk/rott-ui/config`, not the package root.
The root entry can re-enter mid-initialization (require cycle
`index → theme → require('rott.config') → index`); the dedicated `/config`
subpath avoids it.
:::

### Step 2: Add TypeScript Path Mapping

Add the path mapping to your `tsconfig.json` so the IDE can resolve the module:

```json title="tsconfig.json"
{
  "compilerOptions": {
    "paths": {
      "rott.config": ["./rott.config.ts"]
    }
  }
}
```

:::caution TypeScript paths are compile-time only
The `tsconfig.json` path mapping provides IDE autocomplete and type checking, but it does **not** work at runtime. Metro/Babel cannot resolve `rott.config` from `tsconfig.json` paths alone. You must also complete **Step 2b** below.
:::

### Step 2b: Add Babel Module Resolver (Runtime)

Install `babel-plugin-module-resolver` so Metro can resolve `rott.config` at bundle time:

```bash npm2yarn
npm install babel-plugin-module-resolver --save-dev
```

Add the alias to your `babel.config.js`:

```js title="babel.config.js"
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        alias: {
          'rott.config': './rott.config.ts',
        },
        extensions: ['.ts', '.tsx', '.js', '.json'],
      },
    ],
    'react-native-reanimated/plugin', // Must be last!
  ],
};
```

:::warning Plugin Order
The `react-native-reanimated/plugin` must **always** be the last plugin. Place `module-resolver` and any other plugins before it. See [Installation - Babel Plugins](/docs/getting-started/installation#babel-module-resolver) for the full plugin order.
:::

### Step 3: Use Your Custom Theme

Now your custom colors have full autocomplete:

```tsx
import { Button, Label } from '@tansuk/rott-ui';

<Button variant="brandPrimary">Primary Button</Button>
<Button variant="brandSecondary">Secondary Button</Button>
<Button variant="customButton">Custom Button</Button>
<Label variant="brandAccent">Accent Text</Label>
```

## Configuration Options

### Colors

Define custom colors that extend the default palette:

```typescript
export const config = defineRottConfig({
  colors: {
    // Your brand colors
    brandPrimary: '#a33c08',
    brandSecondary: '#eba75e',
    brandAccent: '#1c8236',
    
    // Component-specific colors
    buttonPrimary: '#0098b8',
    buttonSecondary: '#f5bb00',
    
    // Semantic colors
    errorRed: '#d11f3a',
    successGreen: '#1c8236',
    warningOrange: '#e0a100',
    
    // Background colors
    backgroundLight: '#ffffff',
    backgroundDark: '#1a1a1a',
    
    // Text colors
    textPrimary: '#1f1915',
    textSecondary: '#a2968a',
  },
} as const);
```

### Images

Rott UI bundles four images: `rott-happy`, `rott-sad`, `rott-curious` and `rott-asleep` (see [Image](/docs/components/image#bundled-images)). Add your own to your theme:

```typescript
export const config = defineRottConfig({
  colors: { /* ... */ },
  images: {
    logo: require('./assets/logo.png'),
    background: require('./assets/background.png'),
    placeholder: require('./assets/placeholder.png'),
  },
} as const);
```

Then use them in components:

```tsx
<Image name="logo" width={100} height={100} />
<Header logo="logo" />
```

:::tip Zero-config alternative: Asset Auto-Discovery
Instead of manually defining images and icons, you can use **Asset Auto-Discovery**. Add the `withRottAssets()` wrapper to your Metro config and drop files into `src/assets/images/` or `src/assets/icons/svg/`. They are scanned automatically and available by filename (e.g. `my-logo.png` → `name="my-logo"`). See [Asset Auto-Discovery](#asset-auto-discovery) below.
:::

### Icons

Add custom SVG icons:

:::warning SVG Transformer Required
Custom SVG icons require `react-native-svg-transformer` to be installed and your Metro config to include the SVG setup. Without this, `require('./path/to/icon.svg')` will fail at runtime. See [Installation - SVG Icon Support](/docs/getting-started/installation#configure-svg-icon-support) for setup instructions.
:::

```typescript
export const config = defineRottConfig({
  colors: { /* ... */ },
  icons: {
    customIcon: require('./assets/icons/custom.svg'),
    brandIcon: require('./assets/icons/brand.svg'),
  },
} as const);
```

Use them like built-in icons:

```tsx
<Icon name="customIcon" width={24} height={24} />
<Button leftIcon={{ name: 'brandIcon', width: 20, height: 20 }}>
  Button with Custom Icon
</Button>
```

### Tones

A **tone** is a named set of four colour slots that components such as [Badge](/docs/components/badge) use. Nothing is static: you can change a colour value, repoint a slot or add your own tone.

Each slot holds a theme colour name or a literal colour. Literal colours can be hex (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`), `rgb()`/`rgba()`, `hsl()`/`hsla()` or `transparent`. Named CSS colours such as `red` are not treated as literals.

#### Default tones

| Tone | `background` | `foreground` | `solidBackground` | `solidForeground` |
|---|---|---|---|---|
| `neutral` | `grey-100` | `grey-900` | `grey-200` | `grey-900` |
| `primary`, `success`, `warning`, `danger`, `info` | `<tone>-100` | `<tone>-800` | `<tone>-700` | `white` |

`background` and `foreground` are used by the `soft` appearance, `solidBackground` and `solidForeground` by the `solid` appearance. Solid neutral uses `grey-200` with `grey-900` so it stays visible on the default dark screens. The default palette includes the `-100`, `-700` and `-800` colours for the five coloured tones.

#### Changing a colour value

Tones point at colour names, so changing a colour in `colors` changes every badge that uses it:

```typescript
export const config = defineRottConfig({
  colors: {
    'success-100': '#E6F7EC',
    'success-700': '#15803D',
    'success-800': '#14532D',
  },
} as const);
```

To change a tone's convention colour (for example `success-100`), set it in `rott.config` `colors`, or repoint the slot with `tones`. `RottProvider` `config.colors` can set it too, unless `rott.config` changes that colour itself; see [Colours from RottProvider](./colors.md#colours-from-rottprovider).

#### Repointing a slot

Use `tones` to point a slot of any tone at another colour. Slots you do not set keep their defaults:

```typescript
export const config = defineRottConfig({
  tones: {
    danger: { solidBackground: 'danger-800' },
  },
} as const);
```

#### Adding a custom tone

A new tone becomes a valid `tone` value and autocompletes in TypeScript:

```typescript
export const config = defineRottConfig({
  tones: {
    vip: {
      background: '#FFF7D6',
      foreground: '#7A5B00',
      solidBackground: 'secondary',
      solidForeground: 'black',
    },
  },
} as const);
```

```tsx
<Badge label="VIP" tone="vip" />
<Badge label="VIP" tone="vip" appearance="solid" />
```

A custom tone may set only some slots. Unset slots are filled from `neutral` without a warning. A custom tone should set both solid slots: an unset `solidForeground` falls back to neutral's dark text, which can be unreadable on a dark `solidBackground`.

`tone` accepts any string at the type level: built-in and `rott.config` tones autocomplete, and an unknown name renders as neutral with a dev warning.

Precedence per slot: built-in defaults, then `config.tones` passed to `RottProvider`, then `tones` in `rott.config` (`rott.config` wins).

#### Fallback rules

Tones are resolved at render time, so a badge never renders with a missing colour:

- A slot value that is neither a theme colour name nor a valid literal colour is treated as missing. Built-in tones fall back to Rott-UI's own colour for that slot, custom tones fall back to `neutral`. A missing colour that your app set itself (for example a typo such as `sucess-700`) logs one warning in development. A library default that your palette lacks (for example `white` or `<tone>-700`) falls back silently.
- An unknown tone renders as `neutral` and logs one warning in development.

:::note Your own `colors` replace the default palette
If your `rott.config` defines `colors`, the default palette is replaced, so keys such as `success-700` may be missing. Solid badges then use the fallback colour without a warning. To use your brand shade, define the `-700` colours or repoint `solidBackground` in `tones`.
:::

#### Resolving a tone in code

`resolveTone(tone, appearance)` is exported from the package root and returns `{ background, foreground }` as concrete colours, using the same rules as Badge:

```tsx
import { resolveTone } from '@tansuk/rott-ui';

const { background, foreground } = resolveTone('success', 'solid');
```

### Modal

The `modal` section sets app-wide defaults for [Modal](/docs/components/modal) sheets. Each field is overridden by the matching prop on a single modal.

```typescript title="rott.config.ts"
export const config = defineRottConfig({
  modal: {
    sheetRadius: 16,
    handleVariant: 'pill',
  },
});
```

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `sheetRadius` | `number` | `24` | Top corner radius of a bottom sheet. |
| `handleVariant` | `'strip' \| 'pill'` | `'strip'` | Look of the sheet handle. |

You can set one field and leave the other: a missing field keeps its default. `showHandle` is per modal and is not part of the config.

Precedence per field: library default, then `config.modal` passed to `RottProvider`, then `modal` in `rott.config` (`rott.config` wins). A `rott.config` value equal to the built-in default (`24` for `sheetRadius`, `'strip'` for `handleVariant`) is ignored, so a `RottProvider` `config.modal` value wins over it, the same as with tones. This keeps a config that spreads the defaults from blocking the values given to `RottProvider`.

### Layout

The `layout` section says where bars go on a device that reserves a strip at the side of the window for its own controls, as iPhone Duo does when it is closed, or open and held sideways. It also says how far the labels in bars grow with the system text size.

```typescript title="rott.config.ts"
export const config = defineRottConfig({
  layout: {
    sideBar: 'off',
  },
});
```

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `sideBar` | `'auto' \| 'off'` | `'auto'` | `'auto'`: a [Container](/docs/components/container#iphone-duo) moves the buttons of its `Header` and the items of its `BottomMenu` into the strip. `'off'`: bars stay horizontal, and the system's own vertical bar is turned off, so there is no strip at the side. |
| `barMaxFontSizeMultiplier` | `number` | `1.3` | How far a larger system text size (iOS Larger Text, Android Font size) enlarges the labels in places of fixed height: the title and subtitle of a [Header](/docs/components/header#large-system-text), the tab titles of a `TabWidget`, the item titles of a `BottomMenu` and the `trailingText` of a `CommonItem`. It works as React Native's `maxFontSizeMultiplier`: 1 or more is the limit, `0` removes it. In the side bar on iPhone Duo the limit is never above 2. |

`'off'` applies to the whole app, also to screens that do not use the library, and needs an app whose native code was rebuilt. Without the rebuild the bars are horizontal and the strip is still there, kept free by the Container. See [Turn the side bar off](/docs/guides/iphone-duo#turn-the-side-bar-off).

It changes nothing on other devices. Precedence is the same as for `modal`: library default, then `config.layout` passed to `RottProvider`, then `layout` in `rott.config` (`rott.config` wins). A `rott.config` value equal to the default (`'auto'`) is ignored, so it does not block a `RottProvider` value.

## Asset Auto-Discovery

Asset Auto-Discovery lets you use images and icons **without manually defining them** in `rott.config.ts`. Add files to the correct folders and they are automatically registered.

### Setup

1. Add the `withRottAssets()` wrapper to your Metro config:

```js title="metro.config.js"
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config')
const { withRottAssets } = require('@tansuk/rott-ui/metro')

const defaultConfig = getDefaultConfig(__dirname)
const config = {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: defaultConfig.resolver.assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...defaultConfig.resolver.sourceExts, 'svg'],
  },
}

module.exports = withRottAssets(mergeConfig(defaultConfig, config), {
  projectRoot: __dirname,
})
```

2. Add images to `src/assets/images/` (`.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`)
3. Add icons to `src/assets/icons/svg/` (`.svg`)
4. Restart Metro (`npx react-native start --reset-cache`)

### Usage

Use assets by **filename without extension**:

```tsx
<Image name="my-logo" />
<Icon name="arrow-right" />
```

### TypeScript Autocomplete

The wrapper generates `.rott/consumer-assets.d.ts` for autocomplete. Add it to your `tsconfig.json`:

```json
{
  "include": ["**/*.ts", "**/*.tsx", ".rott/**/*.d.ts"]
}
```

Restart the TypeScript server (`Cmd+Shift+P` → "TypeScript: Restart TS Server") after adding assets.

### Default Directories

| Type   | Path                      |
| ------ | ------------------------- |
| Images | `src/assets/images/`      |
| Icons  | `src/assets/icons/svg/`   |

Override via options: `withRottAssets(config, { imagesDir: 'assets/img', iconsDir: 'assets/ico' })`

### Retina Variants

`@2x` and `@3x` variants (e.g. `logo@2x.png`) are skipped; only the base file is registered.

---

## Empty Config

You can use an **empty config** when you want only consumer-scanned assets (no library defaults):

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({} as const);
```

With empty config:

- **Images & Icons**: Only assets from your `src/assets/` scan (no default library assets, so no bundled images either)
- **Colors, fonts, etc.**: Default theme values are still used
- **Autocomplete**: Only your consumer asset names appear for `Image` and `Icon`

The empty states that Rott UI draws on its own use the bundled images `rott-asleep` (`List`) and `rott-curious` (`SelectInput` and `AlertDialog`). An empty config registers no bundled images, so those empty states show no picture, and in development `Image` logs one warning per missing name: `no image is registered under "rott-asleep"`. To get the pictures back, register the bundled images, or name an image or an icon of your own:

```typescript title="rott.config.ts"
import { defaultThemeConfig } from '@tansuk/rott-ui';
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  // The four bundled images: rott-happy, rott-sad, rott-curious, rott-asleep
  images: { ...defaultThemeConfig.images },
} as const);
```

```tsx
<List data={items} renderItem={renderItem} emptyState={{ name: 'my-empty-list' }} />
<List data={items} renderItem={renderItem} emptyState={{ icon: 'search', title: 'No items' }} />
```

An empty config is not the same as a missing one. If `rott.config` cannot be resolved at
runtime — the optional Metro or Babel step was skipped — the library falls back to its
defaults: the default images and icons plus your scanned assets.

Use `...defaultThemeConfig` when you want library defaults plus your custom assets:

```typescript
import { defaultThemeConfig } from '@tansuk/rott-ui';
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  ...defaultThemeConfig,
  colors: { brandPrimary: '#123456' },
} as const);
```

---

## Advanced Configuration

### Font Customization

Set the font sizes, and map the font roles to your own fonts. See [Custom Fonts](/docs/theming/typography#custom-fonts).

```typescript
export const config = defineRottConfig({
  colors: { /* ... */ },
  fontFamilies: {
    medium: 'YourFont-Medium',
    bold: 'YourFont-Bold',
  },
  fontSizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    xxl: 28,
    xxxl: 40,
  },
} as const);
```

### Reference Device

Sizes, margins and paddings are written for a reference device and scaled to the actual screen. The default is 390 × 844. Text sizes do not scale with it, except button text. On [iPhone Duo](/docs/guides/iphone-duo) the screen counts as 390 × 844 in every posture, so sizes do not change when the phone folds. Set it to the size your designs are drawn at:

```typescript
export const config = defineRottConfig({
  referenceDevice: {
    width: 375,
    height: 812,
  },
} as const);
```

You can also pass `referenceDevice` in the `RottProvider` config. Precedence per field is the same as for [Modal](#modal): default, then `RottProvider`, then `rott.config`.

## Complete Example

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  options: {
    language: { name: 'en-US' },
  },
  colors: {
    // Brand colors
    brandPrimary: '#a33c08',
    brandSecondary: '#eba75e',
    brandAccent: '#1c8236',
    
    // UI colors
    uiBackground: '#ffffff',
    uiSurface: '#f5f5f5',
    uiBorder: '#e0e0e0',
    
    // Text colors
    textPrimary: '#1f1915',
    textSecondary: '#a2968a',
    textDisabled: '#cccccc',
    
    // Semantic colors
    errorRed: '#d11f3a',
    successGreen: '#1c8236',
    warningOrange: '#e0a100',
    infoBlue: '#2870b5',
  },
  images: {
    logo: require('./assets/images/logo.png'),
    logoWhite: require('./assets/images/logo-white.png'),
    splash: require('./assets/images/splash.png'),
  },
  icons: {
    customHome: require('./assets/icons/home.svg'),
    customProfile: require('./assets/icons/profile.svg'),
  },
  fontFamilies: {
    medium: 'Inter-Medium',
    bold: 'Inter-Bold',
  },
  fontSizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 36,
  },
  goBack: () => {
    // Custom navigation logic
    console.log('Navigate back');
  },
} as const);
```

## TypeScript Benefits

With `rott.config.ts`, you get:

1. **Autocomplete**: Your custom color names appear in IDE
2. **Type Safety**: Catch typos at compile time
3. **Refactoring**: Rename colors safely across your app
4. **Documentation**: Self-documenting color palette

## Migration from Runtime Config

If you're currently using runtime configuration:

```tsx
// Old way (runtime)
<RottProvider
  config={{
    colors: { brandPrimary: '#123456' }
  }}
>
  <YourApp />
</RottProvider>
```

Migrate to:

```typescript
// New way (compile-time)
// rott.config.ts
export const config = defineRottConfig({
  colors: { brandPrimary: '#123456' },
} as const);

// App.tsx
<RottProvider>
  <YourApp />
</RottProvider>
```

## Next Steps

- **[Colors](/docs/theming/colors)** - Complete color system
- **[Typography](/docs/theming/typography)** - Font configuration
- **[Configuration](/docs/getting-started/configuration)** - RottProvider setup
