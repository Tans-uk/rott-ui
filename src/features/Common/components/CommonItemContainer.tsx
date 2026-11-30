import React, {memo, type FC, type PropsWithChildren} from 'react'

import {Item} from '../../Item'

interface CommonItemContainerProps extends PropsWithChildren {
  width?: number
  height?: number
  flex?: number
}

export const CommonItemContainer: FC<CommonItemContainerProps> = memo(
  ({children, width, height, flex}) => {
    return (
      <Item width={width} height={height} flex={flex}>
        {children}
      </Item>
    )
  }
)
