import {setFontScale} from '../../__tests__/utils/fontScale'
import {useLargeText} from '../useLargeText'

import {renderHookAsync} from '@testing-library/react-native'

describe('useLargeText', () => {
  afterEach(async () => {
    await setFontScale(1)
  })

  it('changes nothing at the default text size', async () => {
    const {result} = await renderHookAsync(() => useLargeText())

    expect(result.current.large).toBe(false)
    expect(result.current.shrinkToFit).toBeUndefined()
    expect(result.current.boxHeight(20)).toStrictEqual({height: 20})
  })

  it('changes nothing with a smaller text size', async () => {
    await setFontScale(0.85)
    const {result} = await renderHookAsync(() => useLargeText())

    expect(result.current.large).toBe(false)
    expect(result.current.shrinkToFit).toBeUndefined()
    expect(result.current.boxHeight(20)).toStrictEqual({height: 20})
  })

  it('shrinks one-line text back to at most the default size and lets a box grow', async () => {
    await setFontScale(2)
    const {result} = await renderHookAsync(() => useLargeText())

    expect(result.current.large).toBe(true)
    expect(result.current.shrinkToFit).toEqual({adjustsFontSizeToFit: true, minimumFontScale: 0.5})
    expect(result.current.boxHeight(20)).toStrictEqual({height: undefined, minHeight: 20})
  })

  it('follows a change of the text size while mounted', async () => {
    const {result} = await renderHookAsync(() => useLargeText())
    expect(result.current.large).toBe(false)

    await setFontScale(1.5)

    expect(result.current.large).toBe(true)
    expect(result.current.shrinkToFit?.minimumFontScale).toBeCloseTo(1 / 1.5)
  })
})
