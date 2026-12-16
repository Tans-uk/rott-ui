# Rottweiler Identity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove all branding of an earlier app from the library and replace its default colours, fonts and images with a Rottweiler identity.

**Architecture:** Font names move behind role keys in `themeConfig.fontFamilies`, read through the existing `resolveFontFamily`. Colours change only in the default theme and its fallbacks. Images shrink to four illustrations, and a test scans the asset folders so the old branding cannot return.

**Tech Stack:** React Native, TypeScript, Jest with React Native Testing Library, react-native-builder-bob.

**Spec:** `docs/superpowers/specs/2026-12-16-rottweiler-identity-design.md`

## Global Constraints

- Branch `feature/rottweiler-identity` from `development` after `feat/theme-config-takes-effect` is merged. That branch contains `docs/fix-component-examples`, adds `resolveFontFamily`, `mergeFontFamilies` and `userFontFamilies`, and already sets version `0.18.0`.
- Both changes ship in the same 0.18.0. Its `fontFamilies` map uses the previous default font's face names as keys, and Task 1 replaces those keys, so it must not be published on its own.
- Repo content and commits in English, conventional commits, no AI attribution, no "claude" in branch names, no consumer product names, and none of the earlier app's names. Repeat these rules in every subagent prompt.
- Only SIL OFL fonts; ship their licence text next to them.
- Text on every solid variant and tone at least 4.5:1.
- Never hand-edit code between `@generated-start` and `@generated-end`; run `yarn generate:assets`.

## Review Focus

- An app sets only `fontFamilies.bold`: other roles keep their defaults (Task 1).
- An app sets `fontFamily="Inter-Bold"` directly: the name passes through unchanged (Task 1).
- An app sets its own `primary`: the colour is used and button text stays white (Task 2).
- An app still passes a removed image name: nothing crashes, and development builds warn with the name (Task 3).
- An app registers its own image under an old name such as `removed-image`: it renders (Task 3).

---

### Task 1: Font roles and new fonts

**Files:**
- Create: `src/assets/fonts/{PublicSans-*,BricolageGrotesque-ExtraBold}.ttf`, `src/assets/fonts/OFL-PublicSans.txt`, `src/assets/fonts/OFL-BricolageGrotesque.txt`
- Modify: `src/utils/resolveFontFamily.ts` (comment only), `src/providers/defaultThemeConfig.ts`, `src/features/Label/{models/fontFamily.ts,utils/fontFamilyNormalizer.ts,styles/Label.style.ts}`, and every use of the previous default font found by a case-insensitive search of `src` for its name
- Test: `src/utils/__tests__/resolveFontFamily.test.tsx`, `src/features/Label/__tests__/Label.fontFamilies.test.tsx`, `src/providers/__tests__/RottProvider.fontFamilies*.test.tsx` (all exist and use the previous font's face names as keys)
- Delete: the font files of the previous default font in `src/assets/fonts`

**Interfaces:**
- Consumes: `resolveFontFamily(name: string): string`, which maps a key through `themeConfig.fontFamilies` at call time and returns an unknown name unchanged
- Produces: `type FontRole = 'light' | 'regular' | 'medium' | 'semiBold' | 'bold' | 'extraBold' | 'display'`
- Produces: `fontFamilyNormalizer(weight?: FontWeight): FontRole`; `Label` passes the result to `resolveFontFamily`
- `FontFamily` becomes `FontRole | (string & {})`; a role resolves, any other string passes through

- [ ] **Step 1: Write the failing tests.** Move the existing font tests from the previous font's face names to role keys, and add:

```ts
expect(resolveFontFamily('medium')).toBe('PublicSans-Medium')
expect(resolveFontFamily('display')).toBe('BricolageGrotesque-ExtraBold')
// with config.fontFamilies = {bold: 'Inter-Bold'}
expect(resolveFontFamily('bold')).toBe('Inter-Bold')
expect(resolveFontFamily('medium')).toBe('PublicSans-Medium')
// an app that still links its own copy keeps working
expect(resolveFontFamily('PreviousFont-Bold')).toBe('PreviousFont-Bold')
// normalizer
expect([300, 400, 500, 600, 700, 900].map((w) => fontFamilyNormalizer(w))).toEqual([
  'light', 'regular', 'medium', 'semiBold', 'bold', 'extraBold',
])
expect(fontFamilyNormalizer('normal')).toBe('semiBold')
// rendered Label: fontFamily="bold" -> 'PublicSans-Bold'; fontFamily="Inter-Bold" -> 'Inter-Bold'
```

- [ ] **Step 2: Run** `yarn jest -t font` and confirm the role tests fail with the role name returned unresolved.
- [ ] **Step 3: Add the fonts.** Download the variable fonts and licences from `github.com/google/fonts` (`ofl/publicsans`, `ofl/bricolagegrotesque`). Make static files with `fontTools.varLib.instancer`; Bricolage uses `opsz=24 wdth=100 wght=800`. The PostScript name must equal the file name, because iOS looks fonts up by it. Check with `python3 -c "from fontTools.ttLib import TTFont; print(TTFont(path)['name'].getDebugName(6))"`.
- [ ] **Step 4: Implement** the roles in `defaultThemeConfig.fontFamilies`, and delete the entries of the previous font from the deprecated `fontWeights` map (leave the key, as `{}`). Replace each use of the previous font by role: its bold face to `bold`, its medium and plain faces to `medium`. The map is no longer an identity map, so update the comments in `userFontFamilies.ts` and `resolveFontFamily.ts`; `userFontFamilies` still drops entries equal to the defaults.
- [ ] **Step 5: Verify.** a case-insensitive search of `src` for the previous font's name finds only the pass-through test. `yarn typecheck` and `yarn jest` pass after updating snapshots; the snapshot diff contains only font names.
- [ ] **Step 6: Commit** `feat(theme)!: replace the default font with Public Sans and Bricolage Grotesque`

### Task 2: Default colours

**Files:**
- Modify: `src/providers/defaultThemeConfig.ts:13-66`, `src/providers/toneFallbacks.ts`, `src/utils/colorFromVariant.ts`
- Test: `src/theme/__tests__/defaultPalette.test.ts` (create), `src/theme/__tests__/toneContrast.test.ts`, `src/utils/__tests__/colorFromVariant.test.tsx`

**Interfaces:**
- Consumes: nothing
- Produces: colour values from the spec table; `textcolorFromVariant` returns `grey-900` for `secondary` and `warning`, and white for `info`

- [ ] **Step 1: Write the failing tests.** Reuse the contrast helper in `toneContrast.test.ts`.

```ts
it.each(['primary', 'secondary', 'danger', 'success', 'warning', 'info', 'mint'])(
  '%s carries readable text',
  (v) => expect(contrast(colorFromVariant(v), textcolorFromVariant(v))).toBeGreaterThanOrEqual(4.5)
)
it('matches the fallbacks', () => {
  // each toneFallbacks slot equals the resolved colour of the same defaultThemeConfig tone slot
})
it('keeps white text on a custom primary', () => {
  // themeConfig.colors.primary = '#123456' -> textcolorFromVariant('primary') === white
})
```

- [ ] **Step 2: Run** `yarn jest defaultPalette` and confirm `primary`, `secondary`, `warning` and others fail.
- [ ] **Step 3: Implement** the spec's colour and tone tables. Keep every key name, including `seperator-grey-200`.
- [ ] **Step 4: Verify.** `grep -rnE "34, ?63, ?70|61, ?88, ?94|0, ?169, ?206|255, ?199, ?44" src --include='*.ts' --include='*.tsx'` prints nothing. `yarn jest` passes after updating snapshots; the diff contains only colours.
- [ ] **Step 5: Commit** `feat(theme)!: use Rottweiler colours as the defaults`

### Task 3: Rottweiler illustrations as component defaults

**Files:**
- Create: `src/assets/images/rott/{rott-happy,rott-sad,rott-curious,rott-asleep}{,@2x,@3x}.png`, rendered from `docs/superpowers/specs/assets/rott-illustrations/*.svg` at 220x207 points with a transparent background
- Modify: `List.tsx:205`, `SelectInput.tsx:58`, `SelectInputModalComponent.tsx:32`, `AlertDialogComponent.tsx:252`, `ButtonGroup.tsx`, `ResultScreen.tsx`, `resultProps.ts`, `src/features/Image/components/Image.tsx`, generated part of `defaultThemeConfig.ts`
- Test: the matching `__tests__` files

**Interfaces:**
- Produces: image names `rott-happy`, `rott-sad`, `rott-curious`, `rott-asleep`
- Removes: `isFastTransfer` from `ButtonGroupProps` and `ResultScreenParamModel`

- [ ] **Step 1: Write the failing tests**

```tsx
// List with data=[] renders the 'rott-asleep' source; SelectInput with list=[] renders 'rott-curious'
// AlertDialog with emptyState={{}} renders 'rott-curious'
// Image name='removed-image' with nothing registered: renders without throwing and console.warn is
// called once with a message containing 'removed-image'
// Image name='removed-image' registered through rott.config images: renders that source, no warning
```

- [ ] **Step 2: Run** the four test files and confirm they fail.
- [ ] **Step 3: Implement.** Render the PNGs, run `yarn generate:assets`, switch the defaults, remove `isFastTransfer` with its tests, and add the once-per-name development warning to `Image`.
- [ ] **Step 4: Verify** `yarn typecheck && yarn jest`.
- [ ] **Step 5: Commit** `feat(images)!: use Rottweiler illustrations for empty and result states`

### Task 4: Delete the old assets and guard against their return

**Files:**
- Delete: everything in `src/assets/images` except `rott/`; `src/assets/animations`; the icon folder of the earlier app's near-location icons; the other icons listed in the spec
- Modify: generated part of `defaultThemeConfig.ts`; tests that use removed names (`Image`, `Header`, `Modal`, `ButtonGroup`, `ResultScreen`, `EmptyState`, `generate-assets`)
- Test: `src/__tests__/bundledAssets.test.ts` (create)

**Interfaces:**
- Consumes: the four image names from Task 3

- [ ] **Step 1: Write the failing test**

```ts
const BANNED = /<names of the earlier app and its previous font>/i // file and key names, not test code
expect(allFilesUnder('src/assets').filter((f) => BANNED.test(f))).toEqual([])
expect(Object.keys(defaultThemeConfig.images).sort()).toEqual([
  'rott-asleep', 'rott-curious', 'rott-happy', 'rott-sad',
])
expect(Object.keys(defaultThemeConfig.icons).filter((k) => BANNED.test(k))).toEqual([])
```

- [ ] **Step 2: Run** `yarn jest bundledAssets` and confirm it lists the old files.
- [ ] **Step 3: Delete the files**, run `yarn generate:assets`, and move tests to `rott-happy` or to a registered test image.
- [ ] **Step 4: Verify the package itself.** `yarn prepare`, then `npm pack --dry-run 2>&1`, filtered with the same pattern as the test, prints nothing. Clear `lib/` first: stale build output would still ship the old files.
- [ ] **Step 5: Commit** `feat(assets)!: remove the artwork inherited from an earlier app`

### Task 5: Example apps, docs and release notes

**Files:**
- Modify: `examples/consumer-app` and `examples/consumer-app-external` (`EntryScreen.tsx`, scenario screens, native font registration), `docs/docs/theming/{colors,typography,overview,rott-config}.md`, `docs/docs/components/{image,button}.md`, `docs/docs/getting-started/installation.md`, their Turkish mirrors, `docs/src/css/custom.css`, `docs/src/pages/index.tsx`, `README.md`, `docs/docs/release-notes.md`, `package.json`

- [ ] **Step 1: Example apps.** Replace the entry screen of the earlier app with a plain sign-in screen built from `Header`, `Input` and `Button`. Register the new fonts on iOS and Android.
- [ ] **Step 2: Docs.** Update colour and font tables. In `custom.css`, set `--rott-signal` to the new primary and rewrite the comment that separates cyan from rust.
- [ ] **Step 3: Release notes.** Extend the existing 0.18.0 section instead of adding a new one. Rewrite its `fontFamilies` entry and the Custom Fonts docs from the previous font's face names to role keys. List breaking changes first, with a copyable `rott.config.ts` that restores the previous colours, the removed names, and how to register your own image or font. Describe the removed files as "artwork from an earlier app"; do not name the earlier app.
- [ ] **Step 4: Verify.** `yarn lint`, `yarn typecheck`, `yarn typecheck:examples`, `yarn jest`, `yarn test:flashlist-v1` and the docs build pass. Run the example app on an iOS simulator and an Android emulator: text shows Public Sans, including `ş ğ ı İ`, and an empty `List` shows the sleeping dog.
- [ ] **Step 5: Commit** `docs: describe the Rottweiler theme and how to migrate`
