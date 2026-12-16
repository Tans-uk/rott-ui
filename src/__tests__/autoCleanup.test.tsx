import React, {useEffect} from 'react'

import {Text} from 'react-native'

import {render} from './utils/testUtils'

// React Native Testing Library unmounts every tree after each test unless auto cleanup is
// switched off. A tree left mounted keeps its timers and subscriptions alive past the end of
// the test file, and they fire after Jest has torn the file's environment down.
let unmounted = false

const Probe = () => {
  useEffect(
    () => () => {
      unmounted = true
    },
    []
  )

  return <Text>probe</Text>
}

describe('auto cleanup', () => {
  it('mounts a tree', async () => {
    await render(<Probe />)

    expect(unmounted).toBe(false)
  })

  it('has unmounted the previous test tree', () => {
    expect(unmounted).toBe(true)
  })
})
