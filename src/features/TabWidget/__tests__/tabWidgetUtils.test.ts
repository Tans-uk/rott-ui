import {AccessibilityInfo} from 'react-native'

import {useReduceMotion} from '../../../hooks/useReduceMotion'
import {themeConfig} from '../../../providers'
import {resolveTone, resolveToneAccent} from '../../../utils/resolveTone'
import {
  animateTo,
  DEFAULT_ANIMATION_DURATION,
  getSegmentColors,
  resolveIndicatorDuration,
  resolveTabWidgetMode,
} from '../utils'

import {act, renderHook} from '@testing-library/react-native'

import {withTiming} from 'react-native-reanimated'

const colors = themeConfig.colors as Record<string, string>

describe('resolveIndicatorDuration', () => {
  it('defaults to 200 and keeps valid durations', () => {
    expect(DEFAULT_ANIMATION_DURATION).toBe(200)
    expect(resolveIndicatorDuration(undefined, false)).toBe(200)
    expect(resolveIndicatorDuration(350, false)).toBe(350)
    expect(resolveIndicatorDuration(0, false)).toBe(0)
  })

  it('returns 0 for negative and non-finite values', () => {
    expect(resolveIndicatorDuration(-5, false)).toBe(0)
    expect(resolveIndicatorDuration(NaN, false)).toBe(0)
    expect(resolveIndicatorDuration(Infinity, false)).toBe(0)
  })

  it('returns 0 when reduce motion is on', () => {
    expect(resolveIndicatorDuration(350, true)).toBe(0)
  })
})

describe('animateTo', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns the target without animating at zero duration', () => {
    expect(animateTo(10, 0)).toBe(10)
    expect(withTiming).not.toHaveBeenCalled()
  })

  it('animates with withTiming otherwise', () => {
    animateTo(10, 200)
    expect(withTiming).toHaveBeenCalledWith(10, {duration: 200})
  })
})

describe('getSegmentColors', () => {
  let warn: jest.SpyInstance

  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    warn.mockRestore()
  })

  it('outline + neutral: white indicator, no border', () => {
    const result = getSegmentColors({appearance: 'outline', tone: 'neutral'})
    expect(result.indicator).toBe(colors.white)
    expect(result.indicatorBorder).toBeUndefined()
    expect(result.selectedText).toBe(resolveTone('neutral').foreground)
  })

  it('outline + primary: accent border', () => {
    const result = getSegmentColors({appearance: 'outline', tone: 'primary'})
    expect(result.indicator).toBe(colors.white)
    expect(result.indicatorBorder).toBe(resolveToneAccent('primary'))
    expect(result.selectedText).toBe(resolveTone('primary').foreground)
  })

  it('soft + primary uses the tone soft colours', () => {
    const result = getSegmentColors({appearance: 'soft', tone: 'primary'})
    expect(result.indicator).toBe(resolveTone('primary').background)
    expect(result.selectedText).toBe(resolveTone('primary').foreground)
    expect(result.indicatorBorder).toBeUndefined()
  })

  it('soft + neutral uses the neutral solid background, distinct from the track', () => {
    const result = getSegmentColors({appearance: 'soft', tone: 'neutral'})
    expect(result.indicator).toBe(resolveTone('neutral', 'solid').background)
    expect(result.indicator).not.toBe(result.track)
  })

  it('solid + primary uses the tone solid colours', () => {
    const result = getSegmentColors({appearance: 'solid', tone: 'primary'})
    expect(result.indicator).toBe(resolveTone('primary', 'solid').background)
    expect(result.selectedText).toBe(resolveTone('primary', 'solid').foreground)
  })

  it('track is grey-100 unless backgroundColor is given', () => {
    expect(getSegmentColors({appearance: 'outline', tone: 'neutral'}).track).toBe(
      colors['grey-100']
    )
    expect(
      getSegmentColors({appearance: 'outline', tone: 'neutral', backgroundColor: '#123456'}).track
    ).toBe('#123456')
  })

  it('unselected text is neutral-alpha-700', () => {
    expect(getSegmentColors({appearance: 'solid', tone: 'primary'}).unselectedText).toBe(
      colors['neutral-alpha-700']
    )
  })
})

describe('useReduceMotion', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('reads the initial setting', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({remove: jest.fn()} as never)
    const {result} = renderHook(() => useReduceMotion())
    expect(result.current).toBe(false)
    await act(async () => {})
    expect(result.current).toBe(true)
  })

  it('follows reduceMotionChanged and unsubscribes on unmount', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
    const remove = jest.fn()
    let handler: (enabled: boolean) => void = () => {}
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((
      name: string,
      cb: (enabled: boolean) => void
    ) => {
      if (name === 'reduceMotionChanged') handler = cb

      return {remove}
    }) as never)
    const {result, unmount} = renderHook(() => useReduceMotion())
    await act(async () => {})
    expect(result.current).toBe(false)
    act(() => handler(true))
    expect(result.current).toBe(true)
    unmount()
    expect(remove).toHaveBeenCalled()
  })
})

describe('resolveTabWidgetMode', () => {
  const base = {variant: 'underline' as const, pager: true, hasTabs: false, tabViewAvailable: true}

  it.each([
    [{}, 'pager', false],
    [{hasTabs: true, tabViewAvailable: false}, 'plain', true],
    [{hasTabs: true, pager: false}, 'plain', false],
    [{variant: 'segmented' as const}, 'plain', false],
    [{variant: 'segmented' as const, hasTabs: true}, 'pager', false],
    [{variant: 'segmented' as const, tabViewAvailable: false}, 'plain', false],
    // An unknown variant (e.g. from untyped JS) keeps today's pager.
    [{variant: 'pill' as unknown as 'underline'}, 'pager', false],
  ])('%j -> %s (warn %s)', (override, mode, warnMissing) => {
    expect(resolveTabWidgetMode({...base, ...override})).toEqual({mode, warnMissing})
  })
})
