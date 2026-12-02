import {StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {display} from '../../../utils'

export const ToggleStyles = (size: 'sm' | 'md' = 'md') => {
  const isSmall = size === 'sm'

  return StyleSheet.create({
    toggleContainer: {
      width: display.px(isSmall ? 52 : 64),
      height: display.px(32),
      borderRadius: 16,
      justifyContent: 'center',
    },
    toggleDisabled: {
      opacity: 0.4,
    },
    toggleWheelStyle: {
      width: display.px(isSmall ? 26 : 23),
      height: display.px(isSmall ? 26 : 23),
      backgroundColor: themeConfig.colors.white,
      borderRadius: display.px(isSmall ? 26 : 23),
      borderWidth: display.px(2),
      borderColor: themeConfig.colors['neutral-alpha-200'],
    },
  })
}
