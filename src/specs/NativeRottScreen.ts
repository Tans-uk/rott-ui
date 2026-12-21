import {TurboModuleRegistry, type TurboModule} from 'react-native'

import type {EventEmitter} from 'react-native/Libraries/Types/CodegenTypes'

// Codegen reads this file, so its types stay within what codegen supports: a union of string
// literals becomes a string here, and src/layout/screenStore.ts narrows it.

type NativeFold = {
  x: number
  y: number
  width: number
  height: number
  /** True while the phone is half open. */
  active: boolean
}

export type NativeState = {
  isDuo: boolean
  /** 'left', 'right' or null. */
  sideBarEdge: string | null
  statusReserve: number
  statusReserveBottom: number
  fold: NativeFold | null
}

export interface Spec extends TurboModule {
  /** The current state, or null where the system reports none. */
  getState(): NativeState | null
  readonly onScreenChange: EventEmitter<NativeState>
}

// get, not getEnforcing: the module is missing on Android, in Jest and in an app that was not
// rebuilt.
export default TurboModuleRegistry.get<Spec>('RottScreen')
