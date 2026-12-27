import NativeRottContacts from '../../../specs/NativeRottContacts'
import {warnOnce} from '../../../utils/warnOnce'

/**
 * Opens the phone's own contact picker. Gives the number the user picked, as the address book has
 * it, or null when nothing was picked. Rejects when the picker cannot open or the number cannot be
 * read.
 */
export const pickPhoneNumber = async (): Promise<string | null> => {
  if (!NativeRottContacts) {
    warnOnce(
      'Input',
      'the contacts button of the phone field needs native code that this build of the app does ' +
        'not have; run pod install and rebuild the app.'
    )
    throw new Error('The native module RottContacts is missing.')
  }

  return NativeRottContacts.pickPhoneNumber()
}
