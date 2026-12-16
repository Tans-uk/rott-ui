# Rottweiler identity: default theme and bundled assets

Status: colours (palette A), font pair and asset scope chosen by the maintainer on 2026-12-16. The semantic colours below are proposals.

## Why

Rott UI is named after a Rottweiler, but its defaults still come from an earlier app it grew out of: colours, logos, illustrations, campaign photos and a commercial typeface. None of it belongs in an open source package.

## Goals

1. No branding of the earlier app in the published package: logos, emblem, payment-network marks, cards, photos, illustrations, animation.
2. Default colours from the Rottweiler's coat.
3. The previous default font replaced by two Google fonts under the SIL Open Font License.
4. Apps can keep their current look by setting values in `rott.config.ts`.

Not goals: redesigning component layouts, dark mode, rebuilding the example app (separate plan), rewriting git history.

## Decisions

### Colours

| Token | Now | New |
|---|---|---|
| `primary` | `rgba(0, 169, 206, 1)` | `#A33C08` |
| `secondary` | `rgba(255, 199, 44, 1)` | `#EBA75E` |
| `grey-900` | `rgba(34, 63, 70, 1)` | `#1F1915` |
| `grey-800` | `rgba(61, 88, 94, 1)` | `#33291F` |
| `grey-200` | `rgba(161, 173, 175, 1)` | `#A2968A` |
| `grey-100` | `rgba(234, 239, 240, 1)` | `#F3EEE7` |
| `danger` | `rgba(246, 83, 83, 1)` | `#D11F3A` |
| `success` | `rgba(63, 182, 24, 1)` | `#1C8236` |
| `warning` | `rgba(255, 117, 24, 1)` | `#E0A100` |
| `info` | `rgba(63, 182, 210, 1)` | `#2870B5` |
| `mint` | `rgba(32, 150, 110, 1)` | `#187A5A` |
| `success-notification` | `rgba(72, 193, 181, 1)` | `#5CC98A` |
| `neutral-blue-soft` | `rgba(130, 222, 243, 1)` | `#F7D3A6` |
| `neutral-blue-alpha` | `rgba(99, 115, 129, 1)` | `#A2968A` |
| `seperator-grey-200` | `rgba(79, 100, 104, 1)` | `#5E5249` |
| `neutral-alpha-*` | base `34, 63, 70` | base `31, 25, 21`, same alphas |
| `neutral-shadow-300` | base `6, 14, 16` | base `16, 12, 9`, same alpha |
| `neutral-grey-alpha-200` | base `234, 239, 240` | base `243, 238, 231`, same alpha |

Tones (background, foreground, solid): `primary` `#F8E2D4` `#7A2C05` `#A33C08`; `warning` `#FDF1BF` `#634A00` `#856300`; `danger` `#FFE3E7` `#97122B` `#B8142F`; `success` and `info` unchanged.

Danger and warning move because the old red and orange are too close to rust.

Text on a solid variant must reach 4.5:1. White works on `primary`, `danger`, `success`, `info` and `mint`. `secondary` and `warning` need `grey-900`, which changes `textcolorFromVariant`; `info` moves from `grey-900` to white.

### Fonts

Public Sans for text, Bricolage Grotesque for display. Both cover Turkish.

`feat/theme-config-takes-effect` makes `themeConfig.fontFamilies` work, as a map keyed by the previous font's face names. Those keys are replaced by roles before anything is released:

| Role | Default |
|---|---|
| `light` | `PublicSans-Light` |
| `regular` | `PublicSans-Regular` |
| `medium` | `PublicSans-Medium` |
| `semiBold` | `PublicSans-SemiBold` |
| `bold` | `PublicSans-Bold` |
| `extraBold` | `PublicSans-ExtraBold` |
| `display` | `BricolageGrotesque-ExtraBold` |

Weights map 100-300 `light`, 400 `regular`, 500 `medium`, 600 and `normal` `semiBold`, 700 and `bold` `bold`, 800-900 `extraBold`. `normal` keeps its position relative to the other weights.

`display` is opt-in through `fontFamily`; no component switches to it by default, so layouts do not shift.

### Assets

- Delete every file under `src/assets/images`, the font files of the previous default font and `src/assets/animations`.
- Delete the five logo icons of the earlier app, and the icons `fast-icon`, `qr-menu`, `menu-money-transfer`, `Global`, `near-map`, `near-bulleted-list`. The last two duplicate `location-map` and `bulleted-list`.
- Add `rott-happy`, `rott-sad`, `rott-curious`, `rott-asleep` (sources in `assets/rott-illustrations/`).
- Component defaults: `List` empty state `rott-asleep`; `SelectInput` and its modal `rott-curious`; `AlertDialog` fallback `rott-curious`.
- Remove `isFastTransfer` from `ButtonGroup` and `ResultScreen`; `ButtonGroup` already takes `image`.

### Release

A breaking change, so a minor version: 0.18.0, together with `feat/theme-config-takes-effect`, which must be merged first and not published alone.

## Approaches considered

1. **Replace the defaults in one release (chosen).** One migration for apps. Larger diff, mostly snapshots.
2. **Ship the old look as an optional preset.** Easier upgrade, but the earlier app's identity stays in the package.
3. **Only delete marked logos.** Small, but leaves the photos, illustrations and typeface.
