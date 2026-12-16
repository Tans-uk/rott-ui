import React, {type FC} from 'react'

import {StyleSheet} from 'react-native'

import type {Size} from '../../../models'
import {display} from '../../../utils'
import {Button} from '../../Button'
import {Item} from '../../Item'
import {Label} from '../../Label'
import type {EmptyStateAction, EmptyStateLinkAction} from '../models'

interface EmptyStateActionsProps {
  action?: EmptyStateAction
  secondaryAction?: EmptyStateLinkAction
  size?: Size | 'inline'
  /** The text above is the library's white default, so the surface is dark. */
  onDarkSurface?: boolean
}

const styles = StyleSheet.create({
  full: {marginTop: 24},
  inline: {marginTop: 16},
  // A lone link's 16pt tap padding supplies the gap, so the container margin shrinks by 16.
  fullLink: {marginTop: 8},
  inlineLink: {marginTop: 0},
  // Text is >=14 high; 16 + 16 vertical padding gives a 44pt tap area.
  link: {paddingVertical: 16, paddingHorizontal: 12},
  linkAfterAction: {marginTop: 4},
})

// Scaled at render time so the active reference device applies.
const buttonStyle = () => ({
  width: undefined,
  minWidth: display.px(171),
  maxWidth: display.px(280),
  paddingHorizontal: display.px(24),
})
// No minWidth so the button can shrink inside a narrow container.
const buttonInlineStyle = () => ({
  width: undefined,
  maxWidth: display.px(280),
  paddingHorizontal: display.px(24),
})

/** Primary button (sizes to its label, 171-280pt) and optional link action below the description. Renders nothing without actions. */
export const EmptyStateActions: FC<EmptyStateActionsProps> = ({
  action,
  secondaryAction,
  size,
  onDarkSurface,
}) => {
  if (!action && !secondaryAction) {
    return null
  }

  const inline = size === 'inline'
  const containerStyle =
    action || !secondaryAction
      ? inline
        ? styles.inline
        : styles.full
      : inline
        ? styles.inlineLink
        : styles.fullLink

  return (
    <Item testID='empty-state-actions-test-id' alignItemsCenter style={containerStyle}>
      {action && (
        <Button
          testID={action.testID}
          text={action.text}
          variant={action.variant}
          flex={0}
          size={{height: 'md'}}
          style={inline ? buttonInlineStyle() : buttonStyle()}
          onPress={action.onPress}
        />
      )}
      {secondaryAction && (
        <Label
          testID={secondaryAction.testID}
          variant={secondaryAction.variant ?? (onDarkSurface ? 'secondary' : 'primary')}
          fontSize='md'
          fontFamily='bold'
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
