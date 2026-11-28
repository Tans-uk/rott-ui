import React from 'react'

import {Badge} from '../../features/Badge/components'
import {resolveTone} from '../../utils/resolveTone'
import type {TThemeTone} from '../theme'

// Compile-time checks: `yarn typecheck` fails if any of these stop type-checking.
describe('TThemeTone typing', () => {
  it('accepts built-in, custom and arbitrary string tones without a cast', () => {
    const fromApi: string = 'pending'
    const assigned: TThemeTone = fromApi

    const elements = [
      <Badge key='a' label='a' tone='success' />,
      <Badge key='b' label='b' tone='vip' />,
      <Badge key='c' label='c' tone={fromApi} />,
      <Badge key='d' label='d' tone={assigned} />,
    ]

    expect(elements).toHaveLength(4)
    expect(resolveTone('success')).toBeDefined()
    expect(resolveTone('vip')).toBeDefined()
    expect(resolveTone(fromApi)).toBeDefined()
  })
})
