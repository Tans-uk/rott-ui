import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {formatMessage} from '../../../libs'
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
    const renderedEmptyState = await render(<EmptyState name='phone' description={description} />)

    expect(renderedEmptyState).toMatchSnapshot()
  })

  it('starts the name prop with EMPTY', async () => {
    const {description} = testTexts
    const {emptyStateImageTestId} = testId
    const {getByTestId} = await render(<EmptyState name='phone' description={description} />)

    const imageElement = getByTestId(emptyStateImageTestId)

    expect(imageElement.props.source.testUri).toMatch(/empty-state/gim)
  })

  it('shows the description with the given values', async () => {
    const {description} = testTexts
    const {getByText} = await render(<EmptyState name='phone' description={description} />)

    const descriptionElement = getByText(description)

    expect(descriptionElement).toBeOnTheScreen()
  })

  it('hides the description when it is not given', async () => {
    const {emptyStateDescTestId} = testId
    const {queryByTestId} = await render(<EmptyState name='phone' />)

    const descriptionElement = queryByTestId(emptyStateDescTestId)

    expect(descriptionElement).not.toBeOnTheScreen()
  })

  it('shows the description when it is given as a ReactNode instead', async () => {
    const {description} = testTexts
    const {getByTestId} = await render(
      <EmptyState
        name='phone'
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
        width: 72,
        height: 72,
        borderRadius: 36,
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
      expect(renderIcon).toHaveBeenCalledWith({
        color: resolveTone('primary').foreground,
        size: 29,
      })
    })

    it('uses iconSize and the inline default', async () => {
      const {getByTestId, rerenderAsync} = await render(
        <EmptyState icon='information-circle' iconSize={96} />
      )
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({width: 96, height: 96})
      expect(getByTestId('mock-icon', hidden).props.width).toBe(display.px(38))

      await rerenderAsync(<EmptyState icon='information-circle' size='inline' />)
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({width: 56, height: 56})
      expect(getByTestId('mock-icon', hidden).props.width).toBe(display.px(22))
    })

    it('prefers icon over name and warns once', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
      const {getByTestId, queryByTestId} = await render(
        <EmptyState name='phone' icon='information-circle' />
      )

      expect(queryByTestId('empty-state-image-test-id')).toBeNull()
      expect(getByTestId('empty-state-icon-test-id', hidden)).toBeTruthy()
      expect(warn).toHaveBeenCalledTimes(1)
      const message = String(warn.mock.calls[0]?.[0])
      expect(message).toMatch(/icon/)
      expect(message).toMatch(/name/)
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
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({width: 72, height: 72})
    })

    it('keeps the shared size width preset for md', async () => {
      const {getByTestId} = await render(<EmptyState testID='es' name='phone' size='md' />)
      expect(StyleSheet.flatten(getByTestId('es').props.style).width).toBe('50%')
    })

    it('gives inline no width, a 56 circle and no centring', async () => {
      const {getByTestId} = await render(
        <EmptyState testID='es' icon='information-circle' size='inline' />
      )
      const style = StyleSheet.flatten(getByTestId('es').props.style)
      expect(style.width).toBeUndefined()
      expect(style.justifyContent).toBeUndefined()
      expect(getByTestId('empty-state-icon-test-id', hidden)).toHaveStyle({width: 56, height: 56})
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
      expect(maxWidth).toBe(280)
    })

    it('uses the title testID default', async () => {
      const {getByTestId} = await render(<EmptyState name='phone' title={{text: 'T'}} />)

      expect(getByTestId('empty-state-title-test-id')).toBeOnTheScreen()
    })

    it('renders a title element unwrapped', async () => {
      const {getByTestId, queryByTestId} = await render(
        <EmptyState name='phone' title={<Text testID='t-el'>X</Text>} />
      )

      expect(getByTestId('t-el')).toBeOnTheScreen()
      expect(queryByTestId('empty-state-title-test-id')).toBeNull()
    })

    it('still styles an object title', async () => {
      const {getByTestId} = await render(
        <EmptyState name='phone' title={{text: 'T', variant: 'grey-900'}} />
      )

      expect(getByTestId('empty-state-title-test-id')).toHaveStyle({
        color: StyleSheet.flatten(
          (await render(<Label variant='grey-900'>x</Label>)).getByText('x').props.style
        ).color,
      })
    })
  })
})
