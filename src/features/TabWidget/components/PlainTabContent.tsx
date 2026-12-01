/* eslint-disable react-native/no-inline-styles */
import React, {useRef, type FC, type JSX} from 'react'

import {View} from 'react-native'

interface PlainTabContentProps {
  testID: string
  tabs?: JSX.Element[]
  index: number
}

/** Renders the selected tab; visited tabs stay mounted and are hidden while inactive. */
export const PlainTabContent: FC<PlainTabContentProps> = ({testID, tabs, index}) => {
  const visited = useRef(new Set<number>())
  visited.current.add(index)

  if (!tabs) return null

  return (
    <>
      {tabs.map((tab, i) => {
        if (!visited.current.has(i)) return null
        const active = i === index

        return (
          <View
            // eslint-disable-next-line react/no-array-index-key -- scenes are positional
            key={i}
            testID={`${testID}-scene-${i}`}
            style={active ? {flex: 1} : {display: 'none'}}
            accessibilityElementsHidden={!active}
            importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}>
            {tab}
          </View>
        )
      })}
    </>
  )
}
