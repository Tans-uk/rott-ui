# AlertDialog awaitable result, sheet, content and button layout — design (short)

Status: approved 2026-11-30 · Target: 0.14.0 (minor, additive) · Source: consumer feature request #1 · Builds on: AlertDialog, Modal

## Intent

Consumer apps fall back to `react-native` `Alert.alert` for confirmations: the system dialog ignores the theme and the
calling code turns into callback chains. `AlertDialog` exists but its result cannot be awaited, it only opens in the
centre, and it cannot hold anything between the text and the buttons. This change lets a caller write
`const ok = await AlertDialog.show({...})`, open the dialog as a bottom sheet, put content inside it and stack its
buttons vertically — all through the existing `show()` and `AlertDialogModel`.

## Goals / non-goals / anti-goals

- Goals: an awaitable result from `show()`; `presentation: 'sheet'`; a `content` slot; `buttonLayout`;
  `dismissible`; `closeOnPress` on the confirm button.
- Non-goals: an OTP input (request #5, separate PR); a queue for concurrent dialogs; a `tone` system.
- Anti-goal: any change to dialogs that are already shipped. A caller that passes none of the new props gets exactly
  today's dialog and today's behaviour; existing snapshots stay unchanged.

## Approaches

- **A. Extend `show()` and `AlertDialogModel` (chosen, maintainer).** `show()` returns a Promise; the new options are
  model fields. One entry point, one model, one component; nothing new to learn.
- B. Separate `AlertDialog.confirm()` / `alert()` with their own `ConfirmOptions` (`tone`, `confirmText`,
  `cancelText`), as the request proposed. Rejected by the maintainer: it repeats what `buttons` and `variant` already
  do and makes two entry points with different types for one dialog.
- C. A `type: 'confirm' | 'alert'` field on the model. Rejected: `buttons` already decides which buttons appear.

## Decided (maintainer)

- No new API: no `confirm()`, `alert()` or `ConfirmOptions`. Everything goes through `AlertDialog.show()`.
- `show()` returns a Promise (it returns nothing today, so existing calls are unaffected):
  - object form (`{cancelButton, confirmButton}`): resolves `true` when the confirm button is pressed; `false` when the
    dialog closes any other way (cancel button, Android back, outside tap, `AlertDialog.hide()`, `autoClose`);
  - array form: resolves the index of the pressed button within the array as passed (`null` entries counted, so the
    index matches the caller's array); `undefined` when it closes any other way;
  - TypeScript overloads give the caller the right type for the form it passed.
- Defaults are the same everywhere as today's `show()`; other behaviour comes only through a prop. No default that
  differs by presentation or entry point.
  - `buttonLayout?: 'horizontal' | 'vertical'`, default `'horizontal'` (today's side-by-side text buttons).
    `'vertical'`: full-width buttons stacked, primary (confirm) on top, cancel below. The array form is already
    vertical and ignores the prop.
  - `presentation?: 'dialog' | 'sheet'`, default `'dialog'` (today's centred card).
  - `dismissible?: boolean`, default `false` (today the dialog ignores outside taps and Android back).
- The confirm button keeps today's behaviour: pressing it runs `onPress`, resolves the Promise and leaves the dialog
  open (the caller closes it, e.g. after a loading step). `closeOnPress?: boolean` on the button closes it as well.
  The cancel button and the array buttons keep closing the dialog as they do today.
- The request's "dismissible default true" is not taken: it would change every shipped dialog.

## Decided (my calls, accepted in playback)

- `content?: ReactNode` renders between the text and the buttons; its components stay interactive.
- `dismissible`: an outside tap and Android back close the dialog and resolve `false` (array form: `undefined`).
- Sheet: the same card anchored to the bottom of the screen, full width, top corners rounded, height from its content
  (not Modal's percentage height), slides up on open. A drag handle and swipe-to-close appear only when `dismissible`
  is true; a dialog that may not be dismissed must not close by swiping. Safe-area bottom inset respected.
- Keyboard: when `content` holds an input, the card moves above the soft keyboard (dialog and sheet).
- Concurrent dialogs keep today's behaviour (they stack through the Modal provider); no queue.
- Animations respect reduce motion (`AccessibilityInfo.isReduceMotionEnabled`): no slide when it is on.

## My calls (made while writing; check while reading)

- `autoClose` counts as "closed another way" (`false` / `undefined`).
- The Promise resolves exactly once per dialog, whichever close path fires first; a dialog replaced by another `show()`
  with the same `id` resolves the earlier Promise with its "closed" value.

## Left to the builder

How resolvers are stored and tied to dialog ids; which Modal props carry the sheet layout and the keyboard behaviour;
exact sheet radius, padding and button spacing within the existing theme values; the i18n wording note below.

## Notes

- `COMMON.CONFIRM` reads "Uygula" (Apply) in `tr-TR`; it is not used as a default by this change. Flagged for the
  maintainer; no translation change in this PR.

## Tests

- Promise: object form resolves `true` on confirm, `false` on cancel, on `hide()`, on `autoClose`, on outside tap and
  back when `dismissible`; array form resolves the pressed index (with a `null` entry before it) and `undefined` on
  `hide()`; resolves once only.
- Defaults unchanged: no new props → same tree as today (existing snapshots unchanged); outside tap and back do
  nothing; confirm press leaves the dialog open; `closeOnPress` closes it.
- `buttonLayout='vertical'`: buttons stacked, confirm first.
- `content` renders between text and buttons and its press handlers fire.
- `presentation='sheet'`: anchored bottom; handle only with `dismissible`.

## Docs

`docs/docs/components/alert-dialog.md` + TR mirror: awaiting the result, the new
props, a sheet example, a content example.

## Release notes (0.14.0)

- `AlertDialog.show()` returns a Promise with the result.
- `AlertDialogModel`: `presentation`, `content`, `buttonLayout`, `dismissible`; button `closeOnPress`.
