import React, {type FC} from 'react'

import type {CVCInputProps} from '../models'
import {CVCInputField} from './CVCInputField'

/** Card security code field. Used on its own, it shows its help icon beside the digits. */
export const CVCInput: FC<CVCInputProps> = (props) => <CVCInputField {...props} />
