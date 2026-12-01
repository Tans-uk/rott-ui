import {defaultThemeConfig, themeConfig} from '../../../providers'
import type {TThemeTone} from '../../../theme/theme'
import {resolveTone, resolveToneAccent} from '../../../utils/resolveTone'
import type {TabWidgetAppearance} from '../models'

export interface SegmentColors {
  track: string
  indicator: string
  indicatorBorder?: string
  selectedText: string
  unselectedText: string
}

// Falls back to the library default when the app's theme lacks the colour.
const color = (name: 'white' | 'grey-100' | 'neutral-alpha-700'): string =>
  (themeConfig.colors as Record<string, string>)[name] ?? defaultThemeConfig.colors[name]

/** Resolves the track, indicator and label colours of the segmented bar at render time. */
export function getSegmentColors({
  appearance,
  tone,
  backgroundColor,
}: {
  appearance: TabWidgetAppearance
  tone: TThemeTone
  backgroundColor?: string
}): SegmentColors {
  const track = backgroundColor ?? color('grey-100')
  const unselectedText = color('neutral-alpha-700')

  if (appearance === 'solid') {
    const solid = resolveTone(tone, 'solid')

    return {track, indicator: solid.background, selectedText: solid.foreground, unselectedText}
  }
  const soft = resolveTone(tone)
  if (appearance === 'soft') {
    // The neutral soft background equals the track, so it would make the indicator invisible.
    const indicator =
      tone === 'neutral' ? resolveTone('neutral', 'solid').background : soft.background

    return {track, indicator, selectedText: soft.foreground, unselectedText}
  }

  return {
    track,
    indicator: color('white'),
    indicatorBorder: tone === 'neutral' ? undefined : resolveToneAccent(tone),
    selectedText: soft.foreground,
    unselectedText,
  }
}
