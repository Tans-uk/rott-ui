import React, {type FC} from 'react'

import {gradientStops} from '../utils/gradientStops'

import Svg, {Defs, LinearGradient, Rect, Stop} from 'react-native-svg'

interface SkeletonGradientProps {
  /** Real points, not a size of the reference device. */
  width: number
  /** Real points, not a size of the reference device. */
  height: number
  colors: (string | number)[]
}

/** The colours of a Skeleton, spread from left to right. Internal; not exported. */
export const SkeletonGradient: FC<SkeletonGradientProps> = ({width, height, colors}) => {
  const stops = gradientStops(colors)
  // Without a stop the rectangle would be black on Android.
  if (!(width > 0 && height > 0) || stops.length === 0) return null

  return (
    // Svg cuts a size to whole points, and on Android a size is often not a whole number.
    // Rounded up and then limited, it has exactly the size it is given.
    <Svg
      width={Math.ceil(width)}
      height={Math.ceil(height)}
      style={{maxWidth: width, maxHeight: height}}>
      <Defs>
        {/* An id is known inside its own Svg only, so all skeletons can use the same one. */}
        <LinearGradient id='colors' x1='0%' y1='0%' x2='100%' y2='0%'>
          {stops.map((stop) => (
            <Stop key={stop.offset} {...stop} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width='100%' height='100%' fill='url(#colors)' />
    </Svg>
  )
}
