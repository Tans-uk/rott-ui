import React, {useState, type FC} from 'react'

import {StyleSheet, View, type LayoutChangeEvent} from 'react-native'

import {formatMessage, useTranslator} from '../../../libs'
import {display} from '../../../utils'
import {AlertDialog} from '../../AlertDialog'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Pressable} from '../../Pressable'
import {INPUT_FIELD_PADDING} from '../utils/fieldPadding'

const ICON_SIZE = 18
const ICON_GAP = 4
const MIN_TOUCH_TARGET = 44
/** Wide enough that the measuring copy never wraps, so it reports the text's whole width. */
const MEASURE_WIDTH = 10000

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  atStart: {justifyContent: 'flex-start'},
  atEnd: {justifyContent: 'flex-end'},
  shown: {opacity: 1},
  // Hidden until both widths are known, so it never shows for a frame in the wrong place.
  unmeasured: {opacity: 0},
  measureBox: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: MEASURE_WIDTH,
    alignItems: 'flex-start',
    opacity: 0,
  },
  measureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
})

export interface CVCInfoProps {
  /** Shows only the icon, for a CVC field without a label row. */
  iconOnly?: boolean
  /**
   * How far above the row the touch box may reach, in real pixels: the space above the label row
   * that belongs to the input (its top spacing). Past it lies the element above the input.
   */
  reachUp?: number
}

const showInfo = () =>
  AlertDialog.show({
    title: formatMessage('CVC.INFO.TITLE'),
    text: formatMessage('CVC.INFO.DESCRIPTION'),
    buttons: {
      cancelButton: {
        text: 'COMMON.OK',
        variant: 'primary',
        onPress: () => AlertDialog.hide(),
      },
    },
  })

/**
 * The CVC help text with its info icon. In the label row it fills the space the label leaves:
 * the whole text when it fits there, otherwise only the icon at the row's end. Both widths
 * come from onLayout, so the app's font, its size and the language are measured as drawn.
 */
export const CVCInfo: FC<CVCInfoProps> = ({iconOnly = false, reachUp}) => {
  const {translator} = useTranslator()
  const [slot, setSlot] = useState<{x: number; width: number}>()
  const [textWidth, setTextWidth] = useState<number>()

  const gap = display.px(ICON_GAP)
  const iconSize = display.px(ICON_SIZE)
  // The control is a real 44-point box (a hitSlop past the row's bounds is not reliable on
  // Android). Negative vertical margins of half its height make it add no height to the row it
  // sits in, so the label row is as tall as the label, as on every other input type.
  const target = Math.max(MIN_TOUCH_TARGET, iconSize)
  // How far the box reaches past each side of the icon; the icon alone is drawn at the row's end.
  const overhang = (target - iconSize) / 2

  // Where the text started before: 60 from the start of the field's content. A longer label
  // pushes it right, a small gap after the label.
  const start = display.normalize(INPUT_FIELD_PADDING, 'width') + display.px(60)
  const offset = slot ? Math.max(gap, start - slot.x) : gap
  const measured = slot !== undefined && textWidth !== undefined
  const showText = !iconOnly && measured && textWidth <= slot.width - offset

  // The slot never gets narrower than the icon's box, so a long label shrinks instead of
  // covering it.
  const reserveIcon = {minWidth: target - overhang + gap}

  // The box spans `above` over the row's centre and the rest below it. Above, it stays within the
  // input's own top spacing (but always covers the icon), so it never takes touches meant for the
  // element above. Below, it overlaps the field; the field comes later in the tree, so it is hit
  // first and keeps its touches. The bottom padding keeps the icon on the row's centre.
  const above = Math.min(target / 2, Math.max(iconSize / 2, reachUp ?? target / 2))
  const controlStyle = {
    height: target,
    marginTop: -above,
    marginBottom: -(target - above),
    paddingBottom: target - 2 * above,
    ...(showText ? {marginLeft: offset} : {width: target, marginRight: -overhang}),
  }

  const content = (withText: boolean) => (
    <>
      {withText && (
        <Label variant='grey-200' fontSize='xs' fontWeight={700}>
          {translator('CVC.LABEL.DESCRIPTION')}
        </Label>
      )}
      <Icon
        name='circle-help'
        height={ICON_SIZE}
        width={ICON_SIZE}
        variant='grey-200'
        marginLeft={withText ? ICON_GAP : undefined}
      />
    </>
  )

  const control = (
    <Pressable
      testID='info-icon-test-id'
      flex={0}
      row
      justifyContentCenter
      alignItemsCenter
      accessibilityRole='button'
      accessibilityLabel={translator('CVC.INFO.TITLE')}
      style={controlStyle}
      onPress={showInfo}>
      {content(showText)}
    </Pressable>
  )

  if (iconOnly) {
    return <Item marginLeft={ICON_GAP}>{control}</Item>
  }

  return (
    <View
      testID='cvc-info-slot'
      style={[
        styles.slot,
        reserveIcon,
        showText ? styles.atStart : styles.atEnd,
        measured ? styles.shown : styles.unmeasured,
      ]}
      onLayout={(event: LayoutChangeEvent) => {
        const {x, width} = event.nativeEvent.layout
        setSlot({x, width})
      }}>
      <View
        testID='cvc-info-measure-box'
        style={styles.measureBox}
        pointerEvents='none'
        accessibilityElementsHidden
        importantForAccessibility='no-hide-descendants'>
        <View
          testID='cvc-info-measure'
          style={styles.measureRow}
          onLayout={(event: LayoutChangeEvent) => setTextWidth(event.nativeEvent.layout.width)}>
          {content(true)}
        </View>
      </View>

      {control}
    </View>
  )
}
