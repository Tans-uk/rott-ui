import React from 'react'

import {Text} from 'react-native'

import {act, render, screen} from '../../../__tests__/utils/testUtils'
import {flat} from '../../../layout/__fixtures__/overlays'
import {themeConfig} from '../../../providers'
import {ModalComponent} from '../components'
import {Modal} from '../index'

import {withTiming} from 'react-native-reanimated'

// Jest's own Modal draws nothing once hidden; the real one draws its content on iOS until it is gone.
jest.mock('react-native/Libraries/Modal/Modal', () =>
  jest.requireActual('react-native/Libraries/Modal/Modal')
)

const SCRIM_COLOR = themeConfig.colors['neutral-alpha-700']

const scrims = () =>
  screen.UNSAFE_root.findAll(
    (node: any) => typeof node.type === 'string' && flat(node).backgroundColor === SCRIM_COLOR
  )

const settle = async () => {
  for (let round = 0; round < 2; round += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
}

const originalTiming = jest.mocked(withTiming).getMockImplementation()

afterEach(() => jest.mocked(withTiming).mockImplementation(originalTiming))

it('draws no scrim in the last frame of a sheet that has slid out', async () => {
  // Reanimated reports whether an animation ran to its end.
  jest.mocked(withTiming).mockImplementation((value, _config, callback) => {
    if (callback) setTimeout(() => callback(true), 0)

    return value
  })
  await render(<Text>page</Text>)
  act(() => {
    Modal.showModal({height: 40, sheetAnimation: 'slide-fade', children: <Text>sheet</Text>})
  })
  await settle()
  expect(scrims()).toHaveLength(1)

  act(() => void Modal.hideModal())
  await settle()

  // Hidden, but React Native has not taken it away yet.
  const modal = screen.UNSAFE_root.find((node: any) => node.type === 'RCTModalHostView')
  expect(modal.props.visible).toBe(false)
  expect(scrims()).toHaveLength(0)
})

it('draws a visible modal without an animation, also with an empty stack', async () => {
  await render(
    <ModalComponent visible animationType='none' modals={[]}>
      <Text>content</Text>
    </ModalComponent>
  )

  expect(screen.getByText('content')).toBeOnTheScreen()
})
