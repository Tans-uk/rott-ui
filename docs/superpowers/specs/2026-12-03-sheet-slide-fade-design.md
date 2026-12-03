# Sheet animation: the card slides, the scrim fades — design

Status: implementation 2026-12-03 · Target: 0.15.0 (additive) · Source: consumer feature request #12

## Intent

A consumer app wants its bottom sheets to behave like platform sheets: the card slides up from the bottom edge while
the dimmed backdrop (the scrim) fades in, and the reverse on close. Today neither sheet does this:

- `AlertDialog` `presentation: 'sheet'`: `AlertDialogProvider` shows the Modal with `animationType: 'none'`. The card
  slides (`slideY` in `AlertDialogComponent`), but the scrim — `ModalStyles().fadedBackgroundStyles` on the outside-tap
  `Pressable` plus `Content backgroundColor` `neutral-alpha-700` in `ModalComponent` — appears at full strength on the
  first frame. On close everything disappears at once.
- `Modal` with `animationType: 'fade'` (the default): React Native's native fade fades scrim and card together; there
  is no slide on open. On close the card slides (`translateY`) only on user-initiated closes; `Modal.hideModal(id)`
  removes the modal from the stack at once, so a programmatic close has no animation at all.

## Goals / non-goals / anti-goals

- **Goals:** an opt-in `sheetAnimation: 'slide-fade'` on `Modal` and on `AlertDialog` sheets that
  - opens with scrim opacity 0→1 and the card sliding up, together, 250 ms;
  - closes with the reverse, 250 ms, for every close: outside tap, Android back, the close icon, `Modal.hideModal(id)`,
    `AlertDialog.hide(id)` (button presses, `autoClose`);
  - fades the scrim in step with a `slideToClose` drag;
  - with reduce motion on, does not slide: card and scrim only fade;
  - does not replay the entrance when Modal re-parents or re-mounts a sheet that is already on screen.
- **Non-goals:** a configurable duration or easing; a `rott.config` app-wide default (can follow); animating
  `hideAllModal`; fullScreen modals (the option is ignored there).
- **Anti-goals:** any change for a modal or dialog that does not pass `sheetAnimation`. Existing tests and snapshots
  stay unchanged; `hideModal` keeps removing such modals in the same update as today.

## API

```ts
export type SheetAnimation = 'slide-fade'

interface ModalProps {
  /** Ignored when fullScreen. When set, animationType is ignored (the Modal itself opens without animation). */
  sheetAnimation?: SheetAnimation
}

interface AlertDialogModel {
  /** Only with presentation: 'sheet'; ignored for 'dialog'. */
  sheetAnimation?: SheetAnimation
}
```

A string union rather than a boolean leaves room for other sheet animations without a second prop.

## Design

### Modal: drawing

With `slide-fade` (and not fullScreen) `ModalComponent`:
- opens the RN `Modal` with `animationType: 'none'`;
- draws the outside-tap `Pressable` and the `Content` row with a transparent background;
- wraps them in an internal `SheetMotion` component that draws the scrim itself: an absolute-fill, `pointerEvents:
  'none'` view in `neutral-alpha-700` behind the body. In the settled state the screen looks exactly as it does today
  (the two old scrim surfaces did not overlap; the new one covers both).

`SheetMotion` owns a `progress` shared value (0 hidden, 1 shown) and a `reduceMotion` shared value (0/1). Styles:
- scrim opacity = `progress × (1 − clamp(dragY / sheetHeight, 0, 1))`, where `dragY` is `ModalComponent`'s existing
  `translateY` (the `slideToClose` drag);
- body: without reduce motion `translateY = (1 − progress) × sheetHeight`; with reduce motion no transform and
  `opacity = progress`.

`sheetHeight` is `modalHeightByPercentage`, the value the existing close slide already travels.

### Modal: entrance once per shown sheet

Modal re-parents the modals above one that is removed (they are nested), which remounts them while they stay on
screen, and the root `ModalComponent` instance takes over the props of the next modal when the bottom one is removed.
So "has this sheet entered" cannot live in component state. It is keyed on the modal's props object in the provider's
stack, whose identity survives re-parenting and in-place updates (`showModal` with an existing id mutates the object):

- module-level `WeakSet`s in `src/features/Modal/utils/sheetMotionState.ts`: `presentedSheets` (mounted at least
  once), `enteredSheets` (entrance started), `closingSheets` (hide requested, exit running);
- `ModalComponent` finds its own object as `modals?.find((m) => m.id === id)`, or a per-instance fallback object when
  rendered without a provider stack (tests, standalone use);
- `SheetMotion` is rendered with `key={id}`, so a root instance that switches to another modal remounts it, and it
  reads its initial `progress` from `enteredSheets` (1 if entered, else 0) at mount — no stale frame.
- On mount it adds the object to `presentedSheets`; if not entered it asks `AccessibilityInfo.isReduceMotionEnabled()`
  (rejection counts as false) and, if still mounted (StrictMode's discarded run must not mark it), adds it to
  `enteredSheets` and animates `progress` to 1 over 250 ms. This mirrors `AlertDialogComponent`'s sheet entrance.
- With `slide-fade`, the existing `visible` effect must not reset `translateY` in a way that fights the entrance; and on
  an `id` change while visible, `translateY` (the drag offset) is reset to 0 so a sheet that inherits the root
  instance does not keep the previous sheet's drag-close offset.

### Modal: exit for every close

`ModalProvider.hideModal(id?)`, for a target whose object has `sheetAnimation === 'slide-fade'`, is not fullScreen and
is in `presentedSheets`, adds it to `closingSheets` and returns a new array (re-render) instead of removing it. Every
other modal is removed as today. Then:
- `SheetMotion` sees `closing` and animates `progress` to 0 over 250 ms; on a finished animation it calls the provider's
  internal `completeHide(modal)`, which removes that object (by identity) from the stack. If the drag already moved the
  card out (`dragY >= sheetHeight`), it completes at once.
- A closing modal is logically gone: `hideModal(id)` on it is a no-op; `hideModal()` without an id targets the last
  modal that is not closing; `hasModalById` ignores closing modals. `modals` still lists it until the exit ends, so
  `AlertDialogProvider` resolves a dialog's Promise when the exit has finished.
- `showModal` for an id whose modal is closing replaces it: the closing object leaves the stack, the new object is
  appended, and it is added to `enteredSheets` and `presentedSheets` so the entrance does not replay; `SheetMotion`
  animates `progress` back to 1 from where the exit had got to. (This is what an immediate hide followed by a show did
  before: a new object at the top.)
- A sheet hidden before it was ever mounted (`presentedSheets` lacks it) is removed at once.
- `hideAllModal` stays immediate.
- `completeHide` is an `@internal` member of `ModalContextModel`; `ModalComponent` reads it from `ModalContext`. Without
  a provider it falls back to `Modal.hideModal(id)`.

`closeModalAnimation` (outside tap, back, close icon) with `slide-fade`: calls `onClose` (if any) and `Modal.hideModal(id)`
right away; the exit runs through the provider path above. So `onClose` runs when the close starts, not after the slide
(documented). `slideToClose` keeps its existing path (slide `translateY` out, then `onClose` or `hideModal`); the scrim
follows the drag, and the completion is immediate because the card is already out.

### AlertDialog

- `AlertDialogModel.sheetAnimation` (and `AlertDialogProps`).
- `AlertDialogProvider`: for `presentation: 'sheet'` with `sheetAnimation: 'slide-fade'`, passes
  `sheetAnimation: 'slide-fade'` to `showModal`. `PendingDialog` records it; a replacement whose value differs counts as
  "other Modal options" (hide and re-add, like `dismissible` / `centred`).
- `AlertDialogComponent`: when the Modal animates the sheet, `slideY` starts at 0 and the component does not run its own
  entrance. Swipe-to-close is unchanged (the card slides out with `slideY`, then `AlertDialog.hide(id)`; the scrim then
  fades over 250 ms — a known, documented difference from a Modal `slideToClose`).
- Every close path (`AlertDialog.hide`, buttons, `autoClose`, backdrop, escape) already ends in `Modal.hideModal(id)`, so
  all of them get the exit. A button press resolves at the press, as today; the closed value of every other close
  resolves when the dialog leaves the stack, i.e. after the exit.

## Tests (Jest, Testing Library; reanimated is mocked in `jest.setup.ts`)

Modal (`ModalSheetAnimation.test.tsx`, provider-level where the stack matters):
1. Without `sheetAnimation`: RN Modal gets the passed `animationType`, the outside-tap area keeps `neutral-alpha-700`,
   no scrim view, and `hideModal(id)` removes the modal in the same update (regression guard).
2. `slide-fade`: RN Modal `animationType` is `'none'` even if `'fade'` was passed; scrim view present with
   `neutral-alpha-700`; outside-tap area and Content transparent.
3. Entrance: `withTiming(1, {duration: 250})` on `progress` after reduce motion resolves false; with reduce motion true
   it still fades (progress animated) and the body has no translate transform.
4. Exit: `Modal.hideModal(id)` keeps the modal rendered (closing), then removes it once the exit completes; `hasModalById`
   is false while closing; a second `hideModal(id)` is a no-op; `hideModal()` without id skips a closing modal.
5. Outside tap with `slide-fade`: `onClose` called once, modal removed after the exit.
6. Re-show while closing: the modal stays, entrance not replayed (no second `withTiming` to 1 from 0 — assert the
   enteredSheets path), removal does not happen.
7. Re-parenting: show A and B (both `slide-fade`), hide A → B is not animated in again.
8. fullScreen with `slide-fade`: behaves like today (option ignored).
9. Hide before mount (show and hide in the same act): removed immediately.

AlertDialog (`AlertDialogSheetAnimation.test.tsx`):
10. Sheet + `slide-fade`: Modal receives `sheetAnimation: 'slide-fade'`; the card's own 250 ms entrance does not run.
11. Button press resolves at the press (unchanged contract, see `AlertDialogPromise.test.tsx`) while the sheet stays in the stack until the exit completes; `AlertDialog.hide(id)` resolves the closed value only after the exit.
12. Dialog presentation with `slide-fade`: ignored (Modal gets no `sheetAnimation`).
13. Without the option: existing sheet behaviour (own slide) unchanged — the existing suites must stay green untouched.

## Docs and examples

- `docs/docs/components/modal.md` and `alert-dialog.md`, plus the Turkish copies under
  `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/`: the prop, behaviour, reduce motion, `onClose`
  timing, the deferred removal (`hasModalById`, `modals`), the AlertDialog swipe difference.
- Example app: a `slide-fade` case in `ModalScenariosScreen` and in the AlertDialog scenarios, each with its expected
  result.
- Release notes (EN + TR) and `package.json` 0.15.0 in a separate `chore(release): prepare 0.15.0` commit.

## Risks

- **Deferred removal is a new stack state** (closing). Code that inspects `modals` sees a closing sheet for 250 ms.
  Only opted-in sheets are affected.
- **Exit completion depends on the animation callback.** A cancelled exit (`finished` false) does not remove; the only
  canceller is a re-show, which keeps the modal on purpose. If a callback were ever lost, the sheet would stay in the
  stack invisible-but-touch-blocking; first symptom: the screen stops responding after closing a sheet.
- **Device behaviour is not covered by Jest** (mocked reanimated). Needs a check on iOS and Android in the example app:
  no first-frame flash, scrim and card in sync, reduce motion fades only.
