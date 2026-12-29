import {resetPosture} from '../__fixtures__/postures'
import {
  fullScreenNames,
  ordinaryPhones,
  renderFullScreen,
} from '../__fixtures__/unchangedFullScreen'
// The output of the sources from before a fullScreen modal knew about a Duo (commit a8c4af8).
// Only the maxFontSizeMultiplier of the bar labels and the accessibility props of the modal (its
// body and close button) changed since, and the element that set the system bars, which draws
// nothing now, the two empty containers for toasts went, the modal has an onShow, and its card is a
// plain view without the handlers of a Pressable. The plain phone was recorded with the top inset of
// a notch (47); it has 20 now, which only the Container's top space shows.
import recorded from '../__fixtures__/unchangedFullScreen.json'
import {act} from '../../__tests__/utils/testUtils'

/**
 * A Dynamic Island was recorded with the inset of a notch and gave the same output. With its own
 * inset only the Container's top space differs: in Jest's window, 750 wide, the header's 54 points
 * are 104, more than the inset.
 */
const dynamicIsland: typeof recorded.notch = JSON.parse(
  JSON.stringify(recorded.notch),
  (key, value) =>
    key === 'height' && value === ordinaryPhones.notch.top
      ? ordinaryPhones.dynamicIsland.top
      : value
)
const expected = {...recorded, dynamicIsland}

afterEach(() => act(async () => resetPosture()))

describe.each(Object.keys(ordinaryPhones) as (keyof typeof ordinaryPhones)[])(
  'a fullScreen modal off a Duo renders what it did before (%s)',
  (phone) => {
    it.each(fullScreenNames)('%s', async (name) => {
      const output = expected[phone]

      expect(await renderFullScreen(name, phone)).toEqual(output[name as keyof typeof output])
    })
  }
)
