import {resetPosture} from '../__fixtures__/postures'
import {
  overlayNames,
  renderUnchangedOverlay,
  wholeWindowCases,
} from '../__fixtures__/unchangedOverlays'
// The output of the sources from before overlays knew about the fold (commit 50ed18f). It is the
// same with and without a posture: sizes come from the window the app started with.
// Only the maxFontSizeMultiplier of the bar labels and the accessibility props of the sheet (its
// body, scrim and buttons) changed since.
import recorded from '../__fixtures__/unchangedOverlays.json'
import {act} from '../../__tests__/utils/testUtils'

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
    })
  }
)
