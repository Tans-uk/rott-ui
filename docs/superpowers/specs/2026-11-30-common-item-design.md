# CommonItem badge, trailing text, chevron and group — design (short)

Status: draft 2026-11-30 · Target: 0.14.0 (minor, additive) · Source: consumer feature request #6 · Builds on: Badge, Label, Separator, Item

## Intent

Most list rows in the reference consumer follow one shape: leading icon or avatar, title, meta, a badge or a value on
the right, and a chevron. `CommonItem` covers the left and middle but not the right side, so consumers hand-build rows
(`AccountCard`, `InventoryRowCard`). Grouped settings lists are also hand-built on every screen: a white, radius-12,
`overflowHidden` `Item` with `<Separator>` between rows and `backgroundColor="white"` repeated on each row.
This change gives `CommonItem` the right side and adds a `CommonItemGroup` for the card.

## Goals / non-goals / anti-goals

- Goals: badges (one or many; under the title or on the right), a trailing value, an opt-in chevron, a group with an
  optional title, an inset card look and separators between rows only.
- Non-goals: a `leading` prop (`leftIcon` already accepts any element, e.g. `<Avatar/>`; the consumer already passes
  lucide icons this way); swipe actions; section headers inside a group; separator indent.
- Anti-goal: any visible change to existing rows. No existing screen (consumer settings rows, SelectInput options)
  may gain a chevron, a background change or new spacing. Existing snapshots stay unchanged.

## Approaches

- **A. Extend `CommonItem` in place; new `CommonItemGroup` in `src/features/Common` with a context (chosen, maintainer).**
  Rows read "inside a group" from context, so rows inside fragments, maps or wrapper components still get the
  group background.
- B. Group rewrites direct children with `cloneElement`. No context, but rows nested in wrappers silently miss the
  background. Rejected.
- C. Separate feature folder for the group. Splits one concept across two folders. Rejected.

## Decided (maintainer)

- `showChevron?: boolean`, default **false** (opt-in). The request's "default true with `onPress`" would change every
  pressable row already shipped, including SelectInput's options.
- `badge?: BadgeProps | BadgeProps[]` with `badgePosition?: 'below' | 'right'` (default `'below'`). Below: a wrapping
  row under the last text line (title/subTitle/description). Right: before the trailing text and chevron.
- Rows inside a group default to a transparent background so the group's colour shows through; a row's explicit
  `backgroundColor` still wins. Outside a group the default stays `grey-200`.
- `CommonItemGroup` without `inset` is a plain list: rows edge to edge, separators between them, no card. `inset` adds
  the card.
- Build as approach A.
- Reuse, don't reinvent (standing rule): compose `Badge`, `Label`, `Icon`, `Item`, `Separator` through their existing
  props; follow the string-or-LabelProps pattern already used by `title`/`subTitle`.

## Decided (my calls, accepted in playback)

- Right side order, left to right: right badges → `trailingText` → `rightIcon` | chevron | right selection indicator.
- The chevron is the existing `rightIcon` slot with a default: with `showChevron` and no `rightIcon`, the slot renders
  `chevron-right` (variant `neutral-alpha-400`, 20pt). An explicit `rightIcon` wins. With a right-side selection indicator
  (`showSelected` + `selectedPosition='right'`) the chevron is not drawn.
- `trailingText?: string | LabelProps`: `Label`, default variant `grey-900`, fontSize `md`, fontWeight 600,
  `numberOfLines={1}`, `flexShrink={1}`; right badges and trailing text share one container capped at half the row (max width 50%, marginLeft 8). Title keeps `flex={1}` and truncates first.
- Badges are display-only (not pressable); 4pt gap; below badges sit 8pt under the text.
- `CommonItemGroupProps extends CommonUiProps`: `children`, `title?: string`, `inset?: boolean`, `testID?: string`.
- Title: `Label`, uppercase (`toLocaleUpperCase` with the RottProvider language), variant `grey-800`, fontSize `xs`,
  fontWeight 600, marginBottom 8, `accessibilityRole='header'`.
- Inset card: background `white`, borderRadius 12, borderWidth 1, borderColor `grey-100`, `overflowHidden`. The shared
  props passed to the group override these.
- Group wrapper: title and card sit in an outer `Item`; margin and layout props (`marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `marginVertical`, `marginHorizontal`, `flex`, `flexGrow`, `flexShrink`, `width`, `height`, `maxWidth`, `minWidth`, `maxHeight`, `minHeight`, `position`, `top`, `bottom`, `left`, `right`, `zIndex`, `absolute`, `relative`) go to the wrapper, every other prop stays on the card; the card gets `flex={1}` only when the wrapper received `flex`, `flexGrow` or a numeric `height`. The title
  keeps `accessibilityLabel` = the original string. Empty `trailingText` (`''` or `{text: ''}`) renders nothing.
- Separators: `Separator`, height 1, full width, variant `neutral-alpha-200`, between rows only. Falsy children (`null`,
  `false`, `undefined`) are skipped, so a conditional row never leaves a double or trailing separator.
- `CommonItemContainer` is unchanged; its docs (which call it a container for multiple rows) are corrected.

## Left to the builder

Context name and file; badge keys; how "inside a group" combines with `backgroundColor` defaults (must not change
rows outside a group).

## Tests

- No change outside a group: default background `grey-200`; no chevron with `onPress`; existing snapshots unchanged.
- Chevron: `showChevron` → `chevron-right` icon; explicit `rightIcon` wins; hidden with right selection indicator.
- Badge: single and array render; `badgePosition='right'` renders before trailing text; default below.
- Trailing text: string and LabelProps forms; one line.
- Group: title uppercased with the provider language and role header; N rows → N-1 separators; falsy children skipped;
  inset card styles; group props override; rows inside default transparent, explicit row background wins; rows nested
  in a wrapper component also transparent.

## Docs

`docs/docs/components/common.md` + TR mirror: new props, `CommonItemGroup` section with an inset settings example,
`leftIcon={<Avatar/>}` example, `CommonItemContainer` description corrected.

## Release notes (0.14.0)

- `CommonItem`: `badge`, `badgePosition`, `trailingText`, `showChevron`.
- New `CommonItemGroup`.
