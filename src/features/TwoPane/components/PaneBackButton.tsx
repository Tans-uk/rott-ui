import React, {type FC} from 'react'

import {StyleSheet} from 'react-native'

import {formatMessage} from '../../../libs'
import type {Variant} from '../../../models'
import {sideBarMetrics} from '../../Container/utils'
import {Icon} from '../../Icon'
import {Pressable} from '../../Pressable'

interface PaneBackButtonProps {
  testID: string
  onPress: () => void
  /** The colour that is readable on what is behind the button. */
  iconVariant: Variant
}

const styles = StyleSheet.create({
  button: {flex: 0, alignItems: 'center', justifyContent: 'center'},
})

/** Back from the second pane, in the side bar or in the row above the pane. */
export const PaneBackButton: FC<PaneBackButtonProps> = ({testID, onPress, iconVariant}) => {
  const size = sideBarMetrics.buttonSize()

  return (
    <Pressable
      testID={testID}
      accessibilityRole='button'
      accessibilityLabel={formatMessage('COMMON.BACK')}
      style={[styles.button, {width: size, height: size}]}
      onPress={onPress}>
      <Icon name='chevron-left' width={24} height={24} strokeWidth={2} variant={iconVariant} />
    </Pressable>
  )
}
