import {Dimensions} from 'react-native'

import {act} from '@testing-library/react-native'

/**
 * Sets the system text size, as a multiple of the default, for what is on screen. Tests start at
 * the default (jest.setup.ts); reset it with `await setFontScale(1)` after a large-text test.
 */
export const setFontScale = async (fontScale: number) =>
  act(async () => {
    Dimensions.set({
      window: {...Dimensions.get('window'), fontScale},
      screen: {...Dimensions.get('screen'), fontScale},
    })
  })
