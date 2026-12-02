# Modal sheet: corner radius and handle options — design

Status: awaiting approval 2026-12-03 · Target: next minor (additive) · Source: consumer feature request #11

## Intent

The consumer app draws all 21 of its bottom sheets with React Native's own `Modal`, not with Rott-UI's. Its sheets:
- have a 16pt top radius;
- show a thin decorative handle (a 40×4 light pill) without drag-to-close;
- close on a backdrop tap.

Rott-UI's sheet cannot match this:
- **Radius:** a fixed 24 in four places (`ModalComponent`, `ModalContainer`).
- **Handle:** drawn only with `slideToClose`, and then as a full-width dark strip (`panResponderBackgroundColor`, default
  `grey-800`) with a 40×40 `line` icon that is also the drag area.

The goal is to let apps set the radius and show the handle they want, once for the whole app or per modal.

## Goals / non-goals / anti-goals

- **Goals:**
  - `sheetRadius`: the top corner radius of a non-fullScreen sheet.
  - `showHandle`: show or hide the handle, independent of `slideToClose`.
  - `handleVariant`: `'strip'` (today's look) or `'pill'` (thin pill).
  - App-wide defaults for `sheetRadius` and `handleVariant` in `rott.config`.
- **Non-goals:**
  - Changing `slideToClose`'s drag behaviour or thresholds.
  - Backdrop-tap behaviour; it already exists via `disableOutsideClick`.
  - Making `showHandle` an app-wide config value.
- **Anti-goals:** any visual or behavioural change for an app that passes none of the new props and has no `modal`
  section in `rott.config`. Existing snapshots stay unchanged.

## Approaches

- **A. Props plus a `rott.config` default (chosen, maintainer).** Each modal can override, and an app sets its design
  once.
- **B. Props only (rejected).** Smaller, but the consumer would repeat the same values on every sheet or write its own
  wrapper.
- **C. `rott.config` only (rejected).** One design decision, but no single modal could differ.

## Decisions

### Props (`ModalProps`)

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `sheetRadius` | `number` | `rott.config` `modal.sheetRadius`, else `24` | Top-left/right radius. In `fullScreen` the radius is 0 everywhere (container and header); the container's radius is part of its actual style, so header-less non-fullScreen sheets now show rounded top corners. |
| `showHandle` | `boolean` | `slideToClose` | Shows the handle. |
| `handleVariant` | `'strip' \| 'pill'` | `rott.config` `modal.handleVariant`, else `'strip'` | The handle's look. |

- **Precedence:** prop → `rott.config` → library default. A `rott.config` value equal to the built-in default is ignored, so a `RottProvider` `config.modal` value wins over it (same as tones).
- **Where the radius goes:** every place that uses 24 today, namely the content container (both `transparent`
  branches of `ModalContentContainer`), the header area, and the strip.

### `rott.config`

- `ThemeConfig` gains `modal?: {sheetRadius?: number; handleVariant?: 'strip' | 'pill'}`.
- It is merged like the other config sections: missing fields fall back to the library defaults. The defaults live
  in `defaultThemeConfig.modal = {sheetRadius: 24, handleVariant: 'strip'}`.
- `showHandle` is not in the config; it is per modal.

### Handle

- **`'strip'`:** exactly today's markup, same testID `slide-to-close-button-test-id`, and `panResponderBackgroundColor`
  still applies inside a header (default `grey-800`); on a header-less sheet the band is transparent unless it is passed explicitly.
- **`'pill'`:**
  - A band 24pt tall with a transparent background, so the sheet or header colour shows.
  - Centred inside it: a 40×4 pill, radius 2, colour `neutral-alpha-200`, 8pt from the top (my call).
  - The band uses the same testID as the strip.
  - With `slideToClose`, the drag handlers go on the band, with a `hitSlop` that extends the 24pt band where nothing overlaps (no 44pt guarantee: the Header sibling wins hit-testing; my call).
- **Visibility matrix:**

| `slideToClose` | `showHandle` | Result |
|---|---|---|
| off | unset / false | No handle (today). |
| off | true | Handle drawn, purely visual: no pan handlers. |
| on | unset / true | Handle drawn with drag (today, for `'strip'`). |
| on | false | Invisible band of the variant's height keeps the drag area; no icon or pill (maintainer). |

- `fullScreen` modals never draw a handle (as today).

### Accessibility

- The handle stays decorative, so neither variant is an accessibility element.

## Tests

Unit tests with Jest and Testing Library, next to the existing Modal tests.

- **No change:** the existing Modal snapshots pass unchanged.
- **Radius:**
  - `sheetRadius={16}` reaches the content container, the header area and the strip.
  - `fullScreen`: radius 0 everywhere (container style and header); no strip. Non-fullScreen: the container's flattened style carries the radius, with and without a header.
  - The config default applies, and the prop beats the config.
- **Visibility matrix:** all four rows.
  - The pill row with `slideToClose` off has no pan handlers.
  - The invisible band renders no icon or pill.
- **Pill:** dimensions and colour, a transparent band, `hitSlop` with `slideToClose`.
- **Config merge:**
  - A partial `modal` section keeps the other default.
  - No `modal` section gives `{24, 'strip'}`.
- **E2E:** none (maintainer rule).

## Docs and example

- **Docs:** `components/modal` (EN + TR) gets the three props, the visibility matrix, and the `rott.config` `modal`
  section. The theming or config docs page mentions the new section.
- **Example app:** a Modal scenario screen with:
  - the default sheet;
  - `sheetRadius={16}` with a `'pill'` handle and no drag;
  - a pill handle with `slideToClose`;
  - `slideToClose` with `showHandle={false}`.

## Left to the builder

- Where the precedence resolution lives (a small helper in `src/features/Modal/utils/` is my suggestion).
- The exact merge call site for `modal`: `RottProvider` or `theme.ts`, following how `tones` is merged.
