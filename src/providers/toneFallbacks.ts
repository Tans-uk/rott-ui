import type {BuiltInTone, ToneSlots} from '../models/tone.type'

/** Literal colours matching the tone palette keys; used where a name cannot be resolved. */
export const toneFallbacks: Record<BuiltInTone, ToneSlots> = {
  neutral: {
    background: '#EAEFF0',
    foreground: '#223F46',
    solidBackground: '#A1ADAF',
    solidForeground: '#223F46',
  },
  primary: {
    background: '#D6F4FA',
    foreground: '#035E73',
    solidBackground: '#04748C',
    solidForeground: '#FFFFFF',
  },
  success: {
    background: '#D1FAE5',
    foreground: '#065F46',
    solidBackground: '#047857',
    solidForeground: '#FFFFFF',
  },
  warning: {
    background: '#FEF3C7',
    foreground: '#92400E',
    solidBackground: '#B45309',
    solidForeground: '#FFFFFF',
  },
  danger: {
    background: '#FEE2E2',
    foreground: '#991B1B',
    solidBackground: '#B91C1C',
    solidForeground: '#FFFFFF',
  },
  info: {
    background: '#DBEAFE',
    foreground: '#1E40AF',
    solidBackground: '#1D4ED8',
    solidForeground: '#FFFFFF',
  },
}
