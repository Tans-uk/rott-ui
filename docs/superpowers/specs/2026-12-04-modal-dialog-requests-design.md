# Modal and AlertDialog consumer requests 13–21: design

Status: implementation 2026-12-04 · Target: 0.16.0 · Source: consumer feature requests 13–21 (FEATURE_REQUESTS.md)

Each item is opt-in and backward compatible unless it is marked **Fix**. A fix changes default behaviour only where the
old behaviour was broken, and is listed under "Fixed" in the release notes. Existing tests and the 53 snapshots must
pass without `jest -u`; a test that has to change because of a listed fix is called out in the report.

Not taken: "leave hiding to the consumer when `onClose` is set". 0.15.0's deferred removal covers the need, and the
change would break current behaviour.

## Modal

### 13. `updateModal` applies close settings (opt-in + Fix)
- `updateModal(modal, id?)` applies every field present on the passed object: `children`, `header` and `height` as
  today, plus `slideToClose`, `disableOutsideClick`, `onClose` and `sheetAnimation`. "Present" means the key is in the
  object (`'onClose' in modal`), so a field can also be cleared. Fields that are absent are kept.
- **Fix:** the update no longer requires a new `children` reference. A `height` passed with the same children is now
  applied; before, it was silently ignored.
- The object is mutated in place, as today, so its identity (and the slide-fade state keyed on it) survives.
- `ModalComponent`'s pan responder (`useMemo`) must see the current `onClose`: add it, and anything else the close
  callback reads, to the dependencies.

### 14. `onDismissed` and an exported duration
- `ModalProps.onDismissed?: () => void`: called once, after the modal has left the stack, whatever closed it (`hideModal`,
  outside tap, back, swipe, `hideAllModal`). For slide-fade it fires when the exit animation has ended.
- `ModalProvider` detects it in an effect on `modals`: objects in the previous stack that are absent from the new one.
  A closing sheet replaced by a re-show of its id is not dismissed: keep a WeakSet of replaced objects and skip them.
  Never call consumer code inside a state updater.
- The docs note that with the default `animationType: 'fade'` the native fade may still be running when it fires.
- Export `SHEET_ANIMATION_DURATION` (250) from the Modal feature and the package root; `SheetMotion` uses it.

### 17. A closing sheet ignores touches (slide-fade only)
- While a sheet is closing, its body view gets `pointerEvents="none"`. `SheetMotion` passes the flag to `renderBody`
  next to the body style.

### 18. Native fade when the stack empties (slide-fade only)
- When the last modal leaves the stack, the root `ModalComponent` renders with no props, so `animationType` falls back
  to `'fade'`, and iOS dismisses the native modal with a fade. During that fade it blocks touches and may draw one
  frame of the default dark scrim.
- `ModalProvider` remembers whether the last root modal animated as a sheet (`animatesSheet`). When the stack is empty
  and it did, it renders the root with `animationType: 'none'`. Default modals keep today's behaviour exactly.
- Not reproduced on a device; the docs and the release notes mark it for a device check.

### 20. `height: 'auto'` and the keyboard (opt-in)
- `height?: number | 'auto'`. `'auto'` sizes the sheet to its content, at most 90% of the device height (with the
  Android bottom inset as for numbers). The content scrolls when it reaches the cap.
- The slide-fade travel and the slide-to-close distance use the measured height (`onLayout`); until it is measured,
  the cap.
- `sticksToKeyboard` works for `'auto'` sheets as well; numeric heights keep the `< 50` rule. While the keyboard is
  open, an `'auto'` sheet's maximum height shrinks so the lifted sheet stays below the top safe area.
- Every existing use of `height` as a number (`height < 50`, `display.setHeight`, `fullScreen ? 100 : 0`) keeps working
  for numbers.

### 21. A swipe close leaves the sheet in the stack (Fix)
- The pan responder's close callback calls `onClose` (if set) and then `Modal.hideModal(id)`, like the outside-tap path.
  Before, with `onClose` set, a swipe called only `onClose`; an `onClose` that does not hide left an invisible sheet
  in the stack, blocking touches.
- A consumer `onClose` that already hides by id still works: the second `hideModal(id)` finds nothing (or, for a
  slide-fade sheet, a closing one) and does nothing.

## AlertDialog

### 15. Untranslated button labels, `buttons: null`
- `AlertDialogModel.translate?: boolean` (default `true`). `false` shows button texts as given, with no `formatMessage`
  call; this applies to every button form (cancel/confirm object, array).
- `buttons?: … | null`. `null` renders no buttons; it already behaves so at runtime (the default only applies to
  `undefined`). Add the type and a test.

### 16. `onDismiss`
- `AlertDialogModel.onDismiss?: () => void`: called once when the dialog starts closing without a button press: backdrop
  tap, Android back, swipe, screen-reader escape, `autoClose`, `AlertDialog.hide(id)` and `AlertDialog.hide()`.
  It is not called after a button press, a replacement by a show with the same id, or a provider unmount.
- `AlertDialogProvider` owns it: the pending entry keeps `onDismiss`; `hideAlertDialog` (which every component close
  path already calls) and Modal's `onClose` (the back button) call it once, if the entry is still pending. A hide
  without an id applies to the topmost pending dialog.
- The Promise contract does not change.

## DateInput

### 19. `modalId`
- `DateInputProps.modalId?: number`, as on `SelectInput`. It replaces the id of whichever picker modal the platform
  uses (`NativeDatePicker` / `DatePickerModal`), in show and in every hide. The default ids are unchanged.

## Tests

Each item gets Jest tests that fail before its change, in the existing suites' style: the reanimated mock is in
`jest.setup.ts`, and the slide-fade suites have file-local overrides of `useSharedValue` and `withTiming`.

## Release

0.16.0 (minor): new API plus the fixes in 13 and 21. Release notes in English and Turkish.
