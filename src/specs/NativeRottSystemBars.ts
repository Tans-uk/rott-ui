import {TurboModuleRegistry, type TurboModule} from 'react-native'

// Codegen reads this file. Its class is called NativeRottSystemBarsSpec, after the name of the file.

export interface Spec extends TurboModule {
  /** The buttons of Android's navigation bar: 'light', 'dark', or 'default' for the system's own. */
  setNavigationBarStyle(style: string): void
}

// get, not getEnforcing: the module is missing on iOS, in Jest and in an app that was not rebuilt.
export default TurboModuleRegistry.get<Spec>('RottSystemBars')
