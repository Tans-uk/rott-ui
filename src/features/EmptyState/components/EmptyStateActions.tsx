import React, {type FC} from 'react'

import {StyleSheet} from 'react-native'

import type {Size} from '../../../models'
import {Button} from '../../Button'
import {Item} from '../../Item'
import {Label} from '../../Label'
import type {EmptyStateAction, EmptyStateLinkAction} from '../models'

interface EmptyStateActionsProps {
  action?: EmptyStateAction
  secondaryAction?: EmptyStateLinkAction
  size?: Size | 'inline'
}

const styles = StyleSheet.create({
  full: {marginTop: 24},
  inline: {marginTop: 16},
  link: {marginTop: 12},
})

/** Primary button and optional link action below the description. Renders nothing without actions. */
export const EmptyStateActions: FC<EmptyStateActionsProps> = ({action, secondaryAction, size}) => {
  if (!action && !secondaryAction) {
    return null
  }

  return (
    <Item
      testID='empty-state-actions-test-id'
      alignItemsCenter
      style={size === 'inline' ? styles.inline : styles.full}>
      {action && (
        <Button
          testID={action.testID}
          text={action.text}
          variant={action.variant}
          size={{height: 'md'}}
          onPress={action.onPress}
        />
      )}
      {secondaryAction && (
        <Label
          testID={secondaryAction.testID}
          variant='primary'
          fontSize='md'
          fontFamily='Markpro-Bold'
          accessibilityRole='button'
          onPress={secondaryAction.onPress}
          style={action ? styles.link : undefined}>
          {secondaryAction.text}
        </Label>
      )}
    </Item>
  )
}
