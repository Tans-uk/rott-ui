import type {ModalHandleVariant, ThemeConfig} from '../../../models/themeConfig.interface'

const DEFAULT_RADIUS = 24
const DEFAULT_HANDLE_VARIANT: ModalHandleVariant = 'strip'

interface SheetOptionProps {
  sheetRadius?: number
  handleVariant?: ModalHandleVariant
  showHandle?: boolean
  slideToClose?: boolean
  fullScreen?: boolean
}

interface ResolvedSheetOptions {
  radius: number
  handleVariant: ModalHandleVariant
  /** `invisible` keeps the handle's space (and drag area) without drawing it. */
  handle: 'none' | 'visible' | 'invisible'
  draggable: boolean
}

/** Resolves the sheet radius, handle and drag behaviour: prop, then rott.config modal, then default. */
export function resolveSheetOptions(
  props: SheetOptionProps,
  config?: ThemeConfig['modal']
): ResolvedSheetOptions {
  const handleVariant = props.handleVariant ?? config?.handleVariant ?? DEFAULT_HANDLE_VARIANT

  if (props.fullScreen) {
    // handleVariant is returned for a stable shape but unused here (handle is 'none').
    return {radius: 0, handleVariant, handle: 'none', draggable: false}
  }

  const radius = props.sheetRadius ?? config?.sheetRadius ?? DEFAULT_RADIUS
  const draggable = !!props.slideToClose
  const showHandle = props.showHandle ?? draggable
  const handle = showHandle ? 'visible' : draggable ? 'invisible' : 'none'

  return {radius, handleVariant, handle, draggable}
}
