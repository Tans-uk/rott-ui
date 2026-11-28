import React, {type FC} from 'react'

import {StyleSheet} from 'react-native'

import type {TThemeTone} from '../../../theme/theme'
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
  const glyph = Math.round(diameter * 0.4)

  return (
    <Item
      testID='empty-state-icon-test-id'
      accessible={false}
      importantForAccessibility='no-hide-descendants'
      accessibilityElementsHidden
      style={[
        styles.circle,
        {
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor: background,
        },
      ]}>
      {typeof icon === 'function' ? (
        icon({color: foreground, size: glyph})
      ) : (
        <Icon name={icon} width={glyph} height={glyph} color={foreground} />
      )}
    </Item>
  )
}
