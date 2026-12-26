import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {Label} from '../../Label'
import {ModalComponent} from '../components'

// The module itself: `import *` gives a copy of it.
const ReactNative = require('react-native')

const modal = (visible: boolean) => (
  <ModalComponent height={50} visible={visible}>
    <Label>Body</Label>
  </ModalComponent>
)

describe('Modal -> React Native without InteractionManager', () => {
  const original = Object.getOwnPropertyDescriptor(ReactNative, 'InteractionManager')!

  // As React Native 0.87 does in a development build.
  beforeEach(() => {
    Object.defineProperty(ReactNative, 'InteractionManager', {
      configurable: true,
      get() {
        throw new Error('InteractionManager has been removed from React Native.')
      },
    })
  })

  afterEach(() => {
    Object.defineProperty(ReactNative, 'InteractionManager', original)
  })

  it('shows, hides and shows again without an error', async () => {
    const {queryByText, rerenderAsync} = await render(modal(true))
    expect(queryByText('Body')).toBeOnTheScreen()

    await rerenderAsync(modal(false))
    expect(queryByText('Body')).not.toBeOnTheScreen()

    await rerenderAsync(modal(true))
    expect(queryByText('Body')).toBeOnTheScreen()
  })
})
