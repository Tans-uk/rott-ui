import React, {useCallback, useMemo, type FC, type PropsWithChildren} from 'react'

import {ActionMenuContext, actionMenuRef} from '..'
import {themeConfig} from '../../../providers'
import {Modal} from '../../Modal'
import type {InternalModalProps} from '../../Modal/models/internalModalProps'
import {ActionMenuComponent, ActionMenuHeaderComponent} from '../components'
import {useActionMenu} from '../hooks'
import {ActionMenuProps} from '../models'
import {modalHeightNormalizer} from '../utils'

export const ActionMenuProvider: FC<PropsWithChildren> = ({children}) => {
  const showActionMenu = useCallback((actionMenuProps: ActionMenuProps) => {
    const ITEM_HEIGHT = actionMenuProps.itemHeight === undefined ? 56 : actionMenuProps.itemHeight
    const MAX_ITEM = actionMenuProps.maxItem === undefined ? 4 : actionMenuProps.maxItem

    // Reference units, like ITEM_HEIGHT: 1 per visible separator.
    const SEPARATOR_TOTAL_HEIGHT = Math.min(actionMenuProps.data?.length ?? 0, MAX_ITEM)

    const modalHeightPercentage = modalHeightNormalizer(
      actionMenuProps.data?.length ?? 0,
      !!actionMenuProps.title,
      !!actionMenuProps.subTitle,
      SEPARATOR_TOTAL_HEIGHT,
      MAX_ITEM,
      ITEM_HEIGHT
    )

    const modal: InternalModalProps = {
      testID: 'action-menu-modal-test-id',
      visible: true,
      height: modalHeightPercentage,
      heightFromContent: true,
      statusBarTranslucent: true,
      onClose: () => Modal.hideModal(),
      headerBackgroundColor: 'transparent',
      panResponderBackgroundColor: 'transparent',
      backgroundColor: themeConfig.colors.transparent,
      header: (actionMenuProps.title || actionMenuProps.subTitle) && (
        <ActionMenuHeaderComponent
          title={actionMenuProps.title}
          subTitle={actionMenuProps.subTitle}
        />
      ),
      children: (
        <ActionMenuComponent
          {...actionMenuProps}
          maxItem={MAX_ITEM}
          itemHeight={ITEM_HEIGHT}
          separatorTotalHeight={SEPARATOR_TOTAL_HEIGHT}
        />
      ),
    }
    Modal.showModal(modal)
  }, [])

  const hideActionMenu = useCallback(() => Modal.hideModal(), [])

  const contextValue = useMemo(() => {
    return {
      showActionMenu,
      hideActionMenu,
    }
  }, [showActionMenu, hideActionMenu])

  return (
    <ActionMenuContext.Provider value={contextValue}>
      <InitializeActionMenuRef />

      {children}
    </ActionMenuContext.Provider>
  )
}

const InitializeActionMenuRef = () => {
  const actionMenuHook = useActionMenu()
  actionMenuRef.current = actionMenuHook

  return null
}
