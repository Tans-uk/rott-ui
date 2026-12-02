import type {ThemeConfig} from '../models/themeConfig.interface'

type ModalConfig = NonNullable<ThemeConfig['modal']>

/** Layers modal config per field; a later layer's defined value wins, undefined never overrides. */
export function mergeModal(
  base: ModalConfig | undefined,
  override: ModalConfig | undefined
): ModalConfig {
  const result: ModalConfig = {...base}
  if (override?.sheetRadius !== undefined) {
    result.sheetRadius = override.sheetRadius
  }
  if (override?.handleVariant !== undefined) {
    result.handleVariant = override.handleVariant
  }

  return result
}
