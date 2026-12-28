import React, {type ReactElement} from 'react'

import {Text} from 'react-native'

import {act, fireEvent, render} from '../../__tests__/utils/testUtils'
import {ActionMenu} from '../../features/ActionMenu'
import {AlertDialog} from '../../features/AlertDialog'
import {SelectInput, ToggleInput} from '../../features/Input'
import {Modal, type ModalProps} from '../../features/Modal'
import {NotificationComponent} from '../../features/Notification/components'
import {setInsets} from '../screenStore'
import {settleLists} from './overlays'
import {plainPhone, setPosture} from './postures'

/** Where overlays use the whole window: no native module (`none`), and an ordinary phone. */
export const wholeWindowCases = ['none', 'plainPhone'] as const

const nothing = <Text>page</Text>
const actions = ['a', 'b', 'c', 'd', 'e'].map((name) => ({name, title: name, action: () => {}}))
const options = ['a', 'b', 'c'].map((value) => ({value, label: value}))

const sheet = (extra: Partial<ModalProps>) => () => {
  Modal.showModal({height: 40, children: <Text>content</Text>, ...extra})
}

/** What is on the page, and what opens the overlay. */
const overlays: Record<string, {page?: ReactElement; open?: () => void}> = {
  sheet: {open: sheet({header: {title: 'Title'}, slideToClose: true, closeButton: true})},
  autoSheet: {open: sheet({height: 'auto', sticksToKeyboard: true, showHandle: true})},
  slideFadeSheet: {open: sheet({sheetAnimation: 'slide-fade', handleVariant: 'pill'})},
  fullScreen: {open: sheet({fullScreen: true, height: undefined, header: {title: 'Title'}})},
  dialog: {
    open: () => void AlertDialog.show({title: 'Title', text: 'Text', content: <Text>c</Text>}),
  },
  dialogSheet: {
    open: () =>
      void AlertDialog.show({text: 'Text', presentation: 'sheet', dismissible: true, buttons: []}),
  },
  actionMenu: {open: () => ActionMenu.showActionMenu({title: 'Title', data: actions})},
  selectSheet: {
    page: <SelectInput name='s' label='Label' list={options} searchable />,
  },
  toast: {
    page: (
      <NotificationComponent
        title='Title'
        description='Text'
        variantColor='red'
        iconElement={null}
      />
    ),
  },
  toggleInput: {page: <ToggleInput name='t' label='Label' checked onToggle={() => {}} />},
}

export const overlayNames = Object.keys(overlays)

/** The rendered output, props and styles included, as plain JSON; undefined values are named. */
export const plainOutput = (view: Awaited<ReturnType<typeof render>>) =>
  JSON.parse(
    JSON.stringify(view.toJSON(), (_, value) =>
      typeof value === 'function' ? '[Function]' : value === undefined ? '[undefined]' : value
    )
  )

/** What an overlay renders, as plainOutput. */
export const renderUnchangedOverlay = async (
  name: string,
  posture: (typeof wholeWindowCases)[number]
) => {
  const {page = nothing, open} = overlays[name]!
  if (posture !== 'none') {
    setPosture(posture)
    // Recorded on a phone without a cut-out; the posture's insets are those of a notch.
    setInsets({...plainPhone.insets, top: 20})
  }
  const view = await render(page)
  // Synchronous: a list that opens must not run its timers before the test settles it.
  act(() => open?.())
  if (name === 'selectSheet') {
    fireEvent.press(view.getByTestId('select-input-selection-test-id'))
  }

  const output = plainOutput(view)
  await settleLists()

  return output
}
