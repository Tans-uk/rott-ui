import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../__tests__/utils/testUtils'
import {Alert} from '../../features/Alert'
import {InputValidation} from '../../features/Input/components/InputValidation/components/InputValidation'
import {Label} from '../../features/Label'
import {RottProvider, themeConfig} from '../../providers'
import {colorFromVariant, textcolorFromVariant} from '../colorFromVariant'

// The global providers mock swaps themeConfig for a static copy; this file needs the live one.
jest.unmock('../../providers')

describe('colorFromVariant', () => {
  it('resolves a color added through RottProvider config', async () => {
    const {getByTestId} = await render(
      <RottProvider config={{colors: {brand: '#123456'}}}>
        <Label testID='label' variant={'brand' as any} text='Brand' />
      </RottProvider>
    )

    expect(getByTestId('label')).toHaveStyle({color: '#123456'})
  })

  it('returns an unknown name unchanged, so literal colors pass through', () => {
    expect(colorFromVariant('#abcdef' as any)).toBe('#abcdef')
  })

  it('resolves a theme color', () => {
    expect(colorFromVariant('white')).toBe('rgba(255, 255, 255, 1)')
  })

  it('keeps white text on a custom primary', async () => {
    let text = ''
    const Probe = () => {
      text = textcolorFromVariant('primary') as string

      return null
    }
    await render(
      <RottProvider config={{colors: {primary: '#123456'}}}>
        <Probe />
      </RottProvider>
    )

    expect(text).toBe('rgba(255, 255, 255, 1)')
  })

  describe('on an app palette that lacks the neutral colours', () => {
    const palette = themeConfig.colors
    const white = 'rgba(255, 255, 255, 1)'
    const grey900 = 'rgba(31, 25, 21, 1)'
    const colorOf = (node: {props: {style?: unknown}}) =>
      (StyleSheet.flatten(node.props.style as object) as {color?: string}).color

    beforeEach(() => {
      // An app's colors replace the default palette, so only the names the app lists exist.
      themeConfig.colors = {primary: '#123456', danger: '#654321'} as typeof palette
    })

    afterEach(() => {
      themeConfig.colors = palette
    })

    it('falls back to the default white and grey-900', () => {
      expect(textcolorFromVariant('primary')).toBe(white)
      expect(textcolorFromVariant('white')).toBe(grey900)
      expect(textcolorFromVariant('secondary')).toBe(grey900)
      expect(textcolorFromVariant('warning')).toBe(grey900)
      expect(textcolorFromVariant('transparent')).toBe(grey900)
    })

    it('falls back to the default colours for the outline variants', () => {
      expect(textcolorFromVariant('secondary-outline')).toBe(palette['secondary'])
      expect(textcolorFromVariant('success-outline')).toBe(palette['success'])
      expect(textcolorFromVariant('info-outline')).toBe(palette['info'])
      expect(textcolorFromVariant('warning-outline')).toBe(palette['warning'])
    })

    it('keeps the app colour for an outline variant the app defines', () => {
      expect(textcolorFromVariant('primary-outline')).toBe('#123456')
      expect(textcolorFromVariant('danger-outline')).toBe('#654321')
    })

    it('renders white text on a legacy primary alert', async () => {
      const {getByText} = await render(<Alert size='full' variant='primary' text='Saved' />)

      expect(colorOf(getByText('Saved'))).toBe(white)
    })

    it('renders the default grey-900 text on a legacy secondary or warning alert', async () => {
      for (const variant of ['secondary', 'warning'] as const) {
        const {getByText} = await render(<Alert size='full' variant={variant} text={variant} />)

        expect(colorOf(getByText(variant))).toBe(grey900)
      }
    })

    it('renders white text in an input validation message', async () => {
      const {getByText} = await render(<InputValidation name='x' variant='danger' message='Msg' />)

      expect(colorOf(getByText('Msg'))).toBe(white)
    })
  })
})
