import {resetPosture} from '../__fixtures__/postures'
import {
  fullScreenNames,
  ordinaryPhones,
  renderFullScreen,
  resetPhone,
} from '../__fixtures__/unchangedFullScreen'
// The output of the sources from before a fullScreen modal knew about a Duo (commit a8c4af8). A
// notch and a Dynamic Island give the same one.
// Only the maxFontSizeMultiplier of the bar labels and the accessibility props of the modal (its
// body and close button) changed since. The plain phone was recorded with the top inset of a notch
// (47); it has 20 now, which only the Container's top space shows.
import recorded from '../__fixtures__/unchangedFullScreen.json'
import {act} from '../../__tests__/utils/testUtils'

afterEach(async () => {
  resetPhone()
  await act(async () => resetPosture())
})

describe.each(Object.keys(ordinaryPhones) as (keyof typeof ordinaryPhones)[])(
  'a fullScreen modal off a Duo renders what it did before (%s)',
  (phone) => {
    it.each(fullScreenNames)('%s', async (name) => {
      const expected = recorded[phone === 'plain' ? 'plain' : 'notch']

      expect(await renderFullScreen(name, phone)).toEqual(expected[name as keyof typeof expected])
    })
  }
)
