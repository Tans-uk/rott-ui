import {defaultThemeConfig, themeConfig} from '../../../providers'
import {colorFromVariant} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import {getAlertColors, isLegacyAlert} from '../utils'

const base = {text: 'Hello', size: 'md' as const, variant: 'primary' as const}

describe('isLegacyAlert', () => {
  it('is true for the original props', () => {
    expect(isLegacyAlert(base)).toBe(true)
  })

  it('stays true when only a tone is added', () => {
    expect(isLegacyAlert({...base, tone: 'success'})).toBe(true)
  })

  it.each([
    ['title', {title: 'Title'}],
    ['action', {action: {text: 'Retry', onPress: jest.fn()}}],
    ['onClose', {onClose: jest.fn()}],
    ['autoDismissMs', {autoDismissMs: 3000}],
    ['appearance', {appearance: 'soft' as const}],
    ['announce', {announce: true}],
  ])('is false when %s is set', (_name, extra) => {
    expect(isLegacyAlert({...base, ...extra})).toBe(false)
  })
})

describe('getAlertColors', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('resolves a soft tone', () => {
    expect(getAlertColors({appearance: 'soft', tone: 'success'})).toEqual(
      resolveTone('success', 'soft')
    )
  })

  it('resolves a built-in variant as a solid tone', () => {
    expect(getAlertColors({appearance: 'solid', variant: 'danger'})).toEqual(
      resolveTone('danger', 'solid')
    )
  })

  it('treats a non-tone variant as neutral without warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)

    expect(getAlertColors({appearance: 'soft', variant: 'grey-800'})).toEqual(
      resolveTone('neutral', 'soft')
    )
    expect(warn).not.toHaveBeenCalled()
  })

  it('keeps the legacy colours without an appearance', () => {
    const white =
      (themeConfig.colors as Record<string, string>).white ?? defaultThemeConfig.colors.white

    expect(getAlertColors({variant: 'warning'})).toEqual({
      background: colorFromVariant('warning'),
      foreground: white,
    })
  })
})
