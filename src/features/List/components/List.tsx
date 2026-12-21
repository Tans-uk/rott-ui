/* eslint-disable react/no-unstable-nested-components */

import React, {forwardRef, isValidElement, useState, type FC, type ReactNode, type Ref} from 'react'

import {StyleSheet} from 'react-native'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import type {CommonUiProps, Variant} from '../../../models'
import {display} from '../../../utils'
import {EmptyState, type EmptyStateProps} from '../../EmptyState'
import {Item} from '../../Item'
import {Separator} from '../../Separator'
import {ListStyles} from '../styles'
import {ListSkeletonItem} from './ListSkeletonItem'

import {FlashList, type FlashListProps} from '@shopify/flash-list'

interface ListProps<T> extends CommonUiProps, FlashListProps<T> {
  renderSeparator?: boolean
  separatorWidth?: number
  separatorHeight?: number
  separatorVariant?: Variant
  headerSeparator?: boolean
  footerSeparator?: boolean
  ref?: Ref<T> | undefined

  emptyStateContainerProps?: CommonUiProps
  emptyState?: EmptyStateProps | ReactNode | 'no-empty-state'
  isLoading?: boolean
  listSkeletonItem?: React.JSX.Element

  itemsToShow?: number

  /**
   * Estimated item height (width when horizontal). FlashList 1.x uses it for layout; 2.x
   * measures items itself and ignores it. `itemsToShow` also uses it to size the list.
   * Declared here because FlashList 2.x no longer has it in its props.
   */
  estimatedItemSize?: number
  /**
   * Number of skeleton rows rendered while `isLoading`, at least 1. When unset, the count
   * falls back to `estimatedItemSize` (the behavior before this prop existed), then to 1.
   */
  skeletonCount?: number
}

type ListSlot = FlashListProps<unknown>['ListHeaderComponent']

const renderSlot = (slot: ListSlot) => {
  if (!slot) return null
  if (isValidElement(slot)) return slot

  return React.createElement(slot as React.ComponentType)
}

interface SlotWithSeparatorProps {
  slot: ListSlot
  separator: ReactNode
  separatorFirst?: boolean
}

// Declared at module level so its element keeps one type across List renders: React updates
// the consumer's header or footer in place instead of remounting it. The slot stays the
// second child whichever side the separator is on.
const SlotWithSeparator: FC<SlotWithSeparatorProps> = ({slot, separator, separatorFirst}) => (
  <>
    {separatorFirst ? separator : null}
    {renderSlot(slot)}
    {separatorFirst ? null : separator}
  </>
)

export const List: FC<ListProps<any>> = forwardRef(
  (
    {
      renderSeparator,
      data,
      width,
      estimatedItemSize,
      style,
      horizontal = false,
      separatorVariant = 'neutral-alpha-200',
      headerSeparator = false,
      footerSeparator = false,
      isLoading,
      emptyState,
      emptyStateContainerProps,
      renderItem,
      listSkeletonItem,
      height,
      itemsToShow,
      scrollEnabled,
      flex,
      skeletonCount,
      ListHeaderComponent,
      ListFooterComponent,
      ...props
    },
    ref
  ) => {
    // Re-renders on a runtime language change; formatMessage below is not a hook.
    useRottContext()

    const minContainerHeight = 283
    const [containerHeight, setContainerHeight] = useState(0)

    const customRenderSeparator = () => {
      return (
        <Separator
          size='full'
          orientation={!horizontal ? 'horizontal' : 'vertical'}
          variant={separatorVariant}
          width={props.separatorWidth}
          height={props.separatorHeight}
        />
      )
    }
    const defaultItemSize = 50
    const calculatedEstimatedItemSize = estimatedItemSize
      ? Math.round(estimatedItemSize)
      : defaultItemSize

    // Without skeletonCount the row count comes from estimatedItemSize, as before. Rounding
    // keeps a fractional value (display.px() returns one on Android) from throwing a RangeError.
    // At least one row, so a loading list never falls through to the empty state.
    const skeletonRows = Math.max(1, Math.round(skeletonCount ?? estimatedItemSize ?? 1) || 0)
    const dataType = isLoading ? Array.from({length: skeletonRows}, (_, index) => index) : data

    // The separators sit between the consumer's header/footer and the items. A new element on
    // every render: FlashList memoizes the header and footer on this prop's identity, so a
    // stable value would freeze them.
    const listHeader = headerSeparator ? (
      <SlotWithSeparator slot={ListHeaderComponent} separator={customRenderSeparator()} />
    ) : (
      ListHeaderComponent
    )
    const listFooter = footerSeparator ? (
      <SlotWithSeparator
        slot={ListFooterComponent}
        separator={customRenderSeparator()}
        separatorFirst
      />
    ) : (
      ListFooterComponent
    )

    // FlashList 2.x has no estimatedItemSize prop and never reads it, so passing it is safe
    // there; the spread keeps the call valid against both versions' types.
    const flashListV1Props: Partial<Record<'estimatedItemSize', number>> = {
      estimatedItemSize: calculatedEstimatedItemSize,
    }

    const containerStyle = StyleSheet.flatten([
      ListStyles({
        width,
        height: itemsToShow
          ? itemsToShow * calculatedEstimatedItemSize + (renderSeparator ? itemsToShow * 1 : 0)
          : height,
        includeBorderRadius: true,
        ...props,
      }).defaultListContainerStyle,
      style,
    ])

    // A list held to a height in points (its height, `itemsToShow` or a maxHeight) that is shorter
    // than the built-in empty state cuts it off: the empty state then takes the list's height,
    // and its picture gives up what the text needs. Any other list keeps the empty state as it was.
    const heldTo = [containerStyle?.height, containerStyle?.maxHeight].filter(
      (value): value is number => typeof value === 'number'
    )
    const shortHeight = heldTo.length ? Math.min(...heldTo) : undefined
    // The list's height is scaled from the reference device, and so is everything the empty state
    // draws, so the empty state's height is scaled too before the two are compared.
    const fitsShortList =
      shortHeight !== undefined && shortHeight < display.normalize(minContainerHeight)
    // A list with a height of its own clips at that height, so the frame is never taller than it
    // (on a phone narrower than the reference, a list a little under 283 points is not "short").
    const emptyStateHeight = fitsShortList
      ? shortHeight
      : shortHeight !== undefined
        ? Math.min(containerHeight, shortHeight)
        : containerHeight

    // An emptyState given as an object: its backgroundColor paints the frame around the built-in
    // empty state; every other prop (imageProps, the style props, ...) goes on to the EmptyState.
    const emptyStateObject =
      typeof emptyState === 'object' &&
      emptyState !== null &&
      !isValidElement(emptyState) &&
      !Array.isArray(emptyState)
        ? (emptyState as EmptyStateProps)
        : undefined
    const {
      backgroundColor: emptyStateBackgroundColor,
      // Never read by EmptyState; kept off its view.
      background: _background,
      imageProps: emptyStateImageProps,
      ...emptyStateRest
    } = emptyStateObject ?? {}

    return (
      <Item
        flex={flex}
        overflowHidden
        onLayout={(e) =>
          containerHeight === 0 &&
          setContainerHeight(Math.max(minContainerHeight, e.nativeEvent.layout.height))
        }
        style={containerStyle}>
        <FlashList
          data={dataType}
          ref={ref}
          ListEmptyComponent={() => (
            <>
              {!isValidElement(emptyState) && emptyState !== 'no-empty-state' && (
                <Item
                  width='full'
                  maxWidth={display.setWidth(100)} // horizontal list empty state durumda gereklidir
                  paddingVertical={16}
                  paddingHorizontal={24}
                  borderTopEndRadius={8}
                  borderTopStartRadius={8}
                  borderBottomStartRadius={8}
                  borderBottomEndRadius={8}
                  backgroundColor={emptyStateBackgroundColor ?? 'transparent'}
                  alignItemsCenter
                  justifyContentCenter
                  style={ListStyles({containerHeight: emptyStateHeight}).emptyStateContainer} // containerHeight is read via onLayout, so this is styled directly rather than through the display utils
                  /** TODO: use display: 'none' instead of opacity until containerHeight is known.
                   * Left as is for now because it broke the tests.
                   */
                  opacity={containerHeight ? 1 : 0}
                  {...emptyStateContainerProps}>
                  <EmptyState
                    {...emptyStateRest}
                    {...(fitsShortList && {flexShrink: 1})}
                    imageProps={
                      fitsShortList
                        ? {...emptyStateImageProps, flexShrink: 1}
                        : emptyStateImageProps
                    }
                    width={emptyStateRest.width ?? 182}
                    height={emptyStateRest.height ?? 182}
                    name={
                      emptyStateRest.icon !== undefined
                        ? undefined
                        : (emptyStateRest.name ?? 'rott-asleep')
                    }
                    testID={emptyStateRest.testID ?? 'list-empty-test-id'}
                    title={emptyStateRest.title ?? formatMessage('LIST.EMPTY.WARN')}
                  />
                </Item>
              )}

              {isValidElement(emptyState) && emptyState}
            </>
          )}
          scrollEnabled={!isLoading && dataType?.length === 0 ? false : scrollEnabled}
          {...flashListV1Props}
          ItemSeparatorComponent={renderSeparator ? () => customRenderSeparator() : undefined}
          ListHeaderComponent={listHeader}
          ListFooterComponent={listFooter}
          horizontal={horizontal}
          renderItem={
            isLoading
              ? () => {
                  return listSkeletonItem ?? <ListSkeletonItem />
                }
              : renderItem
          }
          {...props}
        />
      </Item>
    )
  }
)
