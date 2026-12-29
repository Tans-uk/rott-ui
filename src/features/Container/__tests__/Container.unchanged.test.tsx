import {horizontalCases, renderUnchangedScreen} from '../__fixtures__/unchangedScreen'
// The output of the sources from before the side bar (commit ee40035).
// Only the maxFontSizeMultiplier of the bar labels, the name and role of the scrim and the hidden
// flags of a header icon that cannot be pressed were added since, and the element that set the
// system bars, which draws nothing now, the two empty containers for toasts and the scroll view's own
// paddingHorizontal went.
import recorded from '../__fixtures__/unchangedScreen.json'
import {act} from '../../../__tests__/utils/testUtils'
import {resetPosture} from '../../../layout/__fixtures__/postures'

afterEach(async () => {
  await act(async () => resetPosture())
})

describe('a screen without a side bar renders what it did before there was one', () => {
  it.each(horizontalCases)('%s', async (name) => {
    expect(await renderUnchangedScreen(name)).toEqual(recorded[name])
  })
})
