import type {ThemeConfig} from '../models/themeConfig.interface'

declare const __DEV__: boolean

export let userConfig: Partial<ThemeConfig> = {}
export let userConfigResolved = false
try {
  userConfig = require('rott.config').config as Partial<ThemeConfig>
  userConfigResolved = true
} catch {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn(
      "[rott-ui] 'rott.config' could not be resolved at runtime; using the default theme. " +
        'If you use a custom rott.config.ts, ensure runtime resolution is configured ' +
        '(Metro resolveRequest under Expo — see the rott.config docs). ' +
        'If you are not using a custom config, you can ignore this warning.'
    )
  }
  userConfig = {}
}
