import {TurboModuleRegistry, type TurboModule} from 'react-native'

// Codegen reads this file. Its class and protocol are called NativeRottContactsSpec, after the name
// of the file.

export interface Spec extends TurboModule {
  /** The picked number as the address book has it, or null when nothing was picked. */
  pickPhoneNumber(): Promise<string | null>
}

// get, not getEnforcing: the module is missing in Jest and in an app that was not rebuilt.
export default TurboModuleRegistry.get<Spec>('RottContacts')
