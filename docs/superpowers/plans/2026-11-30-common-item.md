# CommonItem Badge, Trailing Text, Chevron and Group Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give `CommonItem` a right side (badges, trailing value, opt-in chevron) and add a `CommonItemGroup` that draws an optional title, an optional inset card and separators between rows, without changing any existing row.

**Architecture:** `CommonItem` is extended in place and composes `Badge`, `Label` and its existing `rightIcon` slot. `CommonItemGroup` lives next to it in `src/features/Common`, is built from `Item`, `Label` and `Separator`, and tells its rows "inside a group" through a small React context so they default to a transparent background.

**Tech Stack:** React Native, TypeScript, Jest + @testing-library/react-native, Docusaurus (EN + TR).

**Spec:** `docs/superpowers/specs/2026-11-30-common-item-design.md`

## Rule: reuse, don't reinvent (maintainer)

| Need | Existing part to use | New? |
| --- | --- | --- |
| Badges | `Badge` with `BadgeProps` as given (display-only) | — |
| Trailing value | `Label`, same string-or-`LabelProps` handling as `title`/`subTitle` | — |
| Chevron | the existing `rightIcon` slot with a default `{name: 'chevron-right', variant: 'neutral-alpha-400', width: 20, height: 20}` | — |
| Group card, title, separators | `Item` (shared props), `Label`, `Separator` | — |
| Uppercase title | `toLocaleUpperCase(useRottContext().language.name)` | — |
| Skipping falsy children | `React.Children.toArray` | — |
| "Inside a group" signal | `CommonItemGroupContext` (boolean, default `false`) | new (internal, not exported) |

## Global Constraints

- New `CommonItemProps`: `badge?: BadgeProps | BadgeProps[]`, `badgePosition?: 'below' | 'right'` (default `'below'`), `trailingText?: string | LabelProps`, `showChevron?: boolean` (default `false`). No `leading` prop.
- Right side order, left to right: right badges → `trailingText` → `rightIcon` | chevron | right selection indicator.
- Chevron: with `showChevron` and no `rightIcon`, the right slot renders `chevron-right`, variant `neutral-alpha-400`, 20pt. Explicit `rightIcon` wins. Not drawn when `showSelected && selectedPosition === 'right'`.
- `trailingText` Label defaults: variant `grey-900`, fontSize `md`, fontWeight 600, `numberOfLines={1}`, `flexShrink={1}`; right badges and trailing text share one container capped at half the row (max width 50%, marginLeft 8); LabelProps override. testID `trailing-text-test-id`.
- Badges: 4pt gap; below badges in a wrapping row 8pt under the last text line (testID `badges-below-test-id`); right badges in a row before trailing text, marginLeft 8 (testID `badges-right-test-id`).
- Row background: `backgroundColor ?? (inGroup ? 'transparent' : 'grey-200')`. Outside a group behaviour is unchanged.
- `CommonItemGroupProps extends CommonUiProps`: `children: ReactNode`, `title?: string`, `inset?: boolean` (default `false`), `testID?: string`.
- Group title: `Label`, uppercased with the provider language, variant `grey-800`, fontSize `xs`, fontWeight 600, marginBottom 8, `accessibilityRole='header'`, testID `common-item-group-title-test-id`.
- Inset card: background `white`, borderRadius 12, borderWidth 1, borderColor `grey-100`, `overflowHidden`; props passed to the group override these. Without `inset`: no background, radius or border.
- Group wrapper: title and card sit in an outer `Item`; margin and layout props (`marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `marginVertical`, `marginHorizontal`, `flex`, `flexGrow`, `flexShrink`, `width`, `height`, `maxWidth`, `minWidth`, `maxHeight`, `minHeight`, `position`, `top`, `bottom`, `left`, `right`, `zIndex`, `absolute`, `relative`) go to the wrapper, all other props stay on the card (the card gets `flex={1}` only when the wrapper received `flex`, `flexGrow` or a numeric `height`); the title gets `accessibilityLabel` = the original string. Empty `trailingText` renders nothing.
- Separators: `Separator` height 1, full width, variant `neutral-alpha-200`, between rows only (N rows → N-1), testID `common-item-group-separator-test-id`. Falsy children are skipped.
- `CommonItemContainer` code unchanged.
- No visible change to existing rows: existing snapshots unchanged (never `-u` existing snapshots); SelectInput options unchanged. No new dependencies.
- Repo content English (TR docs mirror excepted, technical terms in English); English conventional commits; no AI attribution.
- Gates: `yarn test`, `yarn test:flashlist-v1`, `yarn typecheck`, `yarn lint` (0 errors); `cd docs && npm run build` for the docs task.

## Review Focus

1. Tapping the chevron must call `onPress(value)` — the right slot's fallback today calls `onPress()` without `value`. Ruling: the left and right slot fallbacks pass `value` (a fix; callers that ignored the argument see no change). Pinned in Task 1.
2. A row wrapped in a custom component or a fragment inside a group must still default to transparent. Pinned in Task 1.
3. `{cond && <CommonItem/>}` children that are `false` must not leave a double or trailing separator. Pinned in Task 1.
4. A very long title with `trailingText` and right badges must truncate the title, not push the trailing text off screen (title `flex={1}`, trailing `flex={0}`, one line). Checked on the simulator by the controller.
5. An empty `badge` array renders no badge row (no stray 8pt gap). Pinned in Task 1.

---

### Task 1: CommonItem right side and CommonItemGroup

**Files:**
- Create: `src/features/Common/components/CommonItemGroup.tsx`, `src/features/Common/contexts/{CommonItemGroupContext.ts,index.ts}`, `src/features/Common/models/commonItemGroupProps.ts`
- Modify: `src/features/Common/components/CommonItem.tsx`, `src/features/Common/components/index.ts`, `src/features/Common/models/{commonItemProps.ts,index.ts}`
- Test: `src/features/Common/__tests__/CommonItem.test.tsx` (new cases appended), `src/features/Common/__tests__/CommonItemGroup.test.tsx`

**Interfaces:**
- Produces: `CommonItemGroup: FC<CommonItemGroupProps>`, `CommonItemGroupProps` (package exports); new `CommonItemProps` fields above. `CommonItemGroupContext` is internal (not exported from `src/features/Common/index.ts`).

- [ ] **Step 1: Write failing tests** (`render` from `src/__tests__/utils/testUtils`)
  - `CommonItem.test.tsx`:
    - `keeps grey-200 and no chevron outside a group` — `onPress` set, no `showChevron` → background `grey-200`, no `right-icon-test-id`.
    - `shows a chevron when asked` — `showChevron` → right slot Icon `name='chevron-right'`; with `rightIcon='plus'` → `plus`; with `showSelected selectedPosition='right'` → no `right-icon-test-id`.
    - `chevron press passes value` — `showChevron value={7} onPress={fn}`, press `right-icon-test-id` → `fn` called with `7`.
    - `renders trailing text` — `'₺120'` and `{text: '₺120', variant: 'success'}` → `trailing-text-test-id` text `₺120`, `numberOfLines` 1, LabelProps variant applied.
    - `renders badges below by default` — one badge and an array of two → `badges-below-test-id` contains 1 / 2 badges; `badge={[]}` → no `badges-below-test-id`.
    - `renders right badges before trailing text` — `badgePosition='right'` + `trailingText` → `badges-right-test-id` precedes `trailing-text-test-id` in the row's children.
  - `CommonItemGroup.test.tsx`:
    - `draws separators between rows only` — 3 rows → 2 separators; children `[row, false, null, row]` → 1 separator; 1 row → 0.
    - `uppercases the title with the provider language` — `tr-TR` + `title='istanbul'` → `İSTANBUL`, role header; no title → no title node.
    - `inset draws the card` — `inset` → background white, borderRadius 12, borderWidth 1, borderColor theme `grey-100`; without `inset` → no background/border; `inset backgroundColor='grey-100'` → group prop wins.
    - `rows inside default to transparent` — direct row and a row inside `const Wrapper = () => <CommonItem title='x' testID='w'/>` → both backgrounds `transparent`; row with `backgroundColor='white'` → white.

- [ ] **Step 2: Run, confirm failure** — `yarn jest src/features/Common` → new tests FAIL, existing tests and snapshots PASS.

- [ ] **Step 3: Implement**
  - `CommonItem`: read `useContext(CommonItemGroupContext)`; remove the `'grey-200'` destructuring default in favour of the row-background rule; compute the effective right icon from `rightIcon`/`showChevron`/selection; render below badges inside the middle `Item` after description, and right badges + trailing text between the middle `Item` and the right slot; left/right slot fallbacks call `onPress(value)`. JSDoc lines for the new props.
  - `CommonItemGroup`: optional title `Label`, then an `Item` (inset styles first, then `...props`) wrapping `Children.toArray(children)` interleaved with `Separator`s, all inside `CommonItemGroupContext.Provider value={true}`. JSDoc header like Badge.

- [ ] **Step 4: Run** — focused PASS; then all gates; `git status` shows no `.snap` change for existing snapshots.

- [ ] **Step 5: Commit** — `feat(common): add badges, trailing text, chevron and item group`

### Task 2: Docs (EN + TR)

**Files:**
- Modify: `docs/docs/components/common.md`, `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/common.md`

- [ ] **Step 1:** EN: new props in the CommonItem props table; sections "Trailing text and badges" (below vs right, array), "Chevron" (opt-in, `rightIcon` wins, hidden with right selection), "Avatar on the left" (`leftIcon={<Avatar name='Ayşe Nur Demir' size='sm'/>}`), "CommonItemGroup" (plain list vs `inset`, title, separators between rows only, rows default transparent, a settings example); correct the `CommonItemContainer` description to "single-row wrapper used inside CommonItem; use CommonItemGroup to group rows". Real keys only.
- [ ] **Step 2:** TR mirror; technical terms and prop names in English; heading ids `{#…}` equal to the EN auto-anchors.
- [ ] **Step 3:** `cd docs && npm run build` → exit 0, no broken links.
- [ ] **Step 4: Commit** — `docs(common): document badges, trailing text, chevron and item group`
