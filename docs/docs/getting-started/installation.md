---
sidebar_position: 1
title: Installation
description: "Install Rott UI in a React Native or Expo project: peer dependencies, fonts, SVG icon support and Babel plugins."
---

# Installation

This guide will help you install Rott UI and all required dependencies in your React Native project.

## Prerequisites

Before installing Rott UI, make sure you have:

- **Node.js** 20.19.4 or higher
- **React Native** 0.81 or higher
- **React** 19.1 or higher
- A React Native project (using Expo or React Native CLI)

## Install Rott UI

Install the Rott UI package using your preferred package manager:

```bash npm2yarn
npm install @tansuk/rott-ui
```

## Install Peer Dependencies

Rott UI requires several peer dependencies for full functionality. Install them all at once:

```bash npm2yarn
npm install react react-native react-intl@^8 \
  @shopify/flash-list react-native-reanimated \
  react-native-safe-area-context react-native-svg \
  react-native-tab-view react-native-pager-view react-native-keyboard-controller \
  react-native-worklets @react-native-community/datetimepicker
```

`react-intl` is pinned to 8 because the newest release, 13, does not bundle with React Native's
Babel preset. In an app on TypeScript 6, npm asks for `--legacy-peer-deps` with it, and again at every
later `npm install`; `legacy-peer-deps=true` in the app's `.npmrc` settles that.

`react-native-tab-view` and `react-native-pager-view` are optional and only for swiping in a
[TabWidget](/docs/components/tab-widget). If you install them, list both in your app's own
`package.json`.

### Key Dependencies

| Package                                  | Purpose                          | Version  | Type                     |
| ---------------------------------------- | -------------------------------- | -------- | ------------------------ |
| `@shopify/flash-list`                    | High-performance lists           | ≥1.8.0   | peer                     |
| `react-native-reanimated`                | Smooth animations                | ≥4.0.0   | peer                     |
| `react-native-safe-area-context`         | Safe area handling               | ≥5.4.1   | peer                     |
| `react-native-svg`                       | SVG icon support                 | ≥15.12.0 | peer                     |
| `react-intl`                             | Internationalization             | ≥7.1.0   | peer                     |
| `@react-native-community/datetimepicker` | Date and time picker (DateInput) | ≥8.0.0   | peer                     |
| `react-native-svg-transformer`           | SVG → React component transform  | ≥1.5.1   | devDependency            |
| `babel-plugin-module-resolver`           | rott.config.ts runtime alias     | ≥5.0.0   | devDependency (optional) |

## Platform-Specific Setup

### iOS

After installing dependencies, install iOS pods:

```bash
cd ios && pod install && cd ..
```

Rott UI contains native code for iOS and Android, so reinstall pods and rebuild the app on both
platforms after you install or update it; a JavaScript update alone does not bring the code. The
native code supports the New Architecture only.

An app built with Xcode 27 has to do two things itself, with or without Rott UI:
[adopt the UIScene life cycle](/docs/guides/iphone-duo#adopt-the-uiscene-life-cycle) and
[raise old pod deployment targets](/docs/guides/iphone-duo#raise-old-pod-deployment-targets). Support
for [iPhone Duo](/docs/guides/iphone-duo) needs Xcode 27.1 or later.

### Android

Make sure your `android/build.gradle` has the following minimum SDK version:

```gradle
buildscript {
    ext {
        minSdkVersion = 24
        compileSdkVersion = 36
    }
}
```

The contacts button of the [phone field](/docs/components/input-phone#contacts-picker) needs no
permission, so add none to your `AndroidManifest.xml` for it.

#### Edge to edge {#edge-to-edge}

Rott UI needs the app to draw edge to edge. Set this line in `android/gradle.properties` and
rebuild the app. Expo 54 sets it by itself; the React Native 0.81 template has it set to `false`.

```properties title="android/gradle.properties"
edgeToEdgeEnabled=true
```

Without it the space beside the keyboard and at the bottom of the screen is measured wrong, and a
development build warns once. From React Native 0.86 on, Android 15 and later, which enforce it,
count as on: without the line a new emulator shows no warning, while your users on Android 14 and
below are not edge to edge.

With it on, the app also draws under the camera cut-out when the phone is turned, as Android 15 does
by itself; an app that turns sideways keeps the sides clear itself, with `left` and `right` from
`useSafeArea()`.

If the parent of your app's theme in `styles.xml` is a `Theme.EdgeToEdge…` one, which comes from
`react-native-edge-to-edge`, and you uninstall that package, put back the matching
`Theme.AppCompat…`, `Theme.MaterialComponents…` or `Theme.Material3…` theme, or the build fails.

With Expo, also take `react-native-edge-to-edge` out of `plugins` in `app.json` or `app.config.js`,
or `expo prebuild` fails once the package is gone. Then, if your `android` and `ios` folders are
generated, run `npx expo prebuild --clean`, which puts the theme back as well. `--clean` deletes
both folders and writes them anew: an app that keeps hand-made changes in them must not run it, and
changes the theme's parent by hand instead, as above.

The [System Bars guide](../guides/system-bars.md) shows how to colour the two bars.

#### Forward activity results {#forward-activity-results}

The contact picker gets its answer as an activity result. An app whose activity extends
`ReactActivity` needs nothing. If it overrides `onActivityResult`, call
`super.onActivityResult(requestCode, resultCode, data)` there; do not also forward to `reactHost`.
An activity that does **not** extend `ReactActivity` and hosts `ReactFragment` has to forward the
result itself, as below. Without this, a picked number is lost and no error shows.

```kotlin title="YourActivity.kt"
import android.content.Intent
import com.facebook.react.ReactApplication

override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
  super.onActivityResult(requestCode, resultCode, data)
  (application as ReactApplication).reactHost?.onActivityResult(this, requestCode, resultCode, data)
}
```

### Fonts

Rott UI uses Public Sans (and Bricolage Grotesque for `display` text). The font files are in `node_modules/@tansuk/rott-ui/src/assets/fonts`, and your app must link them on iOS and Android, or text shows the system font. See [Link the Fonts to Your App](/docs/theming/typography#link-the-fonts-to-your-app).

## Configure SVG Icon Support

Rott UI's built-in icons and custom SVG icons are loaded as React components. React Native does not support SVG imports out of the box, so you need to install `react-native-svg-transformer` and update your Metro configuration.

### Install react-native-svg-transformer

```bash npm2yarn
npm install react-native-svg-transformer --save-dev
```

### Update Metro Configuration

Create or update your `metro.config.js` to use the SVG transformer:

```js title="metro.config.js"
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config')
const {withRottAssets} = require('@tansuk/rott-ui/metro')

const defaultConfig = getDefaultConfig(__dirname)
const {assetExts, sourceExts} = defaultConfig.resolver

const config = {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg'],
  },
}

module.exports = withRottAssets(mergeConfig(defaultConfig, config), {
  projectRoot: __dirname,
})
```

:::tip Asset Auto-Discovery
The `withRottAssets()` wrapper enables **Asset Auto-Discovery**: images in `src/assets/images/` and icons in `src/assets/icons/svg/` are automatically scanned and available by filename. See [rott.config.ts - Asset Auto-Discovery](/docs/theming/rott-config#asset-auto-discovery).
:::

:::info Why is SVG transformer needed?
By default, Metro treats `.svg` files as static assets (like images). Moving `svg` from `assetExts` to `sourceExts` allows the SVG transformer to convert `.svg` files into React components at bundle time. Without this setup, any component that renders an SVG icon (Icon, Header, Input, Button with icons, etc.) will throw a render error.
:::

### Icon Colours {#icon-colours}

Rott UI's own icons need nothing more: the package ships the SVG transformer config (`.svgrrc`) its icons use, and the transformer reads it from the package before any config of your app, so `variant` and `color` colour them.

Your own icons in `src/assets/icons/svg/` follow `variant` and `color` only if your app has its own `.svgrrc` in the project root with the same two lines. Draw their fills in `#000` and their lines in `#999`:

```json title=".svgrrc"
{
  "replaceAttrValues": {
    "#000": "{props.fill}",
    "#999": "{props.stroke}"
  }
}
```

Your `.svgrrc` applies to your own SVGs only; Rott UI's icons always use the package's.

## Configure Babel Plugins

Add the required Babel plugins to your `babel.config.js`:

```js title="babel.config.js"
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-worklets/plugin', // Must be last!
  ],
}
```

:::warning Plugin Order
`react-native-worklets/plugin` must **always** be the **last item** in the plugins array. All other plugins (module-resolver, etc.) must come before it.

Do not add `react-native-reanimated/plugin` next to it: with Reanimated 4, the version Rott UI needs, it is the same plugin, and Babel stops with "Duplicate plugin/preset detected".
:::

### Optional: rott.config.ts Runtime Resolution {#babel-module-resolver}

If you are using [`rott.config.ts`](/docs/theming/rott-config) for type-safe theming, the `tsconfig.json` path mapping only works at compile time. For Metro/Babel to resolve the module at **runtime**, you also need `babel-plugin-module-resolver`:

```bash npm2yarn
npm install babel-plugin-module-resolver --save-dev
```

Then update your `babel.config.js`:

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
    'react-native-worklets/plugin', // Must be last!
  ],
}
```

:::tip
You can skip this step if you are not using `rott.config.ts`. A development build then warns at every
start that `'rott.config' could not be resolved at runtime`; you can ignore that warning. See the [rott.config.ts](/docs/theming/rott-config) page for full setup instructions.
:::

#### Expo (babel-preset-expo)

Under Expo, `babel-preset-expo` does **not** apply project babel plugins (including `module-resolver`) to files inside `node_modules`. The `require('rott.config')` compiled into `@tansuk/rott-ui` is therefore never rewritten and fails to resolve at runtime — rott-ui silently falls back to the default theme.

For Expo, resolve `rott.config` through Metro instead, in `metro.config.js`:

```js title="metro.config.js"
const path = require('path')

// ...your existing config setup...

const defaultResolveRequest = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'rott.config') {
    return {type: 'sourceFile', filePath: path.resolve(__dirname, 'rott.config.ts')}
  }
  return (defaultResolveRequest ?? context.resolveRequest)(context, moduleName, platform)
}
```

:::warning
If your custom theme is not being applied under Expo (colors render as the rott-ui defaults), this missing Metro `resolveRequest` is the usual cause. In development you will also see a `[rott-ui] 'rott.config' could not be resolved at runtime` warning. Built-in icons and images still render in that case; only your `rott.config` values are missing.
:::

## Verify Installation

Create a simple test file to verify everything is installed correctly:

```tsx title="App.tsx"
import React from 'react'

import {Button, RottProvider} from '@tansuk/rott-ui'

export default function App() {
  return (
    <RottProvider>
      <Button variant='primary' onPress={() => console.log('Works!')}>
        Test Button
      </Button>
    </RottProvider>
  )
}
```

## Next Steps

Now that Rott UI is installed, you're ready to:

1. **[Quick Start](/docs/getting-started/quick-start)** - Build your first screen
2. **[Components](/docs/components/overview)** - Explore all components

## Need Help?

- Check the [GitHub Issues](https://github.com/Tans-uk/rott-ui/issues)
- Join the [Discussions](https://github.com/Tans-uk/rott-ui/discussions)
