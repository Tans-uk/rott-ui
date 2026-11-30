import {type ReactNode} from 'react'

import {type CommonUiProps} from '../../../models'

export interface CommonItemGroupProps extends CommonUiProps {
  /** Rows of the group; falsy children are skipped. */
  children: ReactNode
  /** Optional group title, shown uppercased above the rows. */
  title?: string
  /** Draws the group as a bordered white card. Defaults to `false`. */
  inset?: boolean
  testID?: string
}
