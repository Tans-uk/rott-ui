import React, {useEffect, useRef, type FC} from 'react'

import {ActivityIndicator} from 'react-native'

import {AlertDialog} from '..'
import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Button} from '../../Button'
import {EmptyState} from '../../EmptyState'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Separator} from '../../Separator'
import {type AlertDialogModel, type AlertDialogResult} from '../models'

/** Internal prop set by the provider; not part of the public AlertDialogModel. */
interface AlertDialogComponentProps extends AlertDialogModel {
  onResult?: (value: AlertDialogResult) => void
}

export const AlertDialogComponent: FC<AlertDialogComponentProps> = ({
  id,
  title,
  text,
  emptyState,
  icon,
  buttons = {
    cancelButton: {
      text: 'COMMON.CANCEL',
      variant: 'danger',
      onPress: undefined,
    },
    confirmButton: undefined,
  },
  showActivityIndicator,
  autoClose,
  onResult,
}) => {
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()

  const hasMoreThanTwoButtons = Array.isArray(buttons)

  // Every close that is not a button press (hide, autoClose, outside tap, back, replacement by
  // the same id) ends with this component unmounting or receiving a new onResult, so the cleanup
  // resolves the "closed" value. The provider ignores any call after the first.
  const closedValue = hasMoreThanTwoButtons ? undefined : false
  // The resolve is deferred one microtask so a React StrictMode remount (cleanup, then setup with
  // the same onResult, no real close) can cancel it. A new onResult (same-id replacement) does not
  // cancel the old dialog's pending resolve.
  const pendingClose = useRef<{onResult: typeof onResult; cancelled: boolean} | null>(null)
  useEffect(() => {
    const pending = pendingClose.current
    if (pending && pending.onResult === onResult) pending.cancelled = true

    return () => {
      if (!onResult) return
      const token = {onResult, cancelled: false}
      pendingClose.current = token
      Promise.resolve().then(() => {
        if (!token.cancelled) onResult(closedValue)
      })
    }
  }, [onResult, closedValue])

  let autoCloseTimer: ReturnType<typeof setTimeout> | null = null
  useEffect(() => {
    if (autoClose) {
      autoCloseTimer = setTimeout(() => {
        AlertDialog.hide(id)
      }, autoClose)
    }

    return () => {
      if (autoCloseTimer) clearTimeout(autoCloseTimer)
    }
  }, [autoClose])

  return (
    <Item
      testID='alert-dialog-test-id'
      alignItemsCenter
      justifyContentCenter
      width={display.setWidth(80)}
      borderRadius={16}
      backgroundColor={themeConfig.colors['grey-100']}>
      {showActivityIndicator && (
        <Item marginTop={24}>
          <ActivityIndicator size='large' color={themeConfig.colors.primary} />
        </Item>
      )}

      {title && (
        <>
          <Item justifyContentCenter alignItemsCenter height={55}>
            <Label
              variant='grey-900'
              fontFamily='Markpro-Bold'
              textCenter
              fontSize='xl'
              fontWeight={700}>
              {title}
            </Label>
          </Item>

          <Separator orientation='horizontal' variant='neutral-alpha-200' size='full' />
        </>
      )}

      <Item
        size='full'
        paddingHorizontal={16}
        paddingTop={emptyState ? 0 : icon ? 24 : 16}
        paddingBottom={emptyState || icon ? 24 : 16}
        justifyContentCenter
        alignItemsCenter>
        {emptyState && (
          <EmptyState
            name={
              emptyState?.icon !== undefined ? undefined : (emptyState?.name ?? 'general-warning')
            }
            icon={emptyState?.icon}
            tone={emptyState?.tone}
            iconSize={emptyState?.iconSize}
            action={emptyState?.action}
            secondaryAction={emptyState?.secondaryAction}
            size={emptyState?.size}
            width={emptyState?.width ?? 152}
            height={emptyState?.width ?? 152}
          />
        )}

        {icon && (
          <Icon
            name={icon?.name ?? 'WARNING'}
            width={icon?.width ?? 64}
            height={icon?.height ?? 64}
            variant={icon.variant}
          />
        )}

        <Item
          size='full'
          justifyContentCenter
          alignItemsCenter
          marginTop={icon ? 8 : 0}
          marginHorizontal={16}>
          <Label variant='grey-900' fontFamily='Markpro' textCenter fontSize='lg' fontWeight={500}>
            {text}
          </Label>
        </Item>
      </Item>

      <Separator orientation='horizontal' variant='neutral-alpha-200' size='full' />

      {buttons && (
        <Item row={!hasMoreThanTwoButtons} size='full' justifyContentCenter alignItemsCenter>
          {!hasMoreThanTwoButtons && buttons?.cancelButton && (
            <Button
              testID={buttons?.cancelButton?.testID || 'alert-dialog-cancel-button-test-id'}
              variant='transparent'
              color={buttons?.cancelButton?.variant || 'danger'}
              fontSize='lg'
              fontWeight={500}
              onPress={() => {
                onResult?.(false)
                !!buttons?.cancelButton?.onPress && buttons.cancelButton.onPress()

                AlertDialog.hide(id)
              }}>
              {formatMessage(buttons.cancelButton.text)}
            </Button>
          )}

          {!hasMoreThanTwoButtons && buttons?.confirmButton && (
            <Separator width={1} orientation='vertical' height={55} variant='neutral-alpha-200' />
          )}

          {!hasMoreThanTwoButtons && buttons?.confirmButton && (
            <Button
              testID={buttons?.confirmButton?.testID || 'alert-dialog-confirm-button-test-id'}
              variant='transparent'
              color={buttons?.confirmButton?.variant || 'danger'}
              fontSize='lg'
              fontWeight={500}
              onPress={() => {
                onResult?.(true)
                !!buttons?.confirmButton?.onPress && buttons.confirmButton.onPress()

                if (buttons?.confirmButton?.closeOnPress) AlertDialog.hide(id)
              }}>
              {formatMessage(buttons.confirmButton.text)}
            </Button>
          )}

          {hasMoreThanTwoButtons &&
            buttons &&
            buttons
              // Keep each button's index in the array the caller passed (null slots count).
              .map((button, originalIndex) => ({button, originalIndex}))
              .filter(({button}) => !!button)
              .map(({button, originalIndex}, index) => {
                const {text: buttonText, variant: buttonVariant, onPress: buttonOnPress} = button!

                return (
                  // The button list is fixed for the lifetime of a dialog and never
                  // reorders, and button labels may repeat, so the index is the only
                  // key guaranteed to stay unique.
                  // eslint-disable-next-line react/no-array-index-key
                  <Item key={`button-${text?.toSeoFriendly()}-${index}`}>
                    <Item row height={56}>
                      <Button
                        variant='transparent'
                        color={buttonVariant}
                        fontSize='lg'
                        fontWeight={500}
                        onPress={() => {
                          onResult?.(originalIndex)
                          !!buttonOnPress && buttonOnPress()

                          AlertDialog.hide(id)
                        }}>
                        {formatMessage(buttonText)}
                      </Button>
                    </Item>

                    {buttons.length - 1 !== index && (
                      <Separator orientation='horizontal' size='full' variant='neutral-alpha-200' />
                    )}
                  </Item>
                )
              })}
        </Item>
      )}
    </Item>
  )
}
