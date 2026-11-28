export type BuiltInTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'

/** The four colours of a tone. Values are theme colour names or literal colours. */
export interface ToneSlots {
  background: string
  foreground: string
  solidBackground: string
  solidForeground: string
}
