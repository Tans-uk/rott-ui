import React, {useState, type FC} from 'react'

import '../../../utils/stringExtensions'

import {useRottContext} from '../../../hooks/useRottContext'
import type {Variant} from '../../../models'
import {colorFromVariant, display} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import {Icon} from '../../Icon'
import {Image} from '../../Image'
import {Item} from '../../Item'
import {Label} from '../../Label'
import type {AvatarProps} from '../models'
import {avatarSizeNormalizer} from '../utils'

/**
 * Avatar - round photo, initials or icon placeholder for a person
 *
 * @param source Photo; on failure the initials (or icon) are shown, a new source is tried again
 * @param name Person name; its initials are used without a photo
 * @param size Preset or diameter in design pixels (default `md`)
 * @param tone Theme tone for the soft colours (default `primary`)
 * @param icon Placeholder icon without photo and name (default `user`)
 * @param backgroundColor / color / borderWidth / borderColor Shared props, they win over the tone
 *
 * @returns The rendered avatar
 */
export const Avatar: FC<AvatarProps> = ({
  name,
  source,
  size,
  tone = 'primary',
  icon = 'user',
  testID,
  accessibilityLabel,
  backgroundColor,
  color,
  heightNormalizeBased: _heightNormalizeBased,
  ...props
}) => {
  const {language} = useRottContext()
  const [failedKeys, setFailedKeys] = useState<ReadonlySet<unknown>>(new Set())

  // A {uri} source is keyed by its uri so an inline object that is re-created every render
  // keeps its failure; any other source is keyed by its own value.
  const sourceKey =
    typeof source === 'object' && source !== null && !Array.isArray(source) && 'uri' in source
      ? source.uri
      : source
  const photoFailed = source !== undefined && failedKeys.has(sourceKey)
  // A {uri} object without a usable uri has no photo to try.
  const hasBlankUri =
    typeof source === 'object' &&
    source !== null &&
    !Array.isArray(source) &&
    'uri' in source &&
    (typeof source.uri !== 'string' || source.uri.trim() === '')

  const diameter = avatarSizeNormalizer(size)
  const glyph = Math.round(diameter * 0.4)
  const {background, foreground} = resolveTone(tone, 'soft')
  // The tone's foreground is already a concrete colour; only `color` needs resolving. It may be a
  // theme colour name or a colour literal, which colorFromVariant returns unchanged.
  const glyphColor = color ? colorFromVariant(color as Variant) : foreground
  const hasName = typeof name === 'string' && !name.isEmpty()
  // A name without letters (only emoji or digits) has no initials; the icon shows instead.
  const initials = (hasName && name.toInitials(language.name)) || undefined
  const showPhoto = source !== undefined && source !== null && !hasBlankUri && !photoFailed

  return (
    <Item
      {...props}
      testID={testID}
      accessible
      accessibilityRole='image'
      accessibilityLabel={accessibilityLabel ?? (hasName ? name : undefined)}
      width={diameter}
      height={diameter}
      borderRadius={display.normalize(diameter) / 2}
      backgroundColor={backgroundColor ?? background}
      alignItemsCenter
      justifyContentCenter
      overflowHidden>
      {showPhoto ? (
        <Image
          testID='avatar-image-test-id'
          source={source}
          resizeMode='cover'
          width={diameter}
          height={diameter}
          onError={() => setFailedKeys((prev) => new Set(prev).add(sourceKey))}
        />
      ) : initials !== undefined ? (
        <Label
          testID='avatar-initials-test-id'
          flex={0}
          fontSize={display.normalize(glyph)}
          allowFontScaling={false}
          fontFamily='bold'
          color={glyphColor}
          numberOfLines={1}>
          {initials}
        </Label>
      ) : (
        <Icon
          testID='avatar-icon-test-id'
          name={icon}
          width={glyph}
          height={glyph}
          color={glyphColor}
          accessible={false}
          importantForAccessibility='no-hide-descendants'
          accessibilityElementsHidden
        />
      )}
    </Item>
  )
}
