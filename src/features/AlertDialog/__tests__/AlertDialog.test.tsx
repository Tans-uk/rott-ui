import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {AlertDialogComponent} from '../components/AlertDialogComponent'
import type {AlertDialogProps} from '../models'

const mockLessThanOrEqualTwoButtons: AlertDialogProps = {
  title: formatMessage('TEST.WITH.PARAM', {testText: 'Test Title'}),
  text: formatMessage('TEST.WITH.PARAM', {testText: 'Test Text'}),
  icon: {
    name: 'qr-transfer',
    width: 64,
    height: 64,
    variant: 'success',
  },
  buttons: {
    cancelButton: {
      text: 'COMMON.CANCEL',
      onPress: jest.fn(),
      variant: 'danger',
    },
    confirmButton: {
      text: 'COMMON.OK',
      onPress: jest.fn(),
      variant: 'primary',
    },
  },
  showActivityIndicator: true,
  visible: true,
  testID: 'alert-dialog-test-id',
}

const mockMoreThanTwoButtons: AlertDialogProps = {
  title: formatMessage('TEST.WITH.PARAM', {testText: 'Test Title'}),
  text: formatMessage('TEST.WITH.PARAM', {testText: 'Test Text'}),
  icon: {
    name: 'qr-transfer',
    width: 64,
    height: 64,
    variant: 'success',
  },
  buttons: [
    {
      text: 'COMMON.CANCEL',
      onPress: jest.fn(),
      variant: 'danger',
    },
    {
      text: 'COMMON.OK',
      onPress: jest.fn(),
      variant: 'primary',
    },
    {
      text: 'COMMON.BACK',
      onPress: jest.fn(),
      variant: 'primary',
    },
  ],
  showActivityIndicator: true,
  visible: true,
  testID: 'alert-dialog-test-id',
}

describe('AlertDialogComponent', () => {
  const testId = {
    alertDialogTestId: 'alert-dialog-test-id',
  }

  it('should match snapshot on first render', async () => {
    const {alertDialogTestId} = testId

    const renderedAlertDialog = await render(
      <AlertDialogComponent visible testID={alertDialogTestId} {...mockLessThanOrEqualTwoButtons} />
    )

    expect(renderedAlertDialog.toJSON()).toMatchSnapshot()
  })

  it('renders the title and text correctly', async () => {
    const {alertDialogTestId} = testId
    const {getByText} = await render(
      <AlertDialogComponent visible testID={alertDialogTestId} {...mockLessThanOrEqualTwoButtons} />
    )

    const title = getByText(formatMessage('TEST.WITH.PARAM', {testText: 'Test Title'}), {
      exact: true,
    })
    const text = getByText(formatMessage('TEST.WITH.PARAM', {testText: 'Test Text'}), {
      exact: true,
    })

    expect(title).toBeOnTheScreen()
    expect(text).toBeOnTheScreen()
  })

  it('renders the alert dialog correctly with two buttons', async () => {
    const {alertDialogTestId} = testId
    const {getByText} = await render(
      <AlertDialogComponent visible testID={alertDialogTestId} {...mockLessThanOrEqualTwoButtons} />
    )

    const confirmButton = getByText(formatMessage('COMMON.OK'))
    const cancelButton = getByText(formatMessage('COMMON.CANCEL'))

    expect(confirmButton).toBeOnTheScreen()
    expect(cancelButton).toBeOnTheScreen()
  })

  it('renders the alert dialog correctly with two or more buttons', async () => {
    const {alertDialogTestId} = testId
    const {getByText} = await render(
      <AlertDialogComponent visible testID={alertDialogTestId} {...mockMoreThanTwoButtons} />
    )

    const confirmButton = getByText(formatMessage('COMMON.OK'))
    const cancelButton = getByText(formatMessage('COMMON.CANCEL'))
    const backButton = getByText(formatMessage('COMMON.BACK'))

    expect(confirmButton).toBeOnTheScreen()
    expect(cancelButton).toBeOnTheScreen()
    expect(backButton).toBeOnTheScreen()
  })

  it('falls back to the rott-curious image for an empty state without a name', async () => {
    const {getByTestId} = await render(
      <AlertDialogComponent title='Title' text='Text' emptyState={{}} />
    )

    expect(JSON.stringify(getByTestId('empty-state-image-test-id').props.source)).toContain(
      'rott-curious'
    )
  })

  it('keeps the image an app asks for', async () => {
    const {getByTestId} = await render(
      <AlertDialogComponent title='Title' text='Text' emptyState={{name: 'rott-sad'}} />
    )

    expect(JSON.stringify(getByTestId('empty-state-image-test-id').props.source)).toContain(
      'rott-sad'
    )
  })

  it('keeps the primary link colour on its white surface', async () => {
    const {getByTestId} = await render(
      <AlertDialogComponent
        title='Title'
        text='Text'
        emptyState={{secondaryAction: {text: 'Help', onPress: jest.fn(), testID: 'help'}}}
      />
    )

    expect(StyleSheet.flatten(getByTestId('help').props.style).color).toBe(
      themeConfig.colors.primary
    )
  })

  describe('empty state size', () => {
    const imageSize = async (emptyState: object) => {
      const {getByTestId} = await render(
        <AlertDialogComponent title='Title' text='Text' emptyState={emptyState} />
      )
      const style = StyleSheet.flatten(getByTestId('empty-state-image-test-id').props.style)

      return {width: style.width, height: style.height}
    }

    it('uses the height an app asks for', async () => {
      expect(await imageSize({width: 100, height: 60})).toEqual({
        width: display.normalize(100),
        height: display.normalize(60),
      })
    })

    it('lets the height follow the width when only the width is given', async () => {
      expect(await imageSize({width: 100})).toEqual({
        width: display.normalize(100),
        height: display.normalize(100),
      })
    })

    it('falls back to 152 by 152 when neither is given', async () => {
      expect(await imageSize({})).toEqual({
        width: display.normalize(152),
        height: display.normalize(152),
      })
    })
  })
})
