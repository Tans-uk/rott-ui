import type {BuiltInTone, ToneSlots} from '../models/tone.type'

/** Literal colours matching the tone palette keys; used where a name cannot be resolved. */
export const toneFallbacks: Record<BuiltInTone, ToneSlots> = {
  neutral: {
    background: '#F3EEE7',
    foreground: '#1F1915',
    solidBackground: '#A2968A',
    solidForeground: '#1F1915',
  },
  primary: {
    background: '#F8E2D4',
    foreground: '#7A2C05',
    solidBackground: '#A33C08',
    solidForeground: '#FFFFFF',
  },
  success: {
    background: '#D1FAE5',
    foreground: '#065F46',
    solidBackground: '#047857',
    solidForeground: '#FFFFFF',
  },
  warning: {
    background: '#FDF1BF',
    foreground: '#634A00',
    solidBackground: '#856300',
    solidForeground: '#FFFFFF',
  },
  danger: {
    background: '#FFE3E7',
    foreground: '#97122B',
    solidBackground: '#B8142F',
    solidForeground: '#FFFFFF',
  },
  info: {
    background: '#DBEAFE',
    foreground: '#1E40AF',
    solidBackground: '#1D4ED8',
    solidForeground: '#FFFFFF',
  },
}
