import React from 'react'

import {StyleSheet} from 'react-native'

import {contrast} from '../../../__tests__/utils/contrast'
import {render} from '../../../__tests__/utils/testUtils'
import {Alert} from '../components'

import {within} from '@testing-library/react-native'

describe('Alert component', () => {
  const testId = {
    alertTestId: 'alert-test-id',
    leftIconTestId: 'alert-left-icon',
    rightIconTestId: 'alert-right-icon',
  }

  it('matches the snapshot once rendered', async () => {
    const alert = await render(<Alert text='Test Alert' size='full' variant='warning' />)

    expect(alert).toMatchSnapshot()
  })

  it('is shown once rendered', async () => {
    const {alertTestId} = testId
    const {getByTestId} = await render(<Alert text='Test Alert' size='full' variant='warning' />)

    const alertComponent = getByTestId(alertTestId)

    expect(alertComponent).toBeOnTheScreen()
  })

  it('has a left icon and a text area', async () => {
    const {alertTestId, leftIconTestId} = testId
    const {getByTestId} = await render(
      <Alert text='Test Alert' size='full' variant='warning' leftIcon={{name: 'warning-error'}} />
    )

    const alertComponent = getByTestId(alertTestId)
    const leftIconComponent = getByTestId(leftIconTestId)

    expect(alertComponent).toBeOnTheScreen()
    expect(leftIconComponent).toBeOnTheScreen()
  })

  it('does not show the left icon', async () => {
    const {alertTestId, leftIconTestId} = testId
    const {queryByTestId, getByTestId} = await render(
      <Alert text='Test Alert' size='full' variant='warning' />
    )

    const alertComponent = getByTestId(alertTestId)
    const leftIconComponent = queryByTestId(leftIconTestId)

    expect(alertComponent).toBeOnTheScreen()
    expect(leftIconComponent).not.toBeOnTheScreen()
  })

  it('has a right icon and a text area', async () => {
    const {alertTestId, rightIconTestId} = testId
    const {getByTestId} = await render(
      <Alert text='Test Alert' size='full' variant='warning' rightIcon={{name: 'warning-error'}} />
    )

    const alertComponent = getByTestId(alertTestId)
    const rightIconComponent = getByTestId(rightIconTestId)

    expect(alertComponent).toBeOnTheScreen()
    expect(rightIconComponent).toBeOnTheScreen()
  })

  it('does not show the right icon', async () => {
    const {alertTestId, rightIconTestId} = testId
    const {queryByTestId, getByTestId} = await render(
      <Alert text='Test Alert' size='full' variant='warning' />
    )

    const alertComponent = getByTestId(alertTestId)
    const rightIconComponent = queryByTestId(rightIconTestId)

    expect(alertComponent).toBeOnTheScreen()
    expect(rightIconComponent).not.toBeOnTheScreen()
  })

  it('has both left and right icon areas', async () => {
    const {alertTestId, leftIconTestId, rightIconTestId} = testId
    const {getByTestId} = await render(
      <Alert
        text='Test Alert'
        size='full'
        variant='warning'
        leftIcon={{name: 'warning-error'}}
        rightIcon={{name: 'warning-error'}}
      />
    )

    const alertComponent = getByTestId(alertTestId)
    const leftIconComponent = getByTestId(leftIconTestId)
    const rightIconComponent = getByTestId(rightIconTestId)

    expect(alertComponent).toBeOnTheScreen()
    expect(leftIconComponent).toBeOnTheScreen()
    expect(rightIconComponent).toBeOnTheScreen()
  })

  describe('legacy bar readability', () => {
    it.each(['primary', 'secondary', 'danger', 'success', 'warning', 'info', 'mint'] as const)(
      'text and icons on %s reach 4.5:1',
      async (variant) => {
        const {getByTestId, getByText} = await render(
          <Alert
            text='Readable'
            size='full'
            variant={variant}
            leftIcon={{name: 'warning-error'}}
            rightIcon={{name: 'warning-error'}}
          />
        )
        const background = StyleSheet.flatten(getByTestId('alert-test-id').props.style)
          .backgroundColor as string
        const text = StyleSheet.flatten(getByText('Readable').props.style).color as string

        expect(contrast(background, text)).toBeGreaterThanOrEqual(4.5)
        for (const id of ['alert-left-icon', 'alert-right-icon']) {
          expect(
            contrast(
              background,
              within(getByTestId(id)).getByTestId('mock-icon').props.fill as string
            )
          ).toBeGreaterThanOrEqual(4.5)
        }
      }
    )

    it('lets an explicit icon variant win', async () => {
      const {getByTestId} = await render(
        <Alert
          text='x'
          size='full'
          variant='warning'
          leftIcon={{name: 'warning-error', variant: 'primary'}}
        />
      )

      expect(within(getByTestId('alert-left-icon')).getByTestId('mock-icon').props.fill).toBe(
        'rgba(163, 60, 8, 1)'
      )
    })
  })
})
