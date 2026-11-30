import {
  AlertDialog,
  alertDialogRef,
  type AlertDialogButtonProps,
  type AlertDialogModel,
} from '../index'

/*
 * The result type of show() follows the buttons form. `yarn typecheck` compiles this file, so a
 * wrong overload fails the type gate; the runtime part checks the closed value each form gets
 * without a provider.
 */

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
const assertType = <T extends true>(_proof?: T) => {}

const ok: AlertDialogButtonProps = {text: 'COMMON.OK'}
const cancel: AlertDialogButtonProps = {text: 'COMMON.CANCEL'}

describe('AlertDialog.show result type', () => {
  let saved: unknown

  beforeAll(() => {
    saved = alertDialogRef.current
    ;(alertDialogRef as {current: unknown}).current = null
  })

  afterAll(() => {
    ;(alertDialogRef as {current: unknown}).current = saved
  })

  it('an array literal gives number | undefined', async () => {
    const result = AlertDialog.show({buttons: [ok, null, cancel]})
    assertType<Equal<typeof result, Promise<number | undefined>>>()

    await expect(result).resolves.toBeUndefined()
  })

  it('the object form or no buttons gives boolean', async () => {
    const object = AlertDialog.show({buttons: {cancelButton: cancel, confirmButton: ok}})
    const none = AlertDialog.show({title: 'x'})
    const maybeObject = AlertDialog.show({
      buttons: Math.random() > 2 ? {confirmButton: ok} : undefined,
    })
    assertType<Equal<typeof object, Promise<boolean>>>()
    assertType<Equal<typeof none, Promise<boolean>>>()
    assertType<Equal<typeof maybeObject, Promise<boolean>>>()

    await expect(object).resolves.toBe(false)
    await expect(none).resolves.toBe(false)
    await expect(maybeObject).resolves.toBe(false)
  })

  it('a form the compiler cannot narrow gives the whole union', async () => {
    const model: AlertDialogModel = {buttons: [ok]}
    const widened = AlertDialog.show(model)
    const maybeArray = AlertDialog.show({buttons: Math.random() < 2 ? [ok] : undefined})
    assertType<Equal<typeof widened, Promise<boolean | number | undefined>>>()
    assertType<Equal<typeof maybeArray, Promise<boolean | number | undefined>>>()

    // @ts-expect-error: an array at runtime does not resolve a boolean.
    const asBoolean: Promise<boolean> = AlertDialog.show(model)

    await expect(widened).resolves.toBeUndefined()
    await expect(maybeArray).resolves.toBeUndefined()
    await expect(asBoolean).resolves.toBeUndefined()
  })
})
