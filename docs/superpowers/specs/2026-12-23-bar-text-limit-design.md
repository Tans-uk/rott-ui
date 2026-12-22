# Bar labels with large system text: a limit on growth

Date: 2026-12-23. Branch `feature/bar-text-limit`, cut from the tip of `feature/iphone-duo`
(pull request 61), because that work rewrites `Header`, `BottomMenu` and the side bar.

## Intent

With a large system text size (iOS Larger Text, Android Font size) the labels in the library's
bars outgrow their bars and end in "...": the bars have fixed heights and the labels are one line.
A user who needs large text then cannot read where they are or what a tab is called. The labels
should stay whole.

## Goals

- The labels of `Header`, `TabWidget`, `BottomMenu` and the trailing text of a `CommonItem` grow
  with the system text up to 1.3 times their size, and no further.
- An app can change that limit in one place, or remove it.
- The example app's library bars follow the setting; its own labels keep what they do today.

## Non-goals

- Bars do not grow and labels do not wrap. Bar heights stay as they are.
- A label that does not fit at the default text size still ends in "...". This is about large text,
  not about long text.
- `Badge`, `Chip` and `Button` are not touched: they already grow with their labels.
- Body text, inputs and every label outside a bar keep growing without a limit.

## Anti-goals

- No shrinking at run time. It was tried in pull request 60 and removed: it switched on and off at
  every layout on Android, the new architecture ignores `minimumFontScale`, and a screen reader read
  the hidden measuring copy. Nothing in this work measures text or changes a size after layout.
- Nothing may change at the default text size, on any device.

## Approaches

1. **Limit the growth** (chosen by the maintainer, 2026-12-22). `maxFontSizeMultiplier` on the bar
   labels. It is a native text prop: no measuring, no extra render. iOS's own bars do the same.
   Cost: at 200% text the bar labels are smaller than the body text.
2. Let the bars grow and the labels wrap to two lines. Whole labels at any size, but bar heights
   change, and what depends on them (the 88 points a `Content` keeps free above a `BottomMenu`, the
   side bar's item height) has to follow. More work and more risk.
3. Mixed: wrap where there is room (`Header`, `CommonItem`), limit where there is not. Two rules to
   explain.

Also decided by the maintainer: one limit of 1.3 for all four (not 1.5, not one per component); one
setting in `rott.config` rather than only per-component props; the example app is in scope.

## Design

### The setting

`layout.barMaxFontSizeMultiplier?: number` in `ThemeConfig`, default `1.3` in
`defaultThemeConfig.layout`. It means what React Native's `maxFontSizeMultiplier` means and is
passed to it as is: `0` removes the limit, a value of 1 or more is the limit. It is merged like
`layout.sideBar`: per field, `rott.config` wins over `RottProvider`'s `config`
(`src/theme/mergeLayout.ts`, `src/theme/userLayout.ts`).

My call: the name mirrors the React Native prop so it needs no explanation, and it sits in `layout`
because that section is already "where bars go".

### Where it applies

Each of these labels gets `maxFontSizeMultiplier` from the setting. Where the app can pass label
props for a label (`Header` and `CommonItem`), the setting is placed before they are spread, so a
value the app gives for that one label wins. `TabWidget` and `BottomMenu` have no such props and
take only the setting.

- `Header`: the title and the subtitle (`title` and `subTitle` as an object already take label
  props).
- `TabWidget`: the tab titles of all three bars (`TabWidgetItem`, `UnderlineBar`, `SegmentedBar`).
- `BottomMenu`: an item's title.
- `CommonItem`: the trailing text (`trailingText` as an object already takes label props).
- The side bar's menu items on iPhone Duo (`SideBarMenuItem`), which are the `BottomMenu`'s items in
  another place. They have a limit of 2 of their own today, because beyond that a title runs into
  the next item. My call: they use the setting, but never more than 2, also when the setting is 0.

One helper reads the setting, so the default lives in one place.

### Example app

Decided by the maintainer on 2026-12-23, after a measurement, in place of the first plan to remove
the app's own shrinking: the six places that use React Native's `adjustsFontSizeToFit` keep it. A
fixed limit cannot do their job. A one-word name in a half-row tile ("FormContainer") has room to
grow only about 1.05 times on a 375 point wide phone, and a balance or an amount has no fixed
length at all. The loop on Android came from the library's own former mechanism, not from this
prop. Only a title that is cut at large text is fixed, once it is found on a device.

## Checks

- Unit tests: each label has the default limit; a `rott.config` or `RottProvider` value reaches all
  of them; a label prop of the app wins; `0` is passed on; the side bar item never exceeds 2;
  snapshots at the default text size do not change.
- Device, Release build of the example app: iOS simulator at the largest accessibility text size
  and the Android emulator at font scale 2.0. The four labels are whole, the bars have their usual
  height, and the idle app uses no CPU to speak of on Android (the earlier attempt used 60 to 84%).
  iPhone Duo closed: the side bar's items.
- Docs: `header.md`, `tab-widget.md`, `bottom-menu.md`, `common.md`, `rott-config.md`, the release
  notes of 0.18.0, and the Turkish mirrors.

## Left to the builder

File layout of the helper, test names, the exact wording of the docs.
