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
  // Text is >=14 high; 16 + 16 vertical padding gives a 44pt tap area.
  link: {paddingVertical: 16, paddingHorizontal: 12},
  linkAfterAction: {marginTop: 4},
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
          flex={0}
          size={{width: 'md', height: 'md'}}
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
          flex={0}
          onPress={secondaryAction.onPress}
          style={action ? [styles.link, styles.linkAfterAction] : styles.link}>
          {secondaryAction.text}
        </Label>
      )}
    </Item>
  )
}
