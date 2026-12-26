import React from 'react'

import {Text, TextInput} from 'react-native'

import {act, render} from '../../__tests__/utils/testUtils'
import {initialState} from '../../contexts'
import {Container} from '../../features/Container'
import {Content} from '../../features/Content'
import {Header} from '../../features/Header'
import {Modal, type ModalProps} from '../../features/Modal'
import {setInsets} from '../screenStore'
import {followPostureInsets} from './overlays'
import {plainPhone, setPosture} from './postures'
import {plainOutput} from './unchangedOverlays'

/** What a fullScreen modal asks the device for its header, besides the insets. */
export const ordinaryPhones = {
  plain: {hasNotch: false, hasDynamicIsland: false},
  notch: {hasNotch: true, hasDynamicIsland: false},
  dynamicIsland: {hasNotch: false, hasDynamicIsland: true},
}

const fullScreenModals: Record<string, Partial<ModalProps>> = {
  header: {
    header: {title: 'Title'},
    closeButton: true,
    onClose: () => {},
    children: <TextInput placeholder='Field' />,
  },
  noHeader: {
    justifyContentCenter: true,
    alignItemsCenter: true,
    modalContainerMarginBottom: 8,
    children: <Text>content</Text>,
  },
  container: {
    header: <Header title='Own header' />,
    children: (
      <Container>
        <Header back title='Page' />
        <Content>
          <Text>content</Text>
        </Content>
      </Container>
    ),
  },
}

export const fullScreenNames = Object.keys(fullScreenModals)

/** A fullScreen modal's output on an ordinary phone with its insets, as plain JSON. */
export const renderFullScreen = async (name: string, phone: keyof typeof ordinaryPhones) => {
  // The object RottProvider spreads into its context; put back by resetPhone.
  Object.assign(initialState, ordinaryPhones[phone])
  followPostureInsets()
  setPosture('plainPhone')
  // Without a cut-out the status bar is 20 high; the posture's insets are those of a notch.
  if (phone === 'plain') setInsets({...plainPhone.insets, top: 20})
  const view = await render(<></>)
  await act(async () =>
    Modal.showModal({fullScreen: true, ...fullScreenModals[name]} as ModalProps)
  )

  return plainOutput(view)
}

const {hasNotch, hasDynamicIsland} = initialState

export const resetPhone = () => void Object.assign(initialState, {hasNotch, hasDynamicIsland})
