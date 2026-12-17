import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {RottProvider, themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import {Avatar} from '../components'
import {avatarSizeNormalizer} from '../utils'

import {fireEvent} from '@testing-library/react-native'

const iconProps: any[] = []
jest.mock('../../Icon', () => {
  const actual = jest.requireActual('../../Icon')

  return {
    ...actual,
    Icon: (props: any) => {
      iconProps.push(props)

      return actual.Icon(props)
    },
  }
})

const hidden = {includeHiddenElements: true}
const photo = {uri: 'https://example.com/a.png'}

describe('Avatar', () => {
  beforeEach(() => {
    iconProps.length = 0
  })

  it('keeps the failure for a new source object with the same uri', async () => {
    const {getByTestId, queryByTestId, rerenderAsync} = await render(
      <Avatar name='Ayşe Nur Demir' source={{uri: photo.uri}} />
    )
    fireEvent(getByTestId('avatar-image-test-id'), 'error')
    await rerenderAsync(<Avatar name='Ayşe Nur Demir' source={{uri: photo.uri}} />)
    expect(queryByTestId('avatar-image-test-id')).toBeNull()
    expect(getByTestId('avatar-initials-test-id')).toBeOnTheScreen()
  })

  it('shows the photo when source is set', async () => {
    const {getByTestId, queryByTestId} = await render(
      <Avatar name='Ayşe Nur Demir' source={photo} />
    )
    expect(getByTestId('avatar-image-test-id')).toBeOnTheScreen()
    expect(queryByTestId('avatar-initials-test-id')).toBeNull()
  })

  it('falls back to initials when the photo fails', async () => {
    const {getByTestId, queryByTestId, getByText} = await render(
      <Avatar name='Ayşe Nur Demir' source={photo} />
    )
    fireEvent(getByTestId('avatar-image-test-id'), 'error')
    expect(queryByTestId('avatar-image-test-id')).toBeNull()
    expect(getByTestId('avatar-initials-test-id')).toBeOnTheScreen()
    expect(getByText('AD')).toBeOnTheScreen()
  })

  it('retries a new source after a failure', async () => {
    const {getByTestId, queryByTestId, rerenderAsync} = await render(
      <Avatar name='Ayşe Nur Demir' source={photo} />
    )
    fireEvent(getByTestId('avatar-image-test-id'), 'error')
    expect(queryByTestId('avatar-image-test-id')).toBeNull()
    await rerenderAsync(
      <Avatar name='Ayşe Nur Demir' source={{uri: 'https://example.com/b.png'}} />
    )
    expect(getByTestId('avatar-image-test-id')).toBeOnTheScreen()
  })

  it('crops the photo with resizeMode cover', async () => {
    const {getByTestId} = await render(<Avatar name='Ayşe Nur Demir' source={photo} />)
    expect(getByTestId('avatar-image-test-id').props.resizeMode).toBe('cover')
  })

  it.each([
    ['an empty uri', {uri: ''}],
    ['a null uri', {uri: null as any}],
    ['a whitespace uri', {uri: '   '}],
    ['an undefined uri', {uri: undefined as any}],
  ])('falls back to initials for %s', async (_label, source) => {
    const {getByTestId, queryByTestId, getByText} = await render(
      <Avatar name='Ayşe Nur Demir' source={source} />
    )
    expect(queryByTestId('avatar-image-test-id')).toBeNull()
    expect(getByTestId('avatar-initials-test-id')).toBeOnTheScreen()
    expect(getByText('AD')).toBeOnTheScreen()
  })

  it('shows the icon when the photo fails and there is no name', async () => {
    const {getByTestId, queryByTestId} = await render(<Avatar source={photo} />)
    fireEvent(getByTestId('avatar-image-test-id'), 'error')
    expect(queryByTestId('avatar-image-test-id')).toBeNull()
    expect(getByTestId('avatar-icon-test-id', hidden)).toBeTruthy()
  })

  it('uses the provider language', async () => {
    const {getByText} = await render(<Avatar name='istanbul' />, {
      wrapper: ({children}: any) => (
        <RottProvider config={{options: {language: {name: 'tr-TR'}}} as any}>
          {children}
        </RottProvider>
      ),
    })
    expect(getByText('İ')).toBeOnTheScreen()
  })

  it('shows the user icon without a name', async () => {
    const {getByTestId, queryByTestId} = await render(<Avatar />)
    const icon = getByTestId('mock-icon', hidden)
    expect(icon.props.fill).toBe(resolveTone('primary', 'soft').foreground)
    expect(queryByTestId('avatar-initials-test-id')).toBeNull()
    expect(getByTestId('avatar-icon-test-id', hidden)).toBeTruthy()
  })

  it('shows the icon for a name without letters, still named by it', async () => {
    const {getByTestId, queryByTestId} = await render(<Avatar testID='avatar' name='😀 🐶' />)
    expect(getByTestId('avatar-icon-test-id', hidden)).toBeTruthy()
    expect(queryByTestId('avatar-initials-test-id')).toBeNull()
    expect(getByTestId('avatar').props.accessibilityLabel).toBe('😀 🐶')
  })

  it('treats a blank name as no name', async () => {
    const {getByTestId, queryByTestId} = await render(<Avatar name='   ' />)
    expect(getByTestId('avatar-icon-test-id', hidden)).toBeTruthy()
    expect(queryByTestId('avatar-initials-test-id')).toBeNull()
  })

  it('uses a custom icon', async () => {
    iconProps.length = 0
    await render(<Avatar icon={'arrow-left' as any} />)
    expect(iconProps.at(-1)).toMatchObject({
      name: 'arrow-left',
      color: resolveTone('primary', 'soft').foreground,
    })
  })

  it('maps sizes', async () => {
    expect(avatarSizeNormalizer()).toBe(44)
    expect(avatarSizeNormalizer('xs')).toBe(24)
    expect(avatarSizeNormalizer('full')).toBe(120)
    expect(avatarSizeNormalizer(40)).toBe(40)
    const {getByTestId} = await render(<Avatar testID='avatar' name='A' />)
    expect(getByTestId('avatar')).toHaveStyle({
      width: display.normalize(44),
      height: display.normalize(44),
      borderRadius: display.normalize(44) / 2,
    })
  })

  it('uses tone colours and overrides', async () => {
    const {getByTestId, getByText, rerenderAsync} = await render(
      <Avatar testID='avatar' name='Ali Veli' />
    )
    expect(getByTestId('avatar')).toHaveStyle({
      backgroundColor: resolveTone('primary', 'soft').background,
    })
    expect(getByText('AV')).toHaveStyle({color: resolveTone('primary', 'soft').foreground})

    await rerenderAsync(<Avatar testID='avatar' name='Ali Veli' tone={'nope' as any} />)
    expect(getByTestId('avatar')).toHaveStyle({
      backgroundColor: resolveTone('neutral', 'soft').background,
    })

    await rerenderAsync(
      <Avatar testID='avatar' name='Ali Veli' backgroundColor='grey-200' color='grey-900' />
    )
    expect(getByTestId('avatar')).toHaveStyle({backgroundColor: themeConfig.colors['grey-200']})
    expect(getByText('AV')).toHaveStyle({color: themeConfig.colors['grey-900']})
  })

  it('draws a border with the shared props', async () => {
    const {getByTestId} = await render(
      <Avatar testID='avatar' name='A' borderWidth={2} borderColor='white' />
    )
    expect(getByTestId('avatar')).toHaveStyle({
      borderWidth: 2,
      borderColor: themeConfig.colors.white,
    })
  })

  it('is one accessible image', async () => {
    const {getByTestId, rerenderAsync} = await render(
      <Avatar testID='avatar' name='Ayşe Nur Demir' />
    )
    expect(getByTestId('avatar').props.accessible).toBe(true)
    expect(getByTestId('avatar').props.accessibilityRole).toBe('image')
    expect(getByTestId('avatar').props.accessibilityLabel).toBe('Ayşe Nur Demir')

    await rerenderAsync(<Avatar testID='avatar' name='Ayşe' accessibilityLabel='Profil' />)
    expect(getByTestId('avatar').props.accessibilityLabel).toBe('Profil')

    await rerenderAsync(<Avatar testID='avatar' />)
    expect(getByTestId('avatar').props.accessibilityLabel).toBeUndefined()
  })

  it('scales the initials with the circle', async () => {
    const {getByTestId} = await render(<Avatar name='Ali Veli' />)
    expect(getByTestId('avatar-initials-test-id')).toHaveStyle({
      fontSize: display.normalize(Math.round(44 * 0.4)),
    })
  })

  it('treats a null name as no name', async () => {
    const {getByTestId, queryByTestId} = await render(<Avatar name={null as any} />)
    expect(getByTestId('avatar-icon-test-id', hidden)).toBeTruthy()
    expect(queryByTestId('avatar-initials-test-id')).toBeNull()
  })

  it('keeps the circle round with heightNormalizeBased', async () => {
    const {getByTestId} = await render(<Avatar testID='avatar' name='A' heightNormalizeBased />)
    const {width, height} = StyleSheet.flatten(getByTestId('avatar').props.style)
    expect(width).toBe(height)
  })

  it('remembers every failed photo', async () => {
    const b = {uri: 'https://example.com/b.png'}
    const {getByTestId, queryByTestId, rerenderAsync} = await render(
      <Avatar name='Ali Veli' source={photo} />
    )
    fireEvent(getByTestId('avatar-image-test-id'), 'error')
    await rerenderAsync(<Avatar name='Ali Veli' source={b} />)
    fireEvent(getByTestId('avatar-image-test-id'), 'error')
    await rerenderAsync(<Avatar name='Ali Veli' source={photo} />)
    expect(queryByTestId('avatar-image-test-id')).toBeNull()
    expect(getByTestId('avatar-initials-test-id')).toBeOnTheScreen()
  })

  it('ignores the system text size for the initials', async () => {
    const {getByTestId} = await render(<Avatar name='Ali Veli' />)
    expect(getByTestId('avatar-initials-test-id').props.allowFontScaling).toBe(false)
  })
})
