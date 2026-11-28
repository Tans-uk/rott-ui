# Content: layout props in scroll mode (issue #27) — design

Status: approved 2026-11-28 · Target: 0.12.1 (patch) · Closes: GitHub issue #27

## Intent

`<Content scrollEnabled gap={20}>` renders its children with no gap. In scroll mode
(`scrollEnabled` or `keyboardAvoidingView`) `Content` renders children inside a
`KeyboardAwareScrollView`, but every layout prop is applied to the outer `View`, whose only
child is the scroll view. The scroll view's `contentContainerStyle` is built only from
`scrollViewStyle` (`flexGrow: 1`, `paddingBottom`) and the consumer's `contentContainerStyle`.

The same root cause also drops `alignItems*`, `justifyContent*` and `row` in scroll mode, so the
issue's own repro (`alignItemsCenter justifyContentCenter gap={20}`) centers nothing.
Consumers currently work around it by wrapping children in an extra `Item`.

Goal: a scrolling `Content` lays out its children the same way a non-scrolling one does.

## Goals

- In scroll mode, `gap`, `alignItems*`, `justifyContent*` and `row` (as `flexDirection`) apply to
  the scroll view's content container.
- Non-scroll mode behaves exactly as today.

## Non-goals

- New props (`rowGap`, `columnGap`) — not part of `CommonUiProps` today; out of scope for a patch.
- Any change to padding, size, background, shadow or bottom-inset handling.

## Anti-goals

- A consumer-supplied `contentContainerStyle` must never be overridden by the new behavior.
- No extra wrapper view inside the scroll view.

## Approaches

1. **Route layout props to `contentContainerStyle` (chosen).** Build the layout part of the style
   once and apply it to the content container in scroll mode, to the outer `View` otherwise.
   Single source of truth, no extra node, `flexGrow: 1` keeps `justifyContent` meaningful when
   content is shorter than the screen.
2. **Only move `gap`.** Literal fix of the issue; leaves alignment broken in scroll mode, including
   the issue's own repro. Rejected by the maintainer.
3. **Wrap children in an inner `View` that carries the layout props.** Adds a node and needs
   `flexGrow` re-plumbed by hand to keep centering working. Rejected.

## Decided

- In scroll mode, the content container style is, in order (later wins):
  `scrollViewStyle` (`flexGrow: 1`, `paddingBottom`) → layout props (`gap`, `alignItems`,
  `justifyContent`, `flexDirection`) → consumer `contentContainerStyle`.
- In scroll mode, the outer `View` keeps size, padding, background, border radius, shadow and
  bottom inset, and does **not** carry `gap`, `alignItems`, `justifyContent` or a `row`
  `flexDirection` (it stays `column`). Reason (maintainer-approved call): `alignItemsCenter` on the
  outer column would shrink the scroll view to its content width.
- Docs: the Content page (EN `docs/docs/components/content.md` and the TR mirror) states that layout
  props apply to the scrolled children.
- Release: 0.12.1 patch, CHANGELOG entry, closes #27.

## Tests (Jest + Testing Library, `src/features/Content/__tests__/Content.test.tsx`)

- Scroll mode with `gap={20} alignItemsCenter justifyContentCenter`: the scroll view's
  `contentContainerStyle` contains `gap: 20`, `alignItems: 'center'`, `justifyContent: 'center'`.
- Scroll mode with `row`: content container has `flexDirection: 'row'`; outer view is `column`.
- Scroll mode: outer view style has no `gap` / `alignItems` / `justifyContent`.
- Scroll mode with consumer `contentContainerStyle={{gap: 4}}` plus `gap={20}`: `gap` is 4.
- Non-scroll mode: unchanged (existing tests and snapshots stay green; any snapshot diff limited to
  scroll-mode cases is expected and reviewed).
- `keyboardAvoidingView` alone follows the same scroll-mode path.

## Left to the builder

- How to split the style object (e.g. a separate `layoutStyle` entry in `ContentStyles`, or
  passing a flag to `commonUiStyleProperties`), as long as `commonUiStyleProperties` keeps its
  behavior for every other component.
- Whether `{...props}` on the outer `View` needs trimming (it only forwards non-style props today).

## Risk

- Consumers outside VetAsist who pass `gap`, `row`, `alignItems*` or `justifyContent*` on a scrolling `Content`
  today get no effect; after the fix those props start applying. VetAsist's main checkout has 67
  scrolling `Content` usages and none of them pass `gap`, `row`, `alignItems*` or `justifyContent*` (checked 2026-11-28). First sign if
  this bites someone: a scroll screen whose content suddenly centers or turns into a row after
  upgrading to 0.12.1.
