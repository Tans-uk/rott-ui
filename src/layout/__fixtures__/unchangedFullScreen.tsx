import React from 'react'

import {Text, TextInput} from 'react-native'

import {act, render} from '../../__tests__/utils/testUtils'
import {Container} from '../../features/Container'
import {Content} from '../../features/Content'
import {Header} from '../../features/Header'
import {Modal, type ModalProps} from '../../features/Modal'
import {setInsets} from '../screenStore'
import {followPostureInsets} from './overlays'
import {plainPhone, setPosture} from './postures'
import {plainOutput} from './unchangedOverlays'

/** The insets of iPhones without and with a cut-out, held upright. */
export const ordinaryPhones = {
  plain: {top: 20, right: 0, bottom: 0, left: 0},
  notch: {top: 47, right: 0, bottom: 34, left: 0},
  dynamicIsland: {top: 59, right: 0, bottom: 34, left: 0},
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
  followPostureInsets()
  setPosture('plainPhone')
  // Every phone was recorded with the bottom inset of the posture.
  setInsets({...ordinaryPhones[phone], bottom: plainPhone.insets.bottom})
  const view = await render(<></>)
  await act(async () =>
    Modal.showModal({fullScreen: true, ...fullScreenModals[name]} as ModalProps)
  )

  return plainOutput(view)
}
