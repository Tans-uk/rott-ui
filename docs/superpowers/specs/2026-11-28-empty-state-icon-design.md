# EmptyState: icon circle, actions, size — design (short)

Status: approved 2026-11-28 · Target: 0.14.0 (minor, additive) · Source: consumer feature request #2 · Builds on: theme tones (`resolveTone`, PR #30)

## Intent

Consumer apps build "tinted icon circle + title + description + one action" by hand for empty, error and
no-permission states (the reference consumer has five such components). `EmptyState` draws that layout itself,
with a compact variant for cards and lists, without changing today's image-based uses.

## Goals / non-goals / anti-goals

- Goals: icon circle tinted by a tone; any icon set usable and tinted; one primary action and one link action;
  the default and `inline` layouts; existing image mode unchanged.
- Non-goals: light/dark theming; illustrations inside the circle; more than two actions; new theme colour keys.
- Anti-goal: any visible change to `ResultScreen`, the `SelectInput` empty list or `AlertDialog`'s `emptyState`.

## Approaches

- **A. Extend `EmptyState` in place with internal sub-components (chosen).** Same component and API; new
  `EmptyStateIcon` / `EmptyStateActions` files in the feature folder; image mode keeps its code path.
- B. Separate component — duplicates title/description rendering; request asks for `EmptyState`. Rejected.
- C. Rewrite `EmptyState` first — touches the path three library components use, no gain here. Rejected.

## Decided (maintainer)

- Extending the shared size instead of redefining it keeps existing size='full'/'md' callers working (maintainer, 2026-11-29).
- `icon?: IconKeys | ((p: {color: string; size: number}) => ReactNode)`. A key renders Rott-UI `Icon` tinted with
  the tone foreground; a function is called with that colour and the icon size.
- Text colours: no new mechanism. Title/description keep today's defaults (white, the previous default font, `xl`/`lg`) and the
  existing object form (`title={{text, variant}}`) overrides per call.

## Decided (my calls, accepted in review of the playback)

- `tone?: TThemeTone`, default `'primary'`; circle background and icon colour from `resolveTone(tone, 'soft')`.
- `iconSize?: number` = circle diameter, default 72 (`full`) / 56 (`inline`); icon drawn at `round(iconSize * 0.4)`.
- `action?: {text: string; onPress: () => void; variant?: Variant; testID?: string}` → Rott-UI `Button` below the
  text; the button hugs its label (min width 171, max 280, height 48). `secondaryAction?: {text: string; onPress: () => void; testID?: string}` → text-only link below that.
- `size?: Size | 'inline'` extends the shared width preset: 'inline' = compact layout (smaller circle, smaller gaps,
  no vertical centring); every other value keeps its width meaning; the default layout is unchanged.
- `icon` with `name`: `icon` wins, one dev-only warning naming both, logged once per mounted component (`useEffect`), not per render. No `icon`: rendering is exactly as today.
- Description max width 280 in icon mode.
- Accessibility: circle hidden from screen readers; title/description are text; actions are buttons
  (`accessibilityRole="button"` on the link).
- Fix two existing bugs on the way: the title's `testID` falls back to `description.testID`; a React element passed as
  `title`/`description` is wrapped in a styled `Label` because elements are objects (use `isValidElement`).

## Tests

- Image mode: existing EmptyState, Result and SelectInput tests and snapshots pass unchanged.
- Icon key: circle colour = `resolveTone(tone).background`, icon tinted with `.foreground`, image not rendered.
- Icon function: called once with `{color: foreground, size: round(iconSize * 0.4)}`; its element rendered.
- `icon` + `name`: icon shown, one warning. Default tone `primary`; custom `iconSize`; `inline` circle 56.
- Actions: `action` renders a Button that calls `onPress`; `secondaryAction` renders a link that calls `onPress`;
  neither renders without its prop.
- Bug fixes: title `testID` default is `empty-state-title-test-id`; a React element title renders unwrapped.

## Docs

`docs/docs/components/empty-state.md` + TR mirror: icon circle (key and render-function examples), tones,
actions, sizes, props table.

## Left to the builder

Exact `inline` gaps and type sizes (keep them proportionate to `full`); link styling (use an existing Button
variant or `Label` with `onPress`, whichever already exists for link-looking actions).

## Risks

- The title/description object-form check changes from `typeof === 'object'` to "plain object, not element"; a
  consumer passing a React element today gets it unwrapped (unstyled by `Label`). First sign: a custom title loses
  the default white/xl styling — which it was never meant to get.

## Release notes (0.14.0)

- React elements passed as `title`/`description` now render as given, no longer wrapped in the default Label.
  ResultScreen title-only/description-only screens are slightly shorter (its spacer elements are gone), and
  element descriptions in ResultScreen lose their former 30pt bottom margin wrapper.
- `EmptyStateProps.size` accepts `'inline'`, so `EmptyStateProps` is no longer assignable to `CommonUiProps` in
  generic code.
- The action button sizes to its label (171-280pt wide, 48pt high) instead of a fixed 171pt.
