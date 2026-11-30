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
  const {
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginVertical,
    marginHorizontal,
    flex,
    flexGrow,
    flexShrink,
    width,
    height,
    maxWidth,
    minWidth,
    maxHeight,
    minHeight,
    position,
    top,
    bottom,
    left,
    right,
    zIndex,
    absolute,
    relative,
    ...cardProps
  } = props
  const wrapperProps = {
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginVertical,
    marginHorizontal,
    flex,
    flexGrow,
    flexShrink,
    width,
    height,
    maxWidth,
    minWidth,
    maxHeight,
    minHeight,
    position,
    top,
    bottom,
    left,
    right,
    zIndex,
    absolute,
    relative,
    heightNormalizeBased: cardProps.heightNormalizeBased,
  }
  const hasSize = (value: unknown) => !!value && value !== '0'
  const fillsWrapper =
    !!flex || !!flexGrow || hasSize(height) || hasSize(maxHeight) || hasSize(minHeight)

  return (
    <CommonItemGroupContext.Provider value>
      <Item testID='common-item-group-wrapper-test-id' {...wrapperProps}>
        {!!title && (
          <Label
            testID='common-item-group-title-test-id'
            accessibilityRole='header'
            accessibilityLabel={title}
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
          {...(fillsWrapper ? {flex: 1} : null)}
          {...cardProps}>
          {rows.map((row, index) => (
            <Fragment key={isValidElement(row) ? row.key : String(row)}>
              {index > 0 && (
                <Separator
                  testID='common-item-group-separator-test-id'
                  height={1}
                  width='100%'
                  variant='neutral-alpha-200'
                />
              )}
              {row}
            </Fragment>
          ))}
        </Item>
      </Item>
    </CommonItemGroupContext.Provider>
  )
}
