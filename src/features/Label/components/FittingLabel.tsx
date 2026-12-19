import React, {useReducer, type FC} from 'react'

import {StyleSheet, View, type LayoutChangeEvent} from 'react-native'

import {useLargeText} from '../../../hooks/useLargeText'
import type {LabelProps} from '../models'
import {Label} from './Label'

/**
 * Width given to the hidden copy so that it lays the label out on one line. A label wider than
 * this at the normal text size does not fit any cell on a phone or tablet anyway.
 */
const MEASURE_WIDTH = 1500

/** Layout rounding: a label this much wider than its width still counts as fitting. */
const ROUNDING = 0.5

/**
 * While shrinking, a drawn width this much (a share of the normal-size width) below the label's
 * normal-size width still counts as the same room. The platforms stop shrinking a little short of
 * the room: iOS within about 1% of it (its search steps are 0.5% of the font scale, up to about
 * 1.8% of the width at the largest sizes), Android in whole pixels of a size already rounded to
 * pixels. Without this slack a label in a room exactly its normal-size width could switch on and
 * off on every layout.
 */
const SHRINK_SLACK = 0.03

const styles = StyleSheet.create({
  // The copy sits in a view: Android honours pointerEvents only on a view group, so a Text on its
  // own would still take touches over its 1500-point width.
  holder: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: MEASURE_WIDTH,
    alignItems: 'flex-start',
    opacity: 0,
  },
  // The copy is measured as a box, text and its own padding, like the label it measures; the
  // label's own sizing and position do not apply to it.
  copy: {
    position: 'relative',
    top: undefined,
    right: undefined,
    bottom: undefined,
    left: undefined,
    width: undefined,
    minWidth: undefined,
    maxWidth: undefined,
    flex: undefined,
    flexGrow: undefined,
    flexShrink: undefined,
    flexBasis: undefined,
    alignSelf: undefined,
  },
})

/** Props the copy must not get: they identify the label, act on it, or limit its lines. */
const NOT_FOR_THE_COPY = new Set([
  'ref',
  'testID',
  'nativeID',
  'id',
  'accessible',
  'accessibilityLabel',
  'accessibilityHint',
  'accessibilityRole',
  'accessibilityState',
  'accessibilityValue',
  'accessibilityActions',
  'accessibilityLabelledBy',
  'onAccessibilityAction',
  'role',
  'numberOfLines',
  'ellipsizeMode',
  'adjustsFontSizeToFit',
  'minimumFontScale',
  'onLayout',
  'onTextLayout',
  'onPress',
  'onPressIn',
  'onPressOut',
  'onLongPress',
  'selectable',
  'style',
])

const copyPropsOf = (props: LabelProps) =>
  Object.fromEntries(
    Object.entries(props).filter(([key]) => !NOT_FOR_THE_COPY.has(key) && !key.startsWith('aria-'))
  ) as LabelProps

interface FitState {
  /** Width of the label's box (text and own padding) at the normal text size, and its text. */
  natural?: {text: string; width: number}
  /** The latest width the label was drawn in; never more than the room it has. */
  drawn?: number
  /** Whether the label shrinks to fit. */
  fits: boolean
}

type FitAction = {type: 'natural'; text: string; width: number} | {type: 'drawn'; width: number}

/**
 * Judges every width, with the slack only while shrinking. Not shrinking, the drawn width is the
 * room or the label's own width, so it switches on only when the normal-size label fits the room.
 * Shrinking, a narrower room shows at once: the shrunk label can be no wider than its room. It
 * cannot flip back and forth: switching on needs a room of at least the normal-size width, in
 * which the shrunk label is at least (1 - slack) of that width, so it stays on; switching off
 * needs a drawn width below (1 - slack) of it, so the room is narrower than the label at the
 * normal size and the label, no longer shrinking, is drawn no wider than that room and stays off.
 */
const decide = (state: FitState): FitState => {
  const {natural, drawn} = state
  if (natural === undefined || drawn === undefined) {
    return state.fits ? {...state, fits: false} : state
  }
  const needed = state.fits ? natural.width * (1 - SHRINK_SLACK) : natural.width
  const fits = needed <= drawn + ROUNDING
  if (fits === state.fits) return state

  return {...state, fits}
}

const reducer = (state: FitState, action: FitAction): FitState => {
  if (action.type === 'natural') {
    if (state.natural?.text === action.text && state.natural.width === action.width) return state

    return decide({...state, natural: {text: action.text, width: action.width}})
  }
  if (state.drawn === action.width) return state

  return decide({...state, drawn: action.width})
}

const textOf = (props: LabelProps) => {
  const content = props.children ?? props.text

  return typeof content === 'string' || typeof content === 'number' ? String(content) : undefined
}

const LargeFittingLabel: FC<
  LabelProps & {
    text: string
    shrinkToFit: {adjustsFontSizeToFit: boolean; minimumFontScale: number}
  }
> = ({text, shrinkToFit, children: _children, ...props}) => {
  const [state, dispatch] = useReducer(reducer, {fits: false})
  // A measurement of an earlier text does not count for this one.
  const fits = state.fits && state.natural?.text === text

  const onLayout = (event: LayoutChangeEvent) => {
    props.onLayout?.(event)
    dispatch({type: 'drawn', width: event.nativeEvent.layout.width})
  }

  // The copy's box at the normal text size: text on one line plus the label's own padding, the
  // same measure as the label's drawn width.
  const onMeasured = (event: LayoutChangeEvent) => {
    dispatch({type: 'natural', text, width: event.nativeEvent.layout.width})
  }

  return (
    <>
      <Label {...props} {...(fits ? shrinkToFit : null)} onLayout={onLayout}>
        {text}
      </Label>
      <View
        style={styles.holder}
        pointerEvents='none'
        // Not flattened away: the view must exist for pointerEvents to apply on Android.
        collapsable={false}
        accessible={false}
        importantForAccessibility='no-hide-descendants'
        accessibilityElementsHidden>
        <Label
          {...copyPropsOf(props)}
          style={[props.style, styles.copy]}
          allowFontScaling={false}
          accessible={false}
          onLayout={onMeasured}>
          {text}
        </Label>
      </View>
    </>
  )
}

/**
 * A one-line `Label` that, with a larger system text size, gets smaller until it fits its width
 * instead of ending in "...", but never smaller than it is at the normal text size.
 *
 * React Native's new architecture ignores `minimumFontScale`, so the floor is built here: a hidden
 * copy of the label, drawn at the normal text size (`allowFontScaling={false}`), measures its box
 * on one line (text and the label's own padding; a percentage padding counts against a 1500-point
 * width, which only makes the copy wider), and the label shrinks only if that fits the width it
 * is drawn in. The copy gets nothing that identifies the label (no ref, ids or names). A label
 * that does not fit even at the normal size keeps its "...", as it always had.
 *
 * At the normal text size and below this is exactly a `Label`: no copy, no extra props. A label
 * the app sizes itself (`adjustsFontSizeToFit` set, `numberOfLines` other than 1, or content that
 * is not text) is a plain `Label` too.
 */
export const FittingLabel: FC<LabelProps> = (props) => {
  const {large, shrinkToFit} = useLargeText()
  const text = textOf(props)
  const fitting =
    large &&
    shrinkToFit !== undefined &&
    text !== undefined &&
    props.numberOfLines === 1 &&
    props.adjustsFontSizeToFit === undefined

  if (!fitting) return <Label {...props} />

  return <LargeFittingLabel {...props} text={text} shrinkToFit={shrinkToFit} />
}
