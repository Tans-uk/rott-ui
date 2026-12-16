/* eslint-disable react-native/no-inline-styles */
import React, {memo} from 'react'

import {useRottContext} from '../../../hooks/useRottContext'
import {Item} from '../../Item'

export const ListSkeletonItem = memo(() => {
  // Re-renders on a config change (e.g. the reference device); memo would otherwise keep old sizes.
  useRottContext()

  return (
    <Item row paddingHorizontal={8} paddingVertical={8} backgroundColor='white'>
      <Item
        skeletonShow
        skeletonStyle={{
          width: 55,
          height: 71,
        }}
      />

      <Item marginLeft={8} gap={8}>
        <Item
          width={223}
          skeletonShow
          skeletonStyle={{
            width: 223,
            height: 16,
          }}
        />

        <Item
          width={223}
          skeletonShow
          skeletonStyle={{
            width: 160,
            height: 16,
          }}
        />

        <Item
          width={223}
          skeletonShow
          skeletonStyle={{
            width: 80,
            height: 16,
          }}
        />
      </Item>
    </Item>
  )
})
