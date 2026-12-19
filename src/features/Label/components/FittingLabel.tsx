import React, {useReducer, type FC} from 'react'

import {StyleSheet, type LayoutChangeEvent, type TextLayoutEventData} from 'react-native'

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

/** A drawn width that moves by more than this while shrinking means the cell changed. */
const CELL_CHANGE = 1

const styles = StyleSheet.create({
  measuring: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: MEASURE_WIDTH,
    maxWidth: MEASURE_WIDTH,
    minWidth: 0,
    opacity: 0,
  },
})

interface FitState {
  /** One-line width of the label at the normal text size, and the text it was measured for. */
  natural?: {text: string; width: number}
  /** The latest width the label was drawn in; never more than the room it has. */
  drawn?: number
  /** Whether the label shrinks to fit. */
  fits: boolean
  /** The first width drawn while shrinking; a later different width means the cell changed. */
  base?: number
}

type FitAction = {type: 'natural'; text: string; width: number} | {type: 'drawn'; width: number}

const decide = (state: FitState): FitState => {
  const {natural, drawn} = state
  if (natural === undefined || drawn === undefined) {
    return state.fits ? {...state, fits: false} : state
  }
  const fits = natural.width <= drawn + ROUNDING
  if (fits === state.fits) return state

  return {...state, fits, base: undefined}
}

const reducer = (state: FitState, action: FitAction): FitState => {
  if (action.type === 'natural') {
    if (state.natural?.text === action.text && state.natural.width === action.width) return state

    return decide({...state, natural: {text: action.text, width: action.width}})
  }
  const {width} = action
  if (state.fits) {
    if (state.base === undefined) return {...state, base: width, drawn: width}
    if (Math.abs(width - state.base) <= CELL_CHANGE) return {...state, drawn: width}

    // The cell changed while shrinking: judge again with the width the label has now.
    return decide({...state, drawn: width, base: undefined})
  }

  return decide({...state, drawn: width})
}

const textOf = (props: LabelProps) => {
  const content = props.children ?? props.text

  return typeof content === 'string' || typeof content === 'number' ? String(content) : undefined
}

/**
 * A one-line `Label` that, with a larger system text size, gets smaller until it fits its width
 * instead of ending in "...", but never smaller than it is at the normal text size.
 *
 * React Native's new architecture ignores `minimumFontScale`, so the floor is built here: a hidden
 * copy of the label, drawn at the normal text size (`allowFontScaling={false}`), measures its
 * one-line width, and the label shrinks only if that width fits the width it is drawn in. A label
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

  const onMeasured = (event: {nativeEvent: TextLayoutEventData}) => {
    const {lines} = event.nativeEvent
    const width = lines.reduce((widest, line) => Math.max(widest, line.width), 0)
    dispatch({type: 'natural', text, width})
  }

  const {
    testID: _testID,
    numberOfLines: _numberOfLines,
    ellipsizeMode: _ellipsizeMode,
    onLayout: _onLayout,
    onTextLayout: _onTextLayout,
    onPress: _onPress,
    onLongPress: _onLongPress,
    accessibilityLabel: _accessibilityLabel,
    accessibilityRole: _accessibilityRole,
    accessible: _accessible,
    style,
    ...fontProps
  } = props

  return (
    <>
      <Label {...props} {...(fits ? shrinkToFit : null)} onLayout={onLayout}>
        {text}
      </Label>
      <Label
        {...fontProps}
        style={[style, styles.measuring]}
        allowFontScaling={false}
        accessible={false}
        importantForAccessibility='no-hide-descendants'
        accessibilityElementsHidden
        pointerEvents='none'
        onTextLayout={onMeasured}>
        {text}
      </Label>
    </>
  )
}
