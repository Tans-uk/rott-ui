import React, {createElement, type FC} from 'react'

import {StyleSheet} from 'react-native'

import type {TThemeTone} from '../../../theme/theme'
import {display} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import {Icon, type IconKeys} from '../../Icon'
import {Item} from '../../Item'
import type {EmptyStateIconRender} from '../models'

interface EmptyStateIconProps {
  icon: IconKeys | EmptyStateIconRender
  tone?: TThemeTone
  diameter: number
}

const styles = StyleSheet.create({
  circle: {alignItems: 'center', justifyContent: 'center'},
})

/** Round, tone-tinted container for an icon key or a render function. Hidden from accessibility. */
export const EmptyStateIcon: FC<EmptyStateIconProps> = ({icon, tone = 'primary', diameter}) => {
  const {background, foreground} = resolveTone(tone, 'soft')
  const scaled = display.px(diameter)
  const glyph = Math.round(scaled * 0.4)
  // Icon scales its own width and height through display.px, so it gets the unscaled size.
  const iconGlyph = Math.round(diameter * 0.4)

  return (
    <Item
      testID='empty-state-icon-test-id'
      accessible={false}
      importantForAccessibility='no-hide-descendants'
      accessibilityElementsHidden
      style={[
        styles.circle,
        {
          width: scaled,
          height: scaled,
          borderRadius: scaled / 2,
          backgroundColor: background,
        },
      ]}>
      {typeof icon === 'function' ? (
        createElement(icon as FC<{color: string; size: number}>, {color: foreground, size: glyph})
      ) : (
        <Icon name={icon} width={iconGlyph} height={iconGlyph} color={foreground} />
      )}
    </Item>
  )
}
