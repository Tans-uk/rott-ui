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
    expect(result.current.boxHeight(20)).toStrictEqual({height: 20})
  })

  it('changes nothing with a smaller text size', async () => {
    await setFontScale(0.85)
    const {result} = await renderHookAsync(() => useLargeText())

    expect(result.current.large).toBe(false)
    expect(result.current.boxHeight(20)).toStrictEqual({height: 20})
  })

  it('lets a box grow with its text', async () => {
    await setFontScale(2)
    const {result} = await renderHookAsync(() => useLargeText())

    expect(result.current.large).toBe(true)
    expect(result.current.boxHeight(20)).toStrictEqual({height: undefined, minHeight: 20})
  })

  it('follows a change of the text size while mounted', async () => {
    const {result} = await renderHookAsync(() => useLargeText())
    expect(result.current.large).toBe(false)

    await setFontScale(1.5)

    expect(result.current.large).toBe(true)
    expect(result.current.boxHeight(20)).toStrictEqual({height: undefined, minHeight: 20})
  })
})
