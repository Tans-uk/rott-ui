import React, {Children, Fragment, isValidElement, type FC} from 'react'

import {useRottContext} from '../../../hooks/useRottContext'
import {isPercentage} from '../../../utils/commonUiStyleProperties'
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
  testID,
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
  const fillsWrapper =
    !!flex ||
    !!flexGrow ||
    (typeof height === 'number' && height > 0) ||
    (isPercentage(height) && parseFloat(height) > 0)

  return (
    <CommonItemGroupContext.Provider value>
      <Item testID={testID} {...wrapperProps}>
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
          {...cardProps}
          testID={testID ? `${testID}-card` : undefined}>
          {rows.map((row, index) => (
            <Fragment key={isValidElement(row) ? row.key : String(row)}>
              {index > 0 && (
                <Separator
                  testID='common-item-group-separator-test-id'
                  height={1}
                  // Not a percentage: Separator defaults its width to 1, and the rule has never had one set.
                  width='full'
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
