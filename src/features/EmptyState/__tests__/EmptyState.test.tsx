import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {contrast} from '../../../__tests__/utils/contrast'
import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import {Label} from '../../Label'
import {EmptyState} from '../components'

describe('EmptyState -> Custom Component', () => {
  const testId = {
    emptyStateImageTestId: 'empty-state-image-test-id',
    emptyStateDescTestId: 'empty-state-desc-test-id',
  }
  const testTexts = {
    description: formatMessage('TEST'),
  }

  it('matches the snapshot on first render', async () => {
    const {description} = testTexts
    const renderedEmptyState = await render(
      <EmptyState name='rott-happy' description={description} />
    )

    expect(renderedEmptyState).toMatchSnapshot()
  })

  it('resolves the name prop to the bundled image', async () => {
    const {description} = testTexts
    const {emptyStateImageTestId} = testId
    const {getByTestId} = await render(<EmptyState name='rott-happy' description={description} />)

    const imageElement = getByTestId(emptyStateImageTestId)

    expect(imageElement.props.source.testUri).toMatch(/rott\/rott-happy\.png$/)
  })

  it('shows the description with the given values', async () => {
    const {description} = testTexts
    const {getByText} = await render(<EmptyState name='rott-happy' description={description} />)

    const descriptionElement = getByText(description)

    expect(descriptionElement).toBeOnTheScreen()
  })

  it('hides the description when it is not given', async () => {
    const {emptyStateDescTestId} = testId
    const {queryByTestId} = await render(<EmptyState name='rott-happy' />)

    const descriptionElement = queryByTestId(emptyStateDescTestId)

    expect(descriptionElement).not.toBeOnTheScreen()
  })

  it('shows the description when it is given as a ReactNode instead', async () => {
    const {description} = testTexts
    const {getByTestId} = await render(
      <EmptyState
        name='rott-happy'
        description={<Label testID='custom-label-test-id'>{description}</Label>}
      />
    )

    const descriptionElement = getByTestId('custom-label-test-id')

    expect(descriptionElement).toBeOnTheScreen()
  })

  describe('icon circle', () => {
    const hidden = {includeHiddenElements: true}

    it('draws a tinted circle instead of the image for an icon key', async () => {
      const {getByTestId, queryByTestId} = await render(
        <EmptyState icon='information-circle' tone='info' />
      )

      expect(queryByTestId('empty-state-image-test-id')).toBeNull()
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({
        backgroundColor: resolveTone('info').background,
        width: display.px(72),
        height: display.px(72),
        borderRadius: display.px(72) / 2,
      })
      const icon = getByTestId('mock-icon', hidden)
      expect(icon.props.fill).toBe(resolveTone('info').foreground)
      expect(icon.props.width).toBe(display.px(29))
      expect(icon.props.height).toBe(display.px(29))
    })

    it('calls an icon render function with colour and size', async () => {
      const renderIcon = jest.fn(() => <Text testID='custom-icon'>x</Text>)
      const {getByTestId} = await render(<EmptyState icon={renderIcon} />)

      expect(getByTestId('custom-icon', hidden)).toBeOnTheScreen()
      expect((renderIcon.mock.calls as any[][])[0]?.[0]).toEqual({
        color: resolveTone('primary').foreground,
        size: Math.round(display.px(72) * 0.4),
      })
    })

    it('renders nothing for an object title or description without text', async () => {
      const {queryByTestId} = await render(
        <EmptyState
          name='rott-happy'
          title={{variant: 'grey-900'} as any}
          description={{variant: 'grey-900'} as any}
        />
      )

      expect(queryByTestId('empty-state-title-test-id')).toBeNull()
      expect(queryByTestId('empty-state-desc-test-id')).toBeNull()
    })

    it('renders no image when neither icon nor name is given', async () => {
      const {queryByTestId, getByText} = await render(<EmptyState title='Nothing yet' />)

      expect(queryByTestId('empty-state-image-test-id')).toBeNull()
      expect(getByText('Nothing yet')).toBeOnTheScreen()
    })

    it('lets the inline button shrink (no minWidth) while full keeps 171', async () => {
      const {getByTestId} = await render(
        <>
          <EmptyState
            icon='information-circle'
            size='inline'
            action={{text: 'A', onPress: jest.fn(), testID: 'inl'}}
          />
          <EmptyState
            icon='information-circle'
            action={{text: 'A', onPress: jest.fn(), testID: 'ful'}}
          />
        </>
      )

      expect(StyleSheet.flatten(getByTestId('inl').props.style).minWidth).toBeUndefined()
      expect(StyleSheet.flatten(getByTestId('ful').props.style).minWidth).toBe(display.px(171))
    })

    it('uses iconSize and the inline default', async () => {
      const {getByTestId, rerenderAsync} = await render(
        <EmptyState icon='information-circle' iconSize={96} />
      )
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({
        width: display.px(96),
        height: display.px(96),
      })
      expect(getByTestId('mock-icon', hidden).props.width).toBe(display.px(38))

      await rerenderAsync(<EmptyState icon='information-circle' size='inline' />)
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({
        width: display.px(56),
        height: display.px(56),
      })
      expect(getByTestId('mock-icon', hidden).props.width).toBe(display.px(22))
    })

    it('prefers icon over name and warns once', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
      const {getByTestId, queryByTestId} = await render(
        <EmptyState name='rott-happy' icon='information-circle' />
      )

      expect(queryByTestId('empty-state-image-test-id')).toBeNull()
      expect(getByTestId('empty-state-icon-test-id', hidden)).toBeTruthy()
      expect(warn).toHaveBeenCalledTimes(1)
      const message = String(warn.mock.calls[0]?.[0])
      expect(message).toMatch(/icon/)
      expect(message).toMatch(/name/)
      warn.mockRestore()
    })

    it('warns once per mount across rerenders', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
      const element = <EmptyState name='rott-happy' icon='information-circle' />
      const {rerenderAsync} = await render(element)

      await rerenderAsync(element)
      await rerenderAsync(<EmptyState name='rott-happy' icon='information-circle' />)

      expect(warn).toHaveBeenCalledTimes(1)
      warn.mockRestore()
    })

    it('falls back for an unknown tone', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
      const {getByTestId} = await render(
        <EmptyState icon='information-circle' tone={'nope' as any} />
      )

      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({
        backgroundColor: resolveTone('neutral').background,
      })
      warn.mockRestore()
    })

    it('does not stretch in inline size', async () => {
      const {getByTestId, rerenderAsync} = await render(
        <EmptyState testID='es' icon='information-circle' size='inline' />
      )
      const flat = (id: string) => StyleSheet.flatten(getByTestId(id).props.style)
      expect(flat('es').flex).toBeUndefined()
      expect(flat('es').justifyContent).toBeUndefined()

      await rerenderAsync(<EmptyState testID='es' icon='information-circle' />)
      expect(flat('es').justifyContent).toBe('center')
    })

    it('keeps the shared size width preset for full', async () => {
      const {getByTestId} = await render(
        <EmptyState testID='es' icon='information-circle' size='full' />
      )
      const style = StyleSheet.flatten(getByTestId('es').props.style)
      expect(style.width).toBe('100%')
      expect(style.justifyContent).toBe('center')
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({
        width: display.px(72),
        height: display.px(72),
      })
    })

    it('keeps the shared size width preset for md', async () => {
      const {getByTestId} = await render(<EmptyState testID='es' name='rott-happy' size='md' />)
      expect(StyleSheet.flatten(getByTestId('es').props.style).width).toBe('50%')
    })

    it('gives inline no width, a 56 circle and no centring', async () => {
      const {getByTestId} = await render(
        <EmptyState testID='es' icon='information-circle' size='inline' />
      )
      const style = StyleSheet.flatten(getByTestId('es').props.style)
      expect(style.width).toBeUndefined()
      expect(style.justifyContent).toBeUndefined()
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({
        width: display.px(56),
        height: display.px(56),
      })
    })

    it('limits the description width in icon mode', async () => {
      const {getByTestId} = await render(
        <EmptyState icon='information-circle' description='desc' />
      )
      const label = getByTestId('empty-state-desc-test-id')
      let node = label.parent
      let maxWidth: number | undefined
      while (node && maxWidth === undefined) {
        maxWidth = StyleSheet.flatten(node.props.style)?.maxWidth
        node = node.parent
      }
      expect(maxWidth).toBe(display.px(280))
    })

    it('uses the title testID default', async () => {
      const {getByTestId} = await render(<EmptyState name='rott-happy' title={{text: 'T'}} />)

      expect(getByTestId('empty-state-title-test-id')).toBeOnTheScreen()
    })

    it('renders a title element unwrapped', async () => {
      const {getByTestId, queryByTestId} = await render(
        <EmptyState name='rott-happy' title={<Text testID='t-el'>X</Text>} />
      )

      expect(getByTestId('t-el')).toBeOnTheScreen()
      expect(queryByTestId('empty-state-title-test-id')).toBeNull()
    })

    it('still styles an object title', async () => {
      const {getByTestId} = await render(
        <EmptyState name='rott-happy' title={{text: 'T', variant: 'grey-900'}} />
      )

      expect(getByTestId('empty-state-title-test-id')).toHaveStyle({
        color: StyleSheet.flatten(
          (await render(<Label variant='grey-900'>x</Label>)).getByText('x').props.style
        ).color,
      })
    })
  })

  describe('actions', () => {
    it('renders a primary action button', async () => {
      const onPress = jest.fn()
      const {getByTestId, getByText} = await render(
        <EmptyState
          icon='information-circle'
          action={{text: 'Tekrar dene', onPress, testID: 'retry'}}
        />
      )

      expect(getByText('Tekrar dene')).toBeOnTheScreen()
      fireEvent.press(getByTestId('retry'))
      expect(onPress).toHaveBeenCalledTimes(1)
    })

    it('forwards the variant to the button', async () => {
      const plain = await render(
        <EmptyState
          icon='information-circle'
          action={{text: 'A', onPress: jest.fn(), testID: 'a'}}
        />
      )
      const plainStyle = StyleSheet.flatten(plain.getByTestId('a').props.style)
      const outlined = await render(
        <EmptyState
          icon='information-circle'
          action={{text: 'A', onPress: jest.fn(), testID: 'b', variant: 'danger'}}
        />
      )
      const outlinedStyle = StyleSheet.flatten(outlined.getByTestId('b').props.style)

      expect(outlinedStyle.backgroundColor).not.toBe(plainStyle.backgroundColor)
    })

    it('keeps the button from flexing and centres its label', async () => {
      const {getByTestId} = await render(
        <EmptyState
          icon='information-circle'
          action={{text: 'A', onPress: jest.fn(), testID: 'a'}}
        />
      )
      const style = StyleSheet.flatten(getByTestId('a').props.style)

      expect(style.flex).toBeUndefined()
      expect(style.height).toBeGreaterThan(0)
      expect(style.minWidth).toBeGreaterThanOrEqual(160)
      expect(style.justifyContent).toBe('center')
      expect(style.alignItems).toBe('center')
    })

    it('sizes the button to its label between 171 and 280', async () => {
      const long = 'Bu etiket otuz karakter uzun!!'
      const {getByTestId, getByText} = await render(
        <EmptyState
          icon='information-circle'
          action={{text: long, onPress: jest.fn(), testID: 'long'}}
        />
      )
      const style = StyleSheet.flatten(getByTestId('long').props.style)

      expect(long).toHaveLength(30)
      expect(getByText(long)).toBeOnTheScreen()
      expect(style.width).toBeUndefined()
      expect(style.paddingHorizontal).toBe(display.px(24))
      expect(style.minWidth).toBe(display.px(171))
      expect(style.maxWidth).toBe(display.px(280))
      expect(style.height).toBe(display.px(48))
    })

    it('keeps a short label at least 171 wide', async () => {
      const {getByTestId} = await render(
        <EmptyState
          icon='information-circle'
          action={{text: 'Ok', onPress: jest.fn(), testID: 'short'}}
        />
      )

      expect(StyleSheet.flatten(getByTestId('short').props.style).minWidth).toBeGreaterThanOrEqual(
        171
      )
    })

    it.each([
      ['full', 24],
      ['inline', 16],
    ] as const)(
      'puts a lone link at the same visible gap as the button (%s)',
      async (size, gap) => {
        const {getByTestId} = await render(
          <EmptyState
            icon='information-circle'
            size={size}
            secondaryAction={{text: 'Destek', onPress: jest.fn(), testID: 'help'}}
          />
        )
        const container = StyleSheet.flatten(getByTestId('empty-state-actions-test-id').props.style)
        const link = StyleSheet.flatten(getByTestId('help').props.style)

        expect(link.marginTop ?? 0).toBeGreaterThanOrEqual(0)
        expect(container.marginTop).toBe(gap - 16)
        expect(container.marginTop + (link.marginTop ?? 0) + link.paddingVertical).toBe(gap)
      }
    )

    it('gives the link a tap area of at least 44 high', async () => {
      const {getByTestId} = await render(
        <EmptyState
          icon='information-circle'
          secondaryAction={{text: 'Destek', onPress: jest.fn(), testID: 'help'}}
        />
      )
      const link = getByTestId('help')
      const style = StyleSheet.flatten(link.props.style) ?? {}
      const lineHeight = style.lineHeight ?? style.fontSize ?? 0
      const slop = (link.props.hitSlop?.top ?? 0) + (link.props.hitSlop?.bottom ?? 0)

      expect(style.flex).toBeUndefined()
      expect(lineHeight + slop + (style.paddingVertical ?? 0) * 2).toBeGreaterThanOrEqual(44)
    })

    it('renders a link action after the primary action', async () => {
      const onPress = jest.fn()
      const {getByTestId, getByText, toJSON} = await render(
        <EmptyState
          icon='information-circle'
          action={{text: 'Tekrar dene', onPress: jest.fn(), testID: 'retry'}}
          secondaryAction={{text: 'Destek', onPress, testID: 'help'}}
        />
      )

      expect(getByText('Destek')).toBeOnTheScreen()
      expect(getByTestId('help').props.accessibilityRole).toBe('button')
      fireEvent.press(getByTestId('help'))
      expect(onPress).toHaveBeenCalledTimes(1)
      const json = JSON.stringify(toJSON())
      expect(json.indexOf('"retry"')).toBeLessThan(json.indexOf('"help"'))
    })

    describe('link colour', () => {
      const linkColor = (node: {props: {style?: unknown}}) =>
        (StyleSheet.flatten(node.props.style as object) as {color?: string}).color
      const link = {text: 'Destek', onPress: jest.fn(), testID: 'help'}

      it.each([
        ['a title', {title: 'Nothing here'}],
        ['a description', {description: 'Nothing here'}],
        ['a title object without a variant', {title: {text: 'Nothing here'}}],
        ['a description object without a variant', {description: {text: 'Nothing here'}}],
      ] as const)(
        'is secondary, readable on the dark default surface, with %s',
        async (_n, extra) => {
          const {getByTestId} = await render(
            <EmptyState icon='information-circle' secondaryAction={link} {...extra} />
          )
          const color = linkColor(getByTestId('help'))

          expect(color).toBe(themeConfig.colors.secondary)
          expect(
            contrast(color as string, themeConfig.colors['grey-800'] as string)
          ).toBeGreaterThanOrEqual(4.5)
        }
      )

      it.each([
        ['a title', {title: {text: 'Nothing here', variant: 'white'}}],
        ['a description', {description: {text: 'Nothing here', variant: 'white'}}],
      ] as const)('is secondary when the app sets %s to white itself', async (_n, extra) => {
        const {getByTestId} = await render(
          <EmptyState icon='information-circle' secondaryAction={link} {...extra} />
        )

        expect(linkColor(getByTestId('help'))).toBe(themeConfig.colors.secondary)
      })

      it('is secondary when only one of title and description is white', async () => {
        const {getByTestId} = await render(
          <EmptyState
            icon='information-circle'
            title={{text: 'Nothing here', variant: 'grey-900'}}
            description={{text: 'Nothing here', variant: 'white'}}
            secondaryAction={link}
          />
        )

        expect(linkColor(getByTestId('help'))).toBe(themeConfig.colors.secondary)
      })

      it('is primary without a title or description, as on a white surface', async () => {
        const {getByTestId} = await render(
          <EmptyState icon='information-circle' secondaryAction={link} />
        )

        expect(linkColor(getByTestId('help'))).toBe(themeConfig.colors.primary)
      })

      it('is primary when the app chose the text colour', async () => {
        const {getByTestId} = await render(
          <EmptyState
            icon='information-circle'
            title={{text: 'Nothing here', variant: 'grey-900'}}
            description={{text: 'Nothing here', variant: 'grey-900'}}
            secondaryAction={link}
          />
        )

        expect(linkColor(getByTestId('help'))).toBe(themeConfig.colors.primary)
      })

      it('is primary when the app renders the title itself', async () => {
        const {getByTestId} = await render(
          <EmptyState
            icon='information-circle'
            title={<Text>Nothing here</Text>}
            secondaryAction={link}
          />
        )

        expect(linkColor(getByTestId('help'))).toBe(themeConfig.colors.primary)
      })

      it('uses the variant of the link action over every default', async () => {
        const {getByTestId} = await render(
          <EmptyState
            icon='information-circle'
            title='Nothing here'
            secondaryAction={{...link, variant: 'danger'}}
          />
        )

        expect(linkColor(getByTestId('help'))).toBe(themeConfig.colors.danger)
      })
    })

    it('renders no actions without props', async () => {
      const {queryByTestId} = await render(<EmptyState icon='information-circle' />)

      expect(queryByTestId('empty-state-actions-test-id')).toBeNull()
    })

    it('works in image mode too', async () => {
      const {getByTestId} = await render(
        <EmptyState name='rott-happy' action={{text: 'Git', onPress: jest.fn(), testID: 'go'}} />
      )

      expect(getByTestId('go')).toBeOnTheScreen()
    })
  })
})
