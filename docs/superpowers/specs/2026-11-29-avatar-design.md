# Avatar — design (short)

Status: draft 2026-11-29 · Target: 0.14.0 (minor, additive) · Source: consumer feature request #10 · Builds on: theme tones (`resolveTone`)

## Intent

Consumer apps draw person avatars by hand: a tinted circle with initials, or a photo. The reference consumer has
several hand-built copies (40pt and 44pt initials circles, an 88pt profile photo) and two initials helpers that
disagree ("Ayşe Nur Demir" → `AD` in one, `AN` in the other). `Avatar` gives one component with one initials rule.

## Goals / non-goals / anti-goals

- Goals: photo, initials or placeholder icon in a circle; fall back from a failed photo to initials; locale-correct
  initials; tone colours; optional ring (through the shared border props); preset and numeric sizes.
- Non-goals: press handling (wrap in `Pressable`), status dots, avatar groups/stacks, loading skeleton, image upload.
- Anti-goal: any change to existing components (EmptyState, Image, Badge).

## Approaches

- **A. Standalone `src/features/Avatar` feature (chosen, maintainer).** Same layout as Badge; reuses `resolveTone`,
  `Item`, `Icon`, `Label` and the library `Image` (with `onError`). Risk stays inside the new folder.
- B. Extract a shared tinted-circle part used by EmptyState's icon and Avatar. Removes ~20 duplicated lines but
  changes just-merged EmptyState code and couples the two. Rejected.

## Decided (maintainer)

- What it shows, first match wins: `source` photo → initials from `name` → `icon` (placeholder). A photo that fails
  to load falls back to initials (or the icon without a name).
- Initials: first letter of the first and the last word ("Ayşe Nur Demir" → `AD`); a one-word name gives one letter
  ("Ayşe" → `A`). Uppercased with the RottProvider language (`tr-TR`: "istanbul" → `İ`; `en-US`: "ian" → `I`).
- `size` extends the shared prop: a number is the diameter; preset names map to avatar diameters
  xs 24, sm 32, md 44 (default), lg 64, xl 88.
- `tone` is a theme tone (not a colour name), consistent with Badge and EmptyState.
- Build as approach A.
- Reuse, don't reinvent (2026-11-29): the element uses the same structure as the other elements and composes
  existing parts through their existing props; something new is added only when the library lacks it. So the ring is
  the shared `borderWidth` + `borderColor` props (no `ring` prop), sizing/scaling is `Item`'s, initials are a
  `String.prototype.toInitials` next to `toMaskName`, presets map through an `avatarSizeNormalizer` like Button's.

## Decided (my calls, accepted in playback)

- Props (all optional; extends `Omit<CommonUiProps, 'size'>`):
  `name?: string`, `source?: ImageSourcePropType`, `size?: Size | number`, `tone?: TThemeTone` (default `'primary'`),
  `icon?: IconKeys` (default `'user'`), `accessibilityLabel?: string`. The shared `backgroundColor`/`color` override the tone.
- Colours from `resolveTone(tone, 'soft')`: circle background `.background`, initials and icon `.foreground`.
- Initials and icon glyph at `round(diameter * 0.4)`; initials font the bold face of the previous default font.
- Blank or whitespace-only `name` counts as no name.
- Accessibility: one element, `accessibilityRole="image"`, label defaults to `name` (no label when there is no name);
  initials and icon hidden from the reader.
- Remaining presets: `xxl` → 120 (my call); `full` → 120 as well, since "full width" has no meaning for a circle.
- Sizes are passed raw to `Item`/`Image`/`Icon`/`Label`, which normalise them already; only the radius is normalised by
  hand (`Item` doesn't normalise radius).

## Left to the builder

How the failed-photo state
resets when `source` changes (it must reset); exact letter-spacing.

## Tests

- Initials: `AD`, one-word `A`, extra spaces ignored, `tr-TR` "istanbul" → `İ`, `en-US` "ian" → `I`, blank → icon.
- Order: `source` renders an Image; Image `onError` → initials; no name → `user` icon; custom `icon`.
- Size: presets map to the diameters above; a number is used as the diameter; default 44.
- Tone: default primary soft colours; custom/unknown tone falls back through `resolveTone`.
- Border: shared `borderWidth`/`borderColor` applied; theme colour name resolved.
- Accessibility: role image, label = name, explicit `accessibilityLabel` wins.

## Docs

`docs/docs/components/avatar.md` + TR mirror, and the sidebar entry.

## Release notes (0.14.0)

- New `Avatar` component.
