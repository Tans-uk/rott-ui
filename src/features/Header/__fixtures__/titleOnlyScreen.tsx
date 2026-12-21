import React from 'react'

import {Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {setPosture} from '../../../layout/__fixtures__/postures'
import {getScreenLayout} from '../../../layout/screenStore'
import {Container} from '../../Container'
import {Header} from '../components'

import {useSafeAreaInsets} from 'react-native-safe-area-context'

/** Horizontal bars in the first three; closed, the right button is in the side bar. */
export const titleOnlyCases = ['none', 'plainPhone', 'upright', 'closed'] as const

/** Headers with a free left side, the ones that can be asked for a Back button. */
const screen = (
  <Container testID='container' backgroundColor='white'>
    <Header title='Title' />
    <Header
      title='Title'
      subTitle='Subtitle'
      backgroundColor='primary'
      rightIcon={{name: 'search', onPress: () => {}, accessibilityLabel: 'Search'}}
    />
    <Text>Content</Text>
  </Container>
)

/** The rendered output, props and styles included, as plain JSON; undefined values are named. */
export const renderTitleOnlyScreen = async (name: (typeof titleOnlyCases)[number]) => {
  // The provider feeds the store from this hook; the setup's stand-in would report no insets.
  jest.mocked(useSafeAreaInsets).mockImplementation(() => getScreenLayout().insets)
  if (name !== 'none') setPosture(name)
  const view = await render(screen)

  return JSON.parse(
    JSON.stringify(view.toJSON(), (_, value) =>
      typeof value === 'function' ? '[Function]' : value === undefined ? '[undefined]' : value
    )
  )
}
