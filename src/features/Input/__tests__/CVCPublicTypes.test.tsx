import React from 'react'

import {CVCInput} from '../components'
import type {CVCInputProps, InputProps} from '../models'

/**
 * `helpInLabelRow` is how Input tells the CVC field that the label row draws its help. It is not
 * part of the public types; each line below fails to compile if it becomes public again.
 */
describe('CVC public types', () => {
  it('keeps helpInLabelRow out of CVCInputProps, InputProps and CVCInput', () => {
    // @ts-expect-error -- internal prop, not in the public CVCInputProps
    const cvcProps: CVCInputProps = {name: 'cvc', helpInLabelRow: true}
    // @ts-expect-error -- internal prop, not in the public InputProps
    const inputProps: InputProps = {name: 'cvc', type: 'cvc', helpInLabelRow: true}
    // @ts-expect-error -- internal prop, not accepted by the exported component
    const element = <CVCInput name='cvc' helpInLabelRow />

    expect([cvcProps, inputProps, element]).toHaveLength(3)
  })
})
