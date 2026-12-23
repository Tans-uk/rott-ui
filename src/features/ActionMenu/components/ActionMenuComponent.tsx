/* eslint-disable react-native/no-inline-styles */
import React, {type FC} from 'react'

import type {GestureResponderEvent} from 'react-native'

import {ActionMenu} from '..'
import {useOverlayFrame, widthInFrame} from '../../../layout/useOverlayFrame'
import {useTranslator} from '../../../libs'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Button} from '../../Button'
import {ENCLOSED, SideBarContext} from '../../Container/contexts'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {List} from '../../List'
import {Pressable} from '../../Pressable'
import type {ActionMenuProps} from '../models'
import type {InternalActionModel} from '../models/internalActionModel'
import {ActionMenuStyles} from '../styles'
import {heightWithoutRows} from '../utils/heightWithoutRows'

/* @param title Heading text
 * @param subTitle Subheading text
 * @param data Data list in ActionModel[] form
 * @param visible The caller's show state for the ActionMenu component
 * @returns The rendered action menu
 *
 */
export const ActionMenuComponent: FC<ActionMenuProps> = ({
  title,
  subTitle,
  data,
  itemHeight,
  maxItem,
  separatorTotalHeight,
}) => {
  const {translator} = useTranslator()

  const itemCount = (data?.length ?? 0) > maxItem! ? maxItem! : (data?.length ?? 0)

  const listHeight = itemHeight! * itemCount + separatorTotalHeight!
  // On a Duo the menu is no taller than its area. What does not fit is taken from the rows, which
  // then scroll, so the cancel button stays in reach.
  const frame = useOverlayFrame()
  const roomForRows = frame
    ? Math.max(0, frame.height - display.px(heightWithoutRows(!!(title || subTitle))))
    : Number.POSITIVE_INFINITY
  const rowsAreCut = display.px(listHeight) > roomForRows

  // Listede renderlanacak Item
  const renderItem = ({
    title: renderItemTitle,
    name: renderItemName,
    action: onAction,
    takesPressEvent,
  }: InternalActionModel) => (
    <Pressable
      testID={`action-menu-data-${renderItemName}-test-id`}
      height={itemHeight}
      justifyContentCenter
      alignItemsCenter
      accessibilityRole='button'
      accessibilityLabel={renderItemTitle}
      onPress={(event) =>
        takesPressEvent ? (onAction as (event: GestureResponderEvent) => void)(event) : onAction()
      }>
      <Label fontSize='lg' variant='grey-900' fontWeight={500}>
        {renderItemTitle}
      </Label>
    </Pressable>
  )

  return (
    <SideBarContext.Provider value={ENCLOSED}>
      <Item size='full' style={ActionMenuStyles().actionMenuContainer} alignItemsCenter>
        <Item
          width={342}
          style={widthInFrame(342, frame)}
          backgroundColor={themeConfig.colors['grey-100']}
          borderTopStartRadius={!(title || subTitle) ? 12 : 0}
          borderTopEndRadius={!(title || subTitle) ? 12 : 0}
          borderBottomStartRadius={12}
          borderBottomEndRadius={12}
          marginBottom={16}>
          <List
            testID='action-menu-test-id'
            style={{
              minHeight: 2,
              ...widthInFrame(342, frame),
              ...(rowsAreCut ? {height: roomForRows, maxHeight: roomForRows} : undefined),
            }}
            width={342}
            height={listHeight}
            data={data}
            renderItem={({item}) => renderItem(item)}
            horizontal={false}
            separatorVariant='neutral-alpha-200'
            renderSeparator
            headerSeparator
            footerSeparator
            estimatedItemSize={display.normalize(itemHeight!, 'height')}
            showsVerticalScrollIndicator={false}
            scrollEnabled={rowsAreCut || (data?.length ?? 0) > maxItem!}
          />
        </Item>

        <Button
          variant='primary'
          onPress={() => ActionMenu.hideActionMenu()}
          fontSize='xl'
          size='full'
          testID='action-menu-cancel-test-id'
          marginBottom={21}>
          {translator('COMMON.CANCEL')}
        </Button>
      </Item>
    </SideBarContext.Provider>
  )
}
