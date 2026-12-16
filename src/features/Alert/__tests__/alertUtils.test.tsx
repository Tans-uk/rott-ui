import React from 'react'

import {defaultThemeConfig, RottProvider, themeConfig} from '../../../providers'
import {colorFromVariant} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import {getAlertColors, isLegacyAlert} from '../utils'

import {renderAsync} from '@testing-library/react-native'

// The global providers mock swaps themeConfig for a static copy; the custom tone needs the live one.
jest.unmock('../../../providers')
jest.unmock('../../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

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

  it.each([
    ['title is an empty string', {title: ''}],
    ['announce is false', {announce: false}],
    ['autoDismissMs is 0', {autoDismissMs: 0}],
    ['autoDismissMs is negative', {autoDismissMs: -1}],
    ['autoDismissMs is NaN', {autoDismissMs: NaN}],
    ['autoDismissMs is Infinity', {autoDismissMs: Infinity}],
    ['every opt-in prop is explicitly undefined', {title: undefined, action: undefined}],
  ])('stays legacy when %s', (_name, extra) => {
    expect(isLegacyAlert({...base, ...extra})).toBe(true)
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

  it('lets tone win over variant when both are given', () => {
    expect(getAlertColors({appearance: 'soft', tone: 'success', variant: 'danger'})).toEqual(
      resolveTone('success', 'soft')
    )
  })

  it('uses a variant that names a custom tone as the tone', async () => {
    await renderAsync(
      <RottProvider config={{tones: {brand: {background: '#010203', foreground: '#040506'}}}} />
    )

    expect(getAlertColors({appearance: 'soft', variant: 'brand' as any})).toEqual({
      background: '#010203',
      foreground: '#040506',
    })
  })

  it('keeps the legacy bar colours without an appearance, with readable text', () => {
    const white =
      (themeConfig.colors as Record<string, string>).white ?? defaultThemeConfig.colors.white

    expect(getAlertColors({variant: 'danger'})).toEqual({
      background: colorFromVariant('danger'),
      foreground: white,
    })
    expect(getAlertColors({variant: 'warning'})).toEqual({
      background: colorFromVariant('warning'),
      foreground: themeConfig.colors['grey-900'],
    })
  })
})
