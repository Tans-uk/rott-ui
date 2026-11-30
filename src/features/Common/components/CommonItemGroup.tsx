import React, {Children, Fragment, isValidElement, type FC} from 'react'

import {useRottContext} from '../../../hooks/useRottContext'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Separator} from '../../Separator'
import {CommonItemGroupContext} from '../contexts'
import type {CommonItemGroupProps} from '../models'

/**
 * CommonItemGroup - groups CommonItem rows with separators and an optional title
 *
 * @param title Optional title, shown uppercased with the provider language
 * @param inset Draws the group as a bordered white card (default `false`)
 * @param children Rows; falsy children are skipped, separators go between rows only
 * @param props Shared props, they win over the inset card styles
 *
 * @returns The rendered group
 */
export const CommonItemGroup: FC<CommonItemGroupProps> = ({
  title,
  inset = false,
  children,
  ...props
}) => {
  const {language} = useRottContext()
  const rows = Children.toArray(children)

  return (
    <CommonItemGroupContext.Provider value>
      {!!title && (
        <Label
          testID='common-item-group-title-test-id'
          accessibilityRole='header'
          variant='grey-800'
          fontSize='xs'
          fontWeight={600}
          marginBottom={8}>
          {title.toLocaleUpperCase(language.name)}
        </Label>
      )}
      <Item
        {...(inset
          ? {
              backgroundColor: 'white',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: 'grey-100',
              overflowHidden: true,
            }
          : null)}
        {...props}>
        {rows.map((row, index) => (
          <Fragment key={isValidElement(row) ? row.key : String(row)}>
            {index > 0 && (
              <Separator
                testID='common-item-group-separator-test-id'
                height={1}
                width='100%'
                variant='grey-100'
              />
            )}
            {row}
          </Fragment>
        ))}
      </Item>
    </CommonItemGroupContext.Provider>
  )
}
