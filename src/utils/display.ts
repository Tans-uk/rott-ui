import {Dimensions, PixelRatio, Platform} from 'react-native'

import {getScreenLayout} from '../layout/screenStore'
import {themeConfig} from '../providers/RottProvider'

// Read once: on every device but a Duo, sizes keep the window the app started with.
const {height, width} = Dimensions.get('window')

const DEFAULT_REFERENCE_DEVICE = {
  width: 390,
  height: 844,
}

const isValidDimension = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0

/**
 * The active reference device, read at call time so RottProvider / rott.config changes apply.
 * `themeConfig` can be undefined while modules are still initialising; an invalid field falls
 * back to the default for that field.
 */
const getReferenceDevice = () => {
  const configured = themeConfig?.referenceDevice

  return {
    width: isValidDimension(configured?.width) ? configured.width : DEFAULT_REFERENCE_DEVICE.width,
    height: isValidDimension(configured?.height)
      ? configured.height
      : DEFAULT_REFERENCE_DEVICE.height,
  }
}

/** The window that percentages refer to: live on a Duo, the one read at start elsewhere. */
const getWindow = () => {
  const {isDuo, window} = getScreenLayout()

  return isDuo ? window : {width, height}
}

/**
 * The size the scale factors compare with the reference device. On a Duo that is an ordinary
 * iPhone in every posture, so controls keep their size and styles stay right when it folds.
 */
const getScaleBase = () => (getScreenLayout().isDuo ? DEFAULT_REFERENCE_DEVICE : {width, height})

const getWidthBaseScale = () => getScaleBase().width / getReferenceDevice().width
const getHeightBaseScale = () => getScaleBase().height / getReferenceDevice().height

/**
 * referans cihazin yuzde yukseklik donusumu
 * @param heightPercentage yukseklik yuzdesi
 * @returns yuzde girilen ifadeyi **referans cihazin** bilgilerine gore doner
 */
const setHeight = (heightPercentage: number) =>
  (getReferenceDevice().height / 100) * heightPercentage

/**
 * referans cihazin yuzde genislik donusumu
 * @param widthPercentage genislik yuzdesi
 * @returns yuzde girilen ifadeyi **referans cihazin** bilgilerine gore doner
 */
const setWidth = (widthPercentage: number) => (getReferenceDevice().width / 100) * widthPercentage

/**
 * kullanilan cihazin yuzde yukseklik donusumu
 * @param heightPercentage yukseklik yuzdesi
 * @returns yuzde girilen ifadeyi **kullanilan cihazin gercek bilgilerine gore** doner
 */
const setHeightDevice = (heightPercentage: number) => (getWindow().height / 100) * heightPercentage

/**
 * kullanilan cihazin yuzde genislik donusumu
 * @param widthPercentage genislik yuzdesi
 * @returns yuzde girilen ifadeyi **kullanilan cihazin gercek bilgilerine gore** doner
 */
const setWidthDevice = (widthPercentage: number) => (getWindow().width / 100) * widthPercentage

export const normalize = (size: number, based: 'width' | 'height' = 'width') => {
  const newSize = based === 'height' ? size * getHeightBaseScale() : size * getWidthBaseScale()
  const roundedSize = PixelRatio.roundToNearestPixel(newSize)

  // TODO: react-native-keyboard-controller does not handle fractional values on iOS.
  // An issue will be opened to track it.
  return Platform.OS === 'ios' ? Math.round(roundedSize) : roundedSize
}

const px = (size: number) => {
  return normalize(size, 'width')
}

const percentage = (size: number, base: 'width' | 'height' = 'width') => {
  return base === 'width' ? setWidthDevice(size) : setHeightDevice(size)
}

const widthPixel = (size: number) => {
  return normalize(size, 'width')
}

const heightPixel = (size: number) => {
  return normalize(size, 'height')
}

const fontPixel = (size: number) => {
  return heightPixel(size)
}

const pixelSizeVertical = (size: number) => {
  return heightPixel(size)
}

const pixelSizeHorizontal = (size: number) => {
  return widthPixel(size)
}

const setMarginHorizontal = (marginPercentage: number) => {
  const marginSize = getWindow().width * (marginPercentage / 100) * getWidthBaseScale()

  return PixelRatio.roundToNearestPixel(marginSize)
}

const setMarginVertical = (marginPercentage: number) => {
  const marginSize = getWindow().width * (marginPercentage / 100) * getWidthBaseScale()
  const verticalMarginSize = marginSize * 2

  return PixelRatio.roundToNearestPixel(verticalMarginSize)
}

const setPaddingHorizontal = (paddingPercentage: number) => {
  const paddingSize = getWindow().width * (paddingPercentage / 100) * getWidthBaseScale()

  return PixelRatio.roundToNearestPixel(paddingSize)
}

const setPaddingVertical = (paddingPercentage: number) => {
  const paddingSize = getWindow().width * (paddingPercentage / 100) * getWidthBaseScale()
  const verticalPaddingSize = paddingSize * 2

  return PixelRatio.roundToNearestPixel(verticalPaddingSize)
}

export default {
  px,
  percentage,
  setHeight,
  setWidth,
  setHeightDevice,
  setWidthDevice,
  normalize,
  widthPixel,
  heightPixel,
  fontPixel,
  pixelSizeVertical,
  pixelSizeHorizontal,
  setMarginHorizontal,
  setMarginVertical,
  setPaddingHorizontal,
  setPaddingVertical,
}
