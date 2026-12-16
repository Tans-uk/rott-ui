# Multiline Input, label inset, Content scroll props — design

Issues: #51, #52, #53. Target version: 0.17.0.

## 1. Content: `scrollViewProps` (#53)

`Content` sends its remaining props to the outer `View`, so nothing can reach the inner
`KeyboardAwareScrollView`.

- Add `scrollViewProps?: ContentScrollViewProps` to `ContentProps` and export the type.
- `ContentScrollViewProps` is the props of `KeyboardAwareScrollView` (with `ref`), all optional, without the
  keys `Content` owns: `children`, `contentContainerStyle`, `refreshControl`, `enabled`, `extraKeyboardSpace`.
- Spread order on the inner scroll view: Content's defaults (`testID`, indicators,
  `contentInsetAdjustmentBehavior`, `overScrollMode`, `bounces`), then `scrollViewProps`, then the owned keys.
  Defaults can be overridden; owned keys cannot, even from untyped code.
- `scrollViewProps` must not reach the outer `View` or `ContentStyles`.
- Ignored when the content does not scroll (`scrollEnabled` and `keyboardAvoidingView` both off).
- **No `forwardRef` on `Content`.** On React 19 a `ref` on `Content` already lands on the outer `View`;
  retargeting it would be a silent break. The ref goes inside `scrollViewProps`.

## 2. Input: label `inset` (#52)

- Add to `InputLabelProps`: `inset?: 'field' | 'border' | number`.
  - `'field'` (default): lines up with the text inside the field.
  - `'border'`: flush with the field's outer edge (0).
  - number: explicit inset, scaled like every other spacing prop (passed as `paddingHorizontal` to `Item`).
- `type="otp"` has no field padding, so `'field'` is 0 there. Its default does not change.
- **Bug fix in the same change.** The label row passes an already normalized value to `Item`, which
  normalizes again, so label and text do not line up off the 390×844 reference (430×932: 20 vs 18; 1024×1366:
  69 vs 42). Use one constant (16 for text types, 0 for otp) for both the label row and the field wrapper so
  they cannot drift. Snapshots that contain a label change in `paddingHorizontal` only.
- `InputStyleNormalizer().paddingHorizontal` is publicly exported: leave it in place.

## 3. Input: multiline (#51)

Only for `type="default"` with `multiline`. Single-line output must stay identical.

- Style when multiline: no `height`; `lineHeight = Math.round(fontSize * 1.4)`;
  `paddingVertical` = the field's horizontal padding (`display.normalize(16)`), which also switches off React
  Native's own iOS default of `paddingTop: 5`;
  `minHeight = max(single-line height, rows * lineHeight * fontScale + 2 * paddingVertical)`.
- `rows` is `props.rows ?? props.numberOfLines ?? 1`. **Neither is forwarded to the native `TextInput`
  when multiline:** React Native maps them to `maximumNumberOfLines`, which caps the measured height and would
  stop the field growing. They mean "minimum visible rows".
- `fontScale` comes from `useWindowDimensions()`; it is 1 when `allowFontScaling === false` and is capped by
  `maxFontSizeMultiplier` when that is a number >= 1.
- `maxHeight` (already in `CommonUiProps`) limits growth; past it the field scrolls internally. It is
  normalized like everywhere else (through `commonUiStyleProperties`) and not forwarded as a raw prop. It wins
  over `minHeight` when smaller.
- `textAlignVertical` defaults to `'top'`; a consumer value wins.
- A consumer `style` still replaces the whole text style, as today. The rules above are then off: the
  props are forwarded and icons stay centred, so existing styled fields do not change.
- Left/right icons: with a multiline field they sit on the first text line instead of the vertical centre.
  Icon centre = `paddingVertical + lineHeight / 2`.
- `keyboard="alphanumeric"` strips line breaks today. When multiline, keep `\n`.

## Testing

Unit tests per behaviour above, plus an example screen (`text-area-scenarios`) for the device check: text
inset, growth, `maxHeight`, icons, label insets, and `scrollViewProps` with `onScroll` and `ref.scrollTo`.
