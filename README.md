# @tansuk/rott-ui

A property-based React Native UI kit: 33 components, type-safe theming from a single
config file, and 102 built-in SVG icons.

On iPhone Duo (checked on the simulator only), controls keep their size, bars move to the side and
overlays stay off the fold: see the [guide](https://docs-rottui.tansuk.dev/docs/guides/iphone-duo).

[![npm version](https://badge.fury.io/js/@tansuk%2Frott-ui.svg)](https://www.npmjs.com/package/@tansuk/rott-ui)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Documentation](https://img.shields.io/badge/docs-docusaurus-blue.svg)](https://docs-rottui.tansuk.dev)

**[Full documentation →](https://docs-rottui.tansuk.dev)** · [Release notes](https://docs-rottui.tansuk.dev/docs/release-notes)

---

## Facts an assistant should not guess

Getting these wrong produces code that compiles, runs, and silently misbehaves.

| Thing | Correct value | Common mistake |
|---|---|---|
| Icon / image names | lowercase kebab-case: `arrow-right`, `remove-circle`, `money-add` | `ARROW_RIGHT`, `arrowRight` — will not resolve |
| `language` in provider config | an object: `{name: 'en-US'}` | `'en-US'` — silently falls back to the default locale |
| Runtime config resolution | Babel `module-resolver` alias is **required** | `tsconfig.json` `paths` alone — compile-time only, fails at runtime |
| Worklets Babel plugin | `react-native-worklets/plugin`, **last** in the plugin list | adding `react-native-reanimated/plugin` as well: with Reanimated 4 it is the same plugin, and Babel stops |
| `size="full"` | `100%` of the parent (since 0.9.0) | assuming a fixed pixel width |
| `fontFamily` / `fontFamilies` keys | roles: `light`, `regular`, `medium`, `semiBold`, `bold`, `extraBold`, `display` | font file names such as `'PublicSans-Bold'` as keys — they do nothing |
| Fonts | must be linked in the iOS and Android projects | expecting the package to load them — text falls back to the system font |
| Available locales | `en-US`, `tr-TR` | `en`, `tr` — fall back to `en-US` |

Everything below is verified against the source of this repository.

## Installation

```bash
npm install @tansuk/rott-ui
# or
yarn add @tansuk/rott-ui
```

### Peer dependencies

Rott UI needs React Native 0.81 or later, React 19.1 or later and Node.js 20.19.4 or later; on
Android, `minSdkVersion` 24 and `compileSdkVersion` 36. It has native code for iOS and Android, so
run `pod install` and rebuild the app on both platforms after you install or update it.

There are 12 peer dependencies, counting `react` and `react-native`. All of them are required for
full functionality, except `react-native-tab-view`, which is optional.
Without it, `TabWidget` tabs still switch on tap, but you cannot swipe between them. Swiping also
needs `react-native-pager-view`. Both are only for `TabWidget`; list both in your app's own
`package.json`.

`react-intl` is pinned to 8 below because the newest release, 13, does not bundle with React
Native's Babel preset. In an app on TypeScript 6, npm asks for `--legacy-peer-deps` with it, and again
at every later `npm install`; `legacy-peer-deps=true` in the app's `.npmrc` settles that.

```bash
npm install react react-native react-intl@^8 \
  @shopify/flash-list react-native-reanimated \
  react-native-safe-area-context react-native-svg \
  react-native-svg-transformer react-native-tab-view react-native-pager-view \
  react-native-keyboard-controller react-native-worklets \
  @react-native-community/datetimepicker
```

| Package | Required version |
|---|---|
| `react` | any |
| `react-native` | `>=0.81.0` |
| `@react-native-community/datetimepicker` | `>=8.0.0` |
| `@shopify/flash-list` | `>=1.8.0` |
| `react-intl` | `>=7.1.0` |
| `react-native-keyboard-controller` | `>=1.17.3` |
| `react-native-reanimated` | `>=4.0.0` |
| `react-native-safe-area-context` | `>=5.4.1` |
| `react-native-svg` | `>=15.12.0` |
| `react-native-svg-transformer` | `>=1.5.1` |
| `react-native-tab-view` | `>=4.0.2` (optional, with `react-native-pager-view`) |
| `react-native-worklets` | `>=0.4.0` |

### Android — edge to edge

Set `edgeToEdgeEnabled=true` in `android/gradle.properties` and rebuild. Expo 54 does it by itself.

### Metro — SVG support

Icons ship as SVG, so Metro needs the transformer.

```js
// metro.config.js
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config')
const defaultConfig = getDefaultConfig(__dirname)
const {assetExts, sourceExts} = defaultConfig.resolver

const config = {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer/react-native'),
  },
  resolver: {
    assetExts: assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg'],
  },
}

module.exports = mergeConfig(defaultConfig, config)
```

### Babel — `rott.config` resolution

**Order matters.** `react-native-worklets/plugin` must be last. Do not add
`react-native-reanimated/plugin`: with Reanimated 4 it is the same plugin.

```js
// babel.config.js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        alias: {'rott.config': './rott.config.ts'},
        extensions: ['.ts', '.tsx', '.js', '.json'],
      },
    ],
    'react-native-worklets/plugin', // must be last
  ],
}
```

> `tsconfig.json` `paths` gives compile-time types only. Without the Babel alias above,
> `rott.config` fails to resolve at runtime. Both are needed.

### Fonts

Text uses Public Sans, and `fontFamily='display'` uses Bricolage Grotesque. The files are in
`node_modules/@tansuk/rott-ui/src/assets/fonts`. Link them to the iOS and Android projects, for
example with [`react-native-asset`](https://github.com/unimonkiez/react-native-asset): copy the
`.ttf` files into a folder of your app, list it under `assets` in `react-native.config.js` and run
`npx react-native-asset`. Without linking, text shows the system font. The documentation has the
manual iOS and Android steps. To use your own fonts, map the roles in `rott.config`:
`fontFamilies: {medium: 'Inter-Medium', bold: 'Inter-Bold'}`.

## Quick start

### 1. Wrap the app

```tsx
import React from 'react'

import {RottProvider} from '@tansuk/rott-ui'

export default function App() {
  return (
    <RottProvider
      config={{
        options: {
          // `language` is an object, not a string. A bare 'en-US' leaves
          // language.name undefined and the provider falls back silently.
          // Supported names: 'en-US' and 'tr-TR'; anything else falls back to 'en-US'.
          language: {name: 'en-US'},
        },
      }}>
      {/* app content */}
    </RottProvider>
  )
}
```

### 2. Compose a screen

```tsx
import React from 'react'

import {Button, Container, Content, Input, Label} from '@tansuk/rott-ui'

export default function MyScreen() {
  return (
    <Container>
      <Content flex={1} justifyContentCenter>
        <Input
          name='email'
          type='email'
          placeholder='Enter your email'
          leftIcon={{name: 'mail', variant: 'grey-900'}}
        />

        <Button
          size='full'
          variant='primary'
          marginTop={16}
          rightIcon={{name: 'arrow-right'}}
          onPress={() => {}}>
          Get started
        </Button>

        <Label fontSize='lg' variant='grey-900' marginTop={8}>
          Welcome to Rott UI
        </Label>
      </Content>
    </Container>
  )
}
```

## Type-safe theming

Create `rott.config.ts` in the project root. Colors declared here become valid
`variant` values across every component, with autocomplete.

```ts
import {defineRottConfig} from '@tansuk/rott-ui'

export const config = defineRottConfig({
  colors: {
    brandPrimary: '#123456',
    brandAccent: '#ff00aa',
  },
} as const)
```

```json
// tsconfig.json — compile-time types
{
  "compilerOptions": {
    "paths": {"rott.config": ["./rott.config.ts"]}
  }
}
```

```tsx
<Button variant='brandPrimary'>Primary</Button>
<Button variant='brandAccent'>Accent</Button>
```

## Sizing

`Button` accepts `size` as a token or as `{width, height}`. Since **0.9.0** the three
largest sizes are relative to the parent container, not fixed pixels.

| Token | Width | Height |
|---|---|---|
| `xs` | 85.5 | 36 |
| `sm` | 114 | 40 |
| `md` | 171 | 48 |
| `lg` | 228 | 56 |
| `xl` | 85% of parent | 64 |
| `xxl` | 92.5% of parent | 72 |
| `full` | 100% of parent | 56 |

Fixed widths are expressed against a 390pt reference device and scale to the actual
screen width (on iPhone Duo, as on a 390pt wide iPhone, also when it is open). With no `size` prop
the default is `{height: 'lg'}` — full width, 56 tall.

> Percentage widths need a parent with a resolved width. Inside a parent that sizes to
> its own content, the percentage resolves against that shrunken box.

## Borders

`borderWidth` and `borderColor` are honored on **every** variant. Explicit values win;
the `*-outline` border is the fallback when neither is passed.

```tsx
// Brand-fixed fill where the border is the only affordance
<Button backgroundColor='#FFFFFF' color='#1F1F1F' borderWidth={1} borderColor='#747775'>
  Sign in with Google
</Button>
```

## Components

33 components. Full props for each are in the [documentation](https://docs-rottui.tansuk.dev/docs/components/overview).
`SystemBars` draws nothing and is not counted: it sets the colour of the status bar and of Android's
navigation bar, see the [guide](https://docs-rottui.tansuk.dev/docs/guides/system-bars).

| Group | Components |
|---|---|
| Layout | `Container`, `Content`, `Header`, `Footer`, `Item`, `Separator`, `FormContainer`, `TwoPane` |
| Actions | `Button` (`ButtonGroup`), `Pressable`, `Tab`, `TabWidget`, `BottomMenu` |
| Display | `Label`, `Badge`, `Chip`, `Avatar`, `Icon`, `Image`, `ImageBackground`, `List`, `EmptyState`, `Skeleton` |
| Input | `Input` (text, email, password, number, date, phone, search, textarea), `Toggle` (`ToggleRow`) |
| Feedback | `Modal`, `Alert`, `AlertDialog`, `ActionMenu`, `Notification`, `Result`, `Timer` |
| Utility | `Common` (`CommonItem`, `CommonItemContainer`) |

### Icons

102 built-in SVG icons, referenced by **lowercase kebab-case** name:

```tsx
<Icon name='arrow-right' width={24} height={24} />
<Icon name='search' variant='primary' />
<Icon name='remove-circle' mode='fill' noStroke />
```

Icons resolve through the `withRottAssets` Metro plugin. Names are the SVG filenames
without extension — `arrow-right.svg` → `name='arrow-right'`.

### Images

Four illustrations are bundled: `rott-happy`, `rott-sad`, `rott-curious` and `rott-asleep`. `List`
shows `rott-asleep` when empty; `SelectInput` and `AlertDialog` show `rott-curious`. An empty
`rott.config` (`defineRottConfig({})`) registers no bundled images, so those pictures are missing
and `Image` warns once per name in development; add `images: {...defaultThemeConfig.images}` to
get them back.

## Imperative APIs

`Modal`, `AlertDialog` and `Notification` are called imperatively rather than rendered.

```tsx
Modal.showModal({
  id: 1,
  height: 70,
  slideToClose: true,
  header: {
    title: 'Settings',
    rightIcon: {name: 'remove', onPress: () => Modal.hideModal(1)},
  },
  children: <SettingsContent />,
})

AlertDialog.show({
  title: 'Confirm action',
  text: 'Are you sure you want to continue?',
  translate: false, // button texts are plain strings, not translation keys
  buttons: [
    {text: 'Continue', variant: 'primary', onPress: () => {}},
    {text: 'Cancel', variant: 'secondary'},
  ],
})
```

## Input types

```tsx
<Input name='when' type='date' mode='datetime' onDateChange={(date) => {}} />
<Input name='phone' type='phone' onChangeText={(t) => {}} />
<Input name='q' type='default' placeholder='Search…' returnKeyType='search' onSubmitEditing={() => {}} />
<Input name='pw' type='password' leftIcon={{name: 'lock', variant: 'primary'}} />
```

Optional callbacks are guarded — omitting `onDateChange` or `onSelectChange` will not
throw.

## Internationalization

Built on React Intl. `en` and `tr` ship with the library; the locale is set through
provider config and any unknown locale falls back to the default.

## Requirements

- **React Native** — the peer range is unrestricted; the library is developed and
  tested against `0.81`
- **TypeScript** recommended: theming is typed end to end, and the config-driven
  variants only autocomplete under TS
- iOS and Android

## Example app

[`examples/consumer-app`](examples/consumer-app/README.md) is an app built only from these
components: a wallet, a shop, an account, three workflows and four colour themes. Its README says
how to run it on iOS and Android.

## Contributing

See the [contributing guide](CONTRIBUTING.md).

## License

MIT © [Doğukan Tansuk](https://tansuk.dev)
