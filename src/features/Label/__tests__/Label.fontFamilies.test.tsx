import React from 'react'

import {StyleSheet} from 'react-native'

import {RottProvider} from '../../../providers/RottProvider'
import {CommonItem} from '../../Common/components/CommonItem'
import {OtpInput} from '../../Input/components'
import {DefaultInput} from '../../Input/components/DefaultInput'
import {DateInputStyles} from '../../Input/styles'
import {Label} from '../components'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../../providers')
jest.unmock('../../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const fontFamilies = {
  bold: 'Inter-Bold',
  medium: 'Inter-Medium',
}

const styleFont = {fontFamily: 'Custom-Medium'}

const withFonts = (ui: React.ReactElement) => (
  <RottProvider config={{fontFamilies: fontFamilies as any}}>{ui}</RottProvider>
)

describe('fontFamilies through Label', () => {
  it('maps an explicit fontFamily', async () => {
    const {getByText} = await renderAsync(withFonts(<Label fontFamily='bold'>a</Label>))

    expect(StyleSheet.flatten(getByText('a').props.style).fontFamily).toBe('Inter-Bold')
  })

  it('maps the family derived from fontWeight', async () => {
    const {getByText} = await renderAsync(withFonts(<Label fontWeight={500}>a</Label>))

    // 500 normalises to the medium role
    expect(StyleSheet.flatten(getByText('a').props.style).fontFamily).toBe('Inter-Medium')
  })

  it('maps the default family', async () => {
    const {getByText} = await renderAsync(withFonts(<Label>a</Label>))

    expect(StyleSheet.flatten(getByText('a').props.style).fontFamily).toBe('Inter-Medium')
  })

  it('keeps a family that is not in the map', async () => {
    const {getByText} = await renderAsync(withFonts(<Label fontFamily='Inter-Black'>a</Label>))

    expect(StyleSheet.flatten(getByText('a').props.style).fontFamily).toBe('Inter-Black')
  })

  it('does not map a font given through style', async () => {
    const {getByText} = await renderAsync(
      withFonts(
        <Label fontFamily='bold' style={styleFont}>
          a
        </Label>
      )
    )

    expect(StyleSheet.flatten(getByText('a').props.style).fontFamily).toBe('Custom-Medium')
  })

  it('is unchanged without a map', async () => {
    const {getByText} = await renderAsync(
      <RottProvider>
        <Label fontFamily='bold'>a</Label>
      </RottProvider>
    )

    expect(StyleSheet.flatten(getByText('a').props.style).fontFamily).toBe('PublicSans-Bold')
  })
})

describe('fontFamilies through inputs', () => {
  it('maps the text input family', async () => {
    const {getByTestId} = await renderAsync(
      withFonts(<DefaultInput name='x' accessibilityLabel='Field' />)
    )

    expect(StyleSheet.flatten(getByTestId('default-input-test-id').props.style).fontFamily).toBe(
      'Inter-Medium'
    )
  })

  it('keeps a font given through the input style', async () => {
    const {getByTestId} = await renderAsync(
      withFonts(<DefaultInput name='x' accessibilityLabel='Field' style={styleFont} />)
    )

    expect(StyleSheet.flatten(getByTestId('default-input-test-id').props.style).fontFamily).toBe(
      'Custom-Medium'
    )
  })

  it('maps the OTP cell text family', async () => {
    const {getByText} = await renderAsync(
      withFonts(<OtpInput name='otp' length={4} defaultValue='7' />)
    )

    const cellText = getByText('7', {includeHiddenElements: true})
    expect(StyleSheet.flatten(cellText.props.style).fontFamily).toBe('Inter-Medium')
  })
})

describe('font roles through Label', () => {
  it('resolves a role to its default font', async () => {
    const {getByText} = await renderAsync(
      <RottProvider>
        <Label fontFamily='bold'>a</Label>
        <Label fontFamily='display'>d</Label>
      </RottProvider>
    )

    expect(StyleSheet.flatten(getByText('a').props.style).fontFamily).toBe('PublicSans-Bold')
    expect(StyleSheet.flatten(getByText('d').props.style).fontFamily).toBe(
      'BricolageGrotesque-ExtraBold'
    )
  })

  it('passes a font name that is not a role through', async () => {
    const {getByText} = await renderAsync(
      <RottProvider>
        <Label fontFamily='Inter-Bold'>a</Label>
      </RottProvider>
    )

    expect(StyleSheet.flatten(getByText('a').props.style).fontFamily).toBe('Inter-Bold')
  })
})

describe('fontFamilies through other font users', () => {
  it('maps the DateInput pressable text style', async () => {
    await renderAsync(withFonts(<Label>a</Label>))

    expect(DateInputStyles().pressableTextStyle.fontFamily).toBe('Inter-Medium')
  })

  it('maps a family passed to a CommonItem sub title once', async () => {
    const {getByTestId} = await renderAsync(
      withFonts(
        <CommonItem
          title='t'
          value='v'
          subTitle={{text: 's', fontFamily: 'medium', fontWeight: 400}}
        />
      )
    )

    expect(StyleSheet.flatten(getByTestId('subtitle-test-id').props.style).fontFamily).toBe(
      'Inter-Medium'
    )
  })
})
