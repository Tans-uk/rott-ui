import {Platform} from 'react-native'

import {gradientStops} from '../gradientStops'

describe('gradientStops', () => {
  afterEach(() => jest.restoreAllMocks())

  it.each<[(string | number)[], [number, string, number][]]>([
    [
      ['#ff0000', 'white', '#00f'],
      [
        [0, '#ff0000', 1],
        [0.5, '#ffffff', 1],
        [1, '#0000ff', 1],
      ],
    ],
    [
      ['red', 'blue'],
      [
        [0, '#ff0000', 1],
        [1, '#0000ff', 1],
      ],
    ],
    [
      ['red'],
      [
        [0, '#ff0000', 1],
        [1, '#ff0000', 1],
      ],
    ],
    [
      ['transparent', 'red'],
      [
        [0, '#000000', 0],
        [1, '#ff0000', 1],
      ],
    ],
    [
      [0, 0xff0000ff],
      [
        [0, '#000000', 0],
        [1, '#ff0000', 1],
      ],
    ],
    [[], []],
  ])('spreads %j', (colors, stops) => {
    expect(gradientStops(colors).map((s) => [s.offset, s.stopColor, s.stopOpacity])).toEqual(stops)
  })

  it('keeps a half transparent colour', () => {
    expect(gradientStops(['rgba(255,255,255,0.6)'])[0]!.stopOpacity).toBeCloseTo(0.6, 2)
  })

  it('leaves out a colour it cannot read and spreads the rest', () => {
    expect(gradientStops(['red', 'no-colour', 'blue'])).toEqual(gradientStops(['red', 'blue']))
  })

  // processColor returns a signed number there, so an opaque colour is negative.
  it('reads the colours of Android', () => {
    const elsewhere = gradientStops(['white', 'rgba(0,0,0,0.3)'])
    jest.replaceProperty(Platform, 'OS', 'android')

    expect(gradientStops(['white', 'rgba(0,0,0,0.3)'])).toEqual(elsewhere)
  })
})
