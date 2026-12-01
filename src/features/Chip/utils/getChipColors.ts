import {defaultThemeConfig, themeConfig} from '../../../providers'
import type {TThemeTone} from '../../../theme/theme'
import {resolveTone, resolveToneAccent} from '../../../utils/resolveTone'
import type {ChipAppearance} from '../models'

export interface ChipColors {
  background: string
  border: string
  text: string
}

// Falls back to the library default when the app's theme lacks the colour.
const color = (name: 'white' | 'neutral-alpha-200' | 'grey-900'): string =>
  (themeConfig.colors as Record<string, string>)[name] ?? defaultThemeConfig.colors[name]

/** Resolves the background, border and text colours of a chip at render time. */
export function getChipColors({
  appearance,
  tone,
  selected,
}: {
  appearance: ChipAppearance
  tone: TThemeTone
  selected: boolean
}): ChipColors {
  if (!selected) {
    return {
      background: color('white'),
      border: color('neutral-alpha-200'),
      text: color('grey-900'),
    }
  }
  if (appearance === 'solid') {
    const solid = resolveTone(tone, 'solid')

    return {background: solid.background, border: solid.background, text: solid.foreground}
  }
  const soft = resolveTone(tone)

  return {
    background: soft.background,
    border: appearance === 'outline' ? resolveToneAccent(tone) : soft.background,
    text: soft.foreground,
  }
}
