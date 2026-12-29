import {resetPosture} from '../__fixtures__/postures'
import {
  overlayNames,
  renderUnchangedOverlay,
  wholeWindowCases,
} from '../__fixtures__/unchangedOverlays'
// The output of the sources from before overlays knew about the fold (commit 50ed18f). It is the
// same with and without a posture: sizes come from the window the app started with.
// Only the maxFontSizeMultiplier of the bar labels and the accessibility props of the sheet (its
// body, scrim and buttons), of the select (its search field and chevron) and of the field of the
// toggle input (an empty name) changed since, the two empty containers for toasts went, every
// modal has an onShow, and its card is a plain view without the handlers of a Pressable. The
// dialog's button has a flexBasis and a flexShrink.
import recorded from '../__fixtures__/unchangedOverlays.json'
import {act} from '../../__tests__/utils/testUtils'
import {resetWarnUnnamed} from '../../utils/warnUnnamed'

let warn: jest.SpyInstance

beforeEach(() => {
  resetWarnUnnamed()
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => warn.mockRestore())

afterEach(async () => {
  await act(async () => resetPosture())
})

describe.each(wholeWindowCases)(
  'overlays off a Duo render what they did before (%s)',
  (posture) => {
    it.each(overlayNames)('%s', async (name) => {
      expect(await renderUnchangedOverlay(name, posture)).toEqual(
        recorded[name as keyof typeof recorded]
      )
      // The recorded toggle input shows a field without an inputLabel, so that one has no name.
      const unnamed = warn.mock.calls.filter(([text]) => `${text}`.startsWith('[rott-ui]'))
      expect(unnamed).toEqual(
        name === 'toggleInput'
          ? [
              [
                expect.stringContaining(
                  'Input: a field of type "toggle" shows an input that has no name'
                ),
              ],
            ]
          : []
      )
    })
  }
)
