/* eslint-disable react-native/no-inline-styles */
import React, {type FC} from 'react'

import {ActionMenu} from '..'
import {useTranslator} from '../../../libs'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Button} from '../../Button'
import {ENCLOSED, SideBarContext} from '../../Container/contexts'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {List} from '../../List'
import {Pressable} from '../../Pressable'
import type {ActionMenuProps, ActionModel} from '../models'
import {ActionMenuStyles} from '../styles'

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

  // Listede renderlanacak Item
  const renderItem = ({
    title: renderItemTitle,
    name: renderItemName,
    action: onAction,
  }: ActionModel) => (
    <Pressable
      testID={`action-menu-data-${renderItemName}-test-id`}
      height={itemHeight}
      justifyContentCenter
      alignItemsCenter
      accessibilityRole='button'
      accessibilityLabel={renderItemTitle}
      onPress={() => onAction()}>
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
          backgroundColor={themeConfig.colors['grey-100']}
          borderTopStartRadius={!(title || subTitle) ? 12 : 0}
          borderTopEndRadius={!(title || subTitle) ? 12 : 0}
          borderBottomStartRadius={12}
          borderBottomEndRadius={12}
          marginBottom={16}>
          <List
            testID='action-menu-test-id'
            style={{minHeight: 2}}
            width={342}
            height={itemHeight! * itemCount + separatorTotalHeight!}
            data={data}
            renderItem={({item}) => renderItem(item)}
            horizontal={false}
            separatorVariant='neutral-alpha-200'
            renderSeparator
            headerSeparator
            footerSeparator
            estimatedItemSize={display.normalize(itemHeight!, 'height')}
            showsVerticalScrollIndicator={false}
            scrollEnabled={(data?.length ?? 0) > maxItem!}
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
