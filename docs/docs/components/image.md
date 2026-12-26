---
sidebar_position: 3
title: Image
description: "Image displays pictures in React Native with theme integration, four bundled Rottweiler illustrations and your own files."
---

# Image

Image component for displaying images with theme integration.

## Basic Usage

```tsx
import { Image } from '@tansuk/rott-ui';

<Image 
  name="company-logo"
  width={100}
  height={100}
/>
```

`company-logo` is an image of your own, see [Custom Images](#custom-images-auto-discovery).

## Bundled Images {#bundled-images}

Rott UI bundles four illustrations of its Rottweiler. They are registered unless your `rott.config` is an [empty config](/docs/theming/rott-config#empty-config).

| Name | Default for |
|------|-------------|
| `rott-happy` | Nothing; for your own screens, for example a `ResultScreen` `state` |
| `rott-sad` | Nothing; for your own screens |
| `rott-curious` | Default empty state of `SelectInput` and `AlertDialog` |
| `rott-asleep` | Default empty state of `List` |

```tsx
<Image name="rott-happy" width={160} height={160} />
```

The package has no other images. If an app used one that is gone, see the [0.18.0 release notes](/docs/release-notes#0180).

## With Source

```tsx
<Image 
  source={require('./assets/photo.png')}
  width={200}
  height={200}
  resizeMode="cover"
/>
```

## Props

| Prop | Type | Description |
|------|------|-------------|
| `name` | `ImageTypes` | Theme image name, matched without regard to case. In development, a name with no registered image logs one warning per name: `no image is registered under "<name>"` |
| `source` | `ImageSourcePropType` | A `require()` result, a `{ uri }` object or an array of sources; overrides `name`. An http(s) `{ uri }` source without its own `cache` loads with `cache: 'reload'` |
| `width` | `number` | Image width |
| `height` | `number` | Image height |
| `resizeMode` | `'cover' \| 'contain' \| 'stretch'` | Resize mode |

Plus all React Native Image props.

## Examples

### Logo

```tsx
<Image name="company-logo" width={120} height={40} />
```

### Avatar

```tsx
<Image 
  source={{ uri: user.avatarUrl }}
  width={64}
  height={64}
  borderRadius={32}
/>
```

### Product Image

```tsx
<Image 
  source={{ uri: product.imageUrl }}
  style={{ width: '100%' }}
  height={200}
  resizeMode="cover"
  borderRadius={12}
/>
```

### Custom Images (Auto-Discovery)

With `withRottAssets` in your Metro config, images in `src/assets/images/` are automatically available by filename (without extension):

```tsx
// src/assets/images/my-logo.png → name="my-logo"
<Image name="my-logo" width={100} height={100} />
```

See [rott.config.ts - Asset Auto-Discovery](/docs/theming/rott-config#asset-auto-discovery).
