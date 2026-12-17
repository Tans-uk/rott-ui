/**
 * The four coats. Each sets the colours of the table in the spec; every other colour of the library
 * stays as it is. This file and the drawings in src/art are the only places with colour values.
 */
export type CoatName = 'Rottweiler' | 'Weimaraner' | 'Golden' | 'Husky';

export const coatNames: CoatName[] = [
  'Rottweiler',
  'Weimaraner',
  'Golden',
  'Husky',
];

type CoatTable = {
  'grey-900': string;
  'grey-800': string;
  secondary: string;
  primary: string;
  'primary-100': string;
  'primary-800': string;
};

const table: Record<CoatName, CoatTable> = {
  Rottweiler: {
    'grey-900': '#1F1915',
    'grey-800': '#33291F',
    secondary: '#EBA75E',
    primary: '#A33C08',
    'primary-100': '#F8E2D4',
    'primary-800': '#7A2C05',
  },
  Weimaraner: {
    'grey-900': '#4A4A55',
    'grey-800': '#505059',
    secondary: '#C9C3CF',
    primary: '#5B4B8A',
    'primary-100': '#E6E1F2',
    'primary-800': '#453873',
  },
  Golden: {
    'grey-900': '#7A4A12',
    'grey-800': '#834F14',
    secondary: '#FFD58A',
    primary: '#9A5B00',
    'primary-100': '#FFF0D2',
    'primary-800': '#734300',
  },
  Husky: {
    'grey-900': '#26323D',
    'grey-800': '#334350',
    secondary: '#DCE6EC',
    primary: '#1F6A8C',
    'primary-100': '#DDEFF7',
    'primary-800': '#154E68',
  },
};

/** The library's neutral-alpha steps, laid over the coat's grey-900 instead of the default one. */
const alphas: [string, number][] = [
  ['neutral-alpha-900', 0.9],
  ['neutral-alpha-700', 0.75],
  ['neutral-alpha-400', 0.4],
  ['neutral-alpha-300', 0.3],
  ['neutral-alpha-200', 0.15],
  ['neutral-alpha-100', 0.1],
];

const channels = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);

  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** A tone slot a coat changes; the library's tone takes the rest. */
type CoatTones = Record<string, { solidBackground?: string }>;

/**
 * The neutral solid tone puts grey-900 text on grey-200, which the coats leave as it is. Where the
 * coat's grey-900 is too light for it, the coat gives the tone a lighter background of its own.
 */
const tones: Record<CoatName, CoatTones> = {
  Rottweiler: {},
  Weimaraner: { neutral: { solidBackground: '#C9C9D1' } },
  Golden: { neutral: { solidBackground: '#E6D5BB' } },
  Husky: {},
};

/** The tone slots a coat changes, for RottProvider's `tones`. */
export function coatTones(name: CoatName): CoatTones {
  return tones[name];
}

/**
 * The app's own tone, the same in every coat: the coat's markings, `grey-900` text on `secondary`.
 * The dog's brows on the home screen are Badges in it. Its slots are theme names, so it follows
 * the coat; the Theme tab lists only the library's six tones.
 */
export const appTones = {
  markings: {
    background: 'secondary',
    foreground: 'grey-900',
    solidBackground: 'secondary',
    solidForeground: 'grey-900',
  },
};

/** Every colour a coat sets, by theme name, in the order the spec lists them. */
export function coatColors(name: CoatName): Record<string, string> {
  const coat = table[name];
  const [r, g, b] = channels(coat['grey-900']);

  return {
    ...coat,
    'primary-700': coat.primary,
    ...Object.fromEntries(
      alphas.map(([key, alpha]) => [key, `rgba(${r}, ${g}, ${b}, ${alpha})`]),
    ),
  };
}
