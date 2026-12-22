import React from 'react'

import {Modal, ModalComponent, type ModalProps} from '../index'

/**
 * `heightFromContent` is how the library's own sheets tell the modal that their height was worked
 * out from the content. It is not part of the public types; each line below fails to compile if it
 * becomes public again.
 */
describe('Modal public types', () => {
  it('keeps heightFromContent out of ModalProps, Modal.showModal and ModalComponent', () => {
    // @ts-expect-error -- internal prop, not in the public ModalProps
    const modalProps: ModalProps = {height: 40, heightFromContent: true}
    // @ts-expect-error -- internal prop, not accepted by the service
    const show = () => Modal.showModal({height: 40, heightFromContent: true})
    // @ts-expect-error -- internal prop, not accepted by the exported component
    const element = <ModalComponent height={40} heightFromContent />

    expect([modalProps, show, element]).toHaveLength(3)
  })
})
