import {
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../../../layout/__fixtures__/postures'
import {themeConfig} from '../../../providers/RottProvider'
import {display} from '../../../utils'
import {modalHeightPercentageNormalizer} from '../components/SelectInput/utils'

const {referenceDevice} = themeConfig

afterEach(() => {
  resetPosture()
  themeConfig.referenceDevice = referenceDevice
})

/** What Modal makes of the percentage. */
const points = (percentage: number) => display.normalize(display.setHeight(percentage))

describe('SelectInput sheet height on a Duo', () => {
  // On an ordinary 390 x 844 iPhone: (339 * 100) / 844 + 1 percent, which is 347.4 points, and
  // Jest's two pixels per point round that up.
  it.each(Object.keys(postures) as PostureName[])(
    '%s: the points of an ordinary iPhone',
    (name) => {
      setPosture(name)

      expect(points(modalHeightPercentageNormalizer(2, true, false, 72))).toBe(348)
    }
  )

  it('does not depend on the shape of the reference device', () => {
    setPosture('upright')
    themeConfig.referenceDevice = {width: 390, height: 1688}

    // 339 reference units are 170 points of 844, so 20.1% and 1 more, of 1688.
    expect(modalHeightPercentageNormalizer(2, true, false, 72)).toBeCloseTo((170 * 100) / 844 + 1)
  })
})
