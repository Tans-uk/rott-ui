import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {setPosture} from '../../../layout/__fixtures__/postures'
import {BottomMenu} from '../../BottomMenu'
import {Content} from '../../Content'
import {Header} from '../../Header'
import {Container} from '../components'

/** Where bars are horizontal: no native module (`none`), an ordinary phone, a Duo held upright. */
export const horizontalCases = ['none', 'plainPhone', 'upright'] as const

const icon = {name: 'user'} as const

/** A screen with everything the side bar touches, as it is without one. */
const screen = (
  <Container testID='container' closeOnClick backgroundColor='white' paddingHorizontal={4}>
    <Header
      back
      title='Title'
      subTitle='Subtitle'
      backgroundColor='primary'
      rightIcon={{name: 'search', onPress: () => {}, rounded: true, accessibilityLabel: 'Search'}}
    />
    <Header leftIcon={{name: 'user', alignItemsCenter: true}} backgroundColor='transparent' />
    <Content flex={1} scrollEnabled hasBottomMenu useBottomInset>
      <Header back title='Inside' />
      <BottomMenu menuItems={[{testID: 'inside', title: 'Inside', icon}]} />
    </Content>
    <BottomMenu
      menuItems={[
        {testID: 'home', title: 'Home', icon, accessibilityState: {selected: true}},
        {testID: 'send', accessibilityLabel: 'Send', icon, containerStyle: {top: -24}},
        {testID: 'call', title: 'Call', phone: '123', accessibilityState: {disabled: true}},
      ]}
    />
  </Container>
)

/** The rendered output, props and styles included, as plain JSON; undefined values are named. */
export const renderUnchangedScreen = async (name: (typeof horizontalCases)[number]) => {
  if (name !== 'none') setPosture(name)
  const view = await render(screen)

  return JSON.parse(
    JSON.stringify(view.toJSON(), (_, value) =>
      typeof value === 'function' ? '[Function]' : value === undefined ? '[undefined]' : value
    )
  )
}
