import React, {memo, type FC, type PropsWithChildren} from 'react'

import {useRottContext} from '../../../hooks/useRottContext'
import {Item} from '../../Item'

interface CommonItemContainerProps extends PropsWithChildren {
  width?: number
  height?: number
  flex?: number
}

export const CommonItemContainer: FC<CommonItemContainerProps> = memo(
  ({children, width, height, flex}) => {
    // Re-renders on a config change (e.g. the reference device); memo would otherwise keep old sizes.
    useRottContext()

    return (
      <Item width={width} height={height} flex={flex}>
        {children}
      </Item>
    )
  }
)
