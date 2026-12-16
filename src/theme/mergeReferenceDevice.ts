import type {ThemeConfig} from '../models/themeConfig.interface'

type ReferenceDevice = ThemeConfig['referenceDevice']

const DEFAULT_REFERENCE_DEVICE: ReferenceDevice = {width: 390, height: 844}

const isValidDimension = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0

/**
 * Layers the reference device per field; a later layer's valid value wins. Undefined and invalid
 * values (not a finite number > 0) never override, and an invalid base field falls back to 390x844.
 */
export function mergeReferenceDevice(
  base: Partial<ReferenceDevice> | undefined,
  override: Partial<ReferenceDevice> | undefined
): ReferenceDevice {
  const pick = (field: keyof ReferenceDevice) =>
    isValidDimension(override?.[field])
      ? override![field]!
      : isValidDimension(base?.[field])
        ? base![field]!
        : DEFAULT_REFERENCE_DEVICE[field]

  return {width: pick('width'), height: pick('height')}
}
