import React from 'react'

import {RottProvider} from '../../providers/RottProvider'
import {resolveFontFamily} from '../resolveFontFamily'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

describe('resolveFontFamily', () => {
  it('returns the name when nothing is mapped', async () => {
    await renderAsync(<RottProvider />)

    expect(resolveFontFamily('Markpro-Bold')).toBe('Markpro-Bold')
  })

  it('maps a name at call time and keeps unmapped names', async () => {
    const {rerenderAsync} = await renderAsync(
      <RottProvider config={{fontFamilies: {'Markpro-Bold': 'Inter-Bold'}}} />
    )
    expect(resolveFontFamily('Markpro-Bold')).toBe('Inter-Bold')
    expect(resolveFontFamily('Markpro-Medium')).toBe('Markpro-Medium')
    expect(resolveFontFamily('Custom')).toBe('Custom')

    await rerenderAsync(<RottProvider />)
    expect(resolveFontFamily('Markpro-Bold')).toBe('Markpro-Bold')
  })

  it('does not follow a chain of mappings', async () => {
    await renderAsync(
      <RottProvider config={{fontFamilies: {A: 'B', B: 'C'}} as {fontFamilies: any}} />
    )

    expect(resolveFontFamily('A')).toBe('B')
  })
})
