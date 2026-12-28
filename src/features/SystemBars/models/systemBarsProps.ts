export type SystemBarStyle = 'light' | 'dark'

export interface SystemBarsProps {
  /** The colour of the icons and buttons: light ones for a dark surface, dark ones for a light one. */
  style?: SystemBarStyle | {statusBar?: SystemBarStyle; navigationBar?: SystemBarStyle}
  /** Hides the top bar. The bottom one is never hidden. */
  hidden?: boolean | {statusBar?: boolean}
}
