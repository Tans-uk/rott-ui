import type {ActionModel} from './actionModel'

/** What the library's own menus may pass as well. Not exported from the package. */
export interface InternalActionModel extends ActionModel {
  /**
   * The action is called with the press event of its row. Only for the side bar's "More", whose
   * items take one; an app's action is called without arguments.
   */
  takesPressEvent?: boolean
}
