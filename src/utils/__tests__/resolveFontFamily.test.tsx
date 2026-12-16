import React from 'react'

import {fontFamilyNormalizer} from '../../features/Label/utils'
import {RottProvider} from '../../providers/RottProvider'
import {resolveFontFamily} from '../resolveFontFamily'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

describe('resolveFontFamily', () => {
  it('resolves a role to its default font', async () => {
    await renderAsync(<RottProvider />)

    expect(resolveFontFamily('light')).toBe('PublicSans-Light')
    expect(resolveFontFamily('regular')).toBe('PublicSans-Regular')
    expect(resolveFontFamily('medium')).toBe('PublicSans-Medium')
    expect(resolveFontFamily('semiBold')).toBe('PublicSans-SemiBold')
    expect(resolveFontFamily('bold')).toBe('PublicSans-Bold')
    expect(resolveFontFamily('extraBold')).toBe('PublicSans-ExtraBold')
    expect(resolveFontFamily('display')).toBe('BricolageGrotesque-ExtraBold')
  })

  it('maps a role at call time and keeps the other roles', async () => {
    const {rerenderAsync} = await renderAsync(
      <RottProvider config={{fontFamilies: {bold: 'Inter-Bold'}}} />
    )
    expect(resolveFontFamily('bold')).toBe('Inter-Bold')
    expect(resolveFontFamily('medium')).toBe('PublicSans-Medium')

    await rerenderAsync(<RottProvider />)
    expect(resolveFontFamily('bold')).toBe('PublicSans-Bold')
  })

  it('returns a name that is not a role unchanged', async () => {
    await renderAsync(<RottProvider />)

    // an app that still links its own copy of a font keeps working
    expect(resolveFontFamily('Inter-Bold')).toBe('Inter-Bold')
    expect(resolveFontFamily('Custom')).toBe('Custom')
  })

  it('does not resolve names inherited from Object.prototype', async () => {
    await renderAsync(<RottProvider />)

    expect(resolveFontFamily('constructor')).toBe('constructor')
    expect(resolveFontFamily('toString')).toBe('toString')
    expect(resolveFontFamily('__proto__')).toBe('__proto__')
  })

  it('does not follow a chain of mappings', async () => {
    await renderAsync(
      <RottProvider config={{fontFamilies: {A: 'B', B: 'C'}} as {fontFamilies: any}} />
    )

    expect(resolveFontFamily('A')).toBe('B')
  })
})

describe('fontFamilyNormalizer', () => {
  it('maps a weight to a role', () => {
    expect([300, 400, 500, 600, 700, 900].map((w) => fontFamilyNormalizer(w as any))).toEqual([
      'light',
      'regular',
      'medium',
      'semiBold',
      'bold',
      'extraBold',
    ])
    expect([100, 200, 800].map((w) => fontFamilyNormalizer(w as any))).toEqual([
      'light',
      'light',
      'extraBold',
    ])
  })

  it('keeps normal and bold relative to the numeric weights', () => {
    expect(fontFamilyNormalizer('normal')).toBe('semiBold')
    expect(fontFamilyNormalizer('bold')).toBe('bold')
    expect(fontFamilyNormalizer()).toBe('medium')
  })
})
