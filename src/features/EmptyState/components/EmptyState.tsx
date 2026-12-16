import React, {isValidElement, useEffect, type FC, type ReactNode} from 'react'

import {StyleSheet} from 'react-native'

import {display} from '../../../utils'
import {Image} from '../../Image'
import {Item} from '../../Item'
import {Label} from '../../Label'
import type {EmptyStateProps} from '../models'
import {EmptyStateActions} from './EmptyStateActions'
import {EmptyStateIcon} from './EmptyStateIcon'

declare const __DEV__: boolean

const styles = StyleSheet.create({
  iconFull: {marginBottom: 20},
  iconInline: {marginBottom: 12},
})

/**
 * EmptyState - empty or result screen with an image or a tone-tinted icon circle
 *
 * @param name Image to show
 * @param icon Icon key or render function; replaces the image with a tinted circle
 * @param tone Theme tone of the icon circle (default `primary`)
 * @param iconSize Circle diameter (default 72, 56 when `size` is `inline`)
 * @param size Shared width preset; `'inline'` switches to the compact layout
 * @param description Description text
 * @param title Heading text
 * @param action Primary button below the description (`text`, `onPress`, optional `variant`, `testID`)
 * @param secondaryAction Link-style action under the primary one (`text`, `onPress`, optional `testID`)
 *
 * @returns The rendered empty state
 */

export const EmptyState: FC<EmptyStateProps> = ({
  name,
  description,
  title,
  testID,
  backgroundColor,
  width,
  height,
  imageProps,
  icon,
  tone,
  iconSize,
  size,
  action,
  secondaryAction,
  ...props
}) => {
  const inline = size === 'inline'
  const hasIcon = icon !== undefined

  const conflict = hasIcon && name !== undefined
  // Scaled at render time so the active reference device applies.
  const descriptionStyle = hasIcon ? {maxWidth: display.px(280)} : undefined

  useEffect(() => {
    if (conflict && typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn(
        '[rott-ui] EmptyState: both `icon` and `name` are set; `icon` wins and `name` is ignored.'
      )
    }
  }, [conflict])

  const titleObject =
    title && typeof title === 'object' && !isValidElement(title) ? (title as any) : undefined
  const descriptionObject =
    description && typeof description === 'object' && !isValidElement(description)
      ? (description as any)
      : undefined

  return (
    <Item
      testID={testID}
      justifyContentCenter={!inline}
      alignItemsCenter
      size={inline ? undefined : size}
      backgroundColor={backgroundColor}
      {...props}>
      {hasIcon ? (
        <Item style={inline ? styles.iconInline : styles.iconFull}>
          <EmptyStateIcon icon={icon} tone={tone} diameter={iconSize ?? (inline ? 56 : 72)} />
        </Item>
      ) : name !== undefined ? (
        <Image
          {...imageProps}
          name={name}
          resizeMode='contain'
          width={width ?? 220}
          height={height ?? 220}
          testID='empty-state-image-test-id'
          overflowHidden
        />
      ) : null}

      {title && !(titleObject && titleObject.text === undefined) && (
        <Item>
          {typeof title === 'string' || titleObject ? (
            <Label
              variant={titleObject?.variant ?? 'white'}
              fontSize={titleObject?.fontSize ?? 'xl'}
              fontFamily={titleObject?.fontFamily ?? 'Markpro-Bold'}
              fontWeight={titleObject?.fontWeight ?? 400}
              testID={titleObject?.testID ?? 'empty-state-title-test-id'}
              textCenter
              marginBottom={8}>
              {titleObject ? titleObject.text : (title as string)}
            </Label>
          ) : (
            <>{title as ReactNode}</>
          )}
        </Item>
      )}

      {description && !(descriptionObject && descriptionObject.text === undefined) && (
        <Item alignItemsCenter style={descriptionStyle}>
          {typeof description === 'string' || descriptionObject ? (
            <Label
              marginBottom={8}
              variant={descriptionObject?.variant ?? 'white'}
              fontSize={descriptionObject?.fontSize ?? 'lg'}
              fontFamily={descriptionObject?.fontFamily ?? 'Markpro-Medium'}
              fontWeight={descriptionObject?.fontWeight ?? 400}
              textCenter
              testID={descriptionObject?.testID ?? 'empty-state-desc-test-id'}>
              {descriptionObject ? descriptionObject.text : (description as string)}
            </Label>
          ) : (
            <>{description as ReactNode}</>
          )}
        </Item>
      )}

      <EmptyStateActions action={action} secondaryAction={secondaryAction} size={size} />
    </Item>
  )
}
