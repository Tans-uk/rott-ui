import React, {useState, type FC} from 'react'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import type {PhoneInputProps} from '../models'
import {InputValidation} from './InputValidation'
import {PhoneInputField, type PhoneMessage} from './PhoneInputField'

/** Phone number field. Used on its own, it shows under itself why it took no number. */
export const PhoneInput: FC<PhoneInputProps> = (props) => {
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()
  const [message, setMessage] = useState<PhoneMessage | null>(null)

  return (
    <>
      <PhoneInputField {...props} onMessage={setMessage} />
      {message && <InputValidation name={props.name} message={formatMessage(message)} />}
    </>
  )
}
