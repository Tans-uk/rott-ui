package com.tansuk.rottui

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.ContactsContract.CommonDataKinds.Phone
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import java.util.concurrent.atomic.AtomicReference

/**
 * Opens the system's list of phone numbers and gives the text of the one the user picks. Android
 * lets the app read the picked row and no other, so no permission is needed.
 */
internal class RottContactsModule(reactContext: ReactApplicationContext) :
    NativeRottContactsSpec(reactContext), ActivityEventListener, LifecycleEventListener {

  private class Call(val promise: Promise, val requestCode: Int)

  /**
   * The call whose picker is open. Whoever takes it out settles its promise, so a promise settles
   * once. Atomic because React Native calls [invalidate] on another thread; everything else that
   * touches this field runs on the UI thread.
   */
  private val openCall = AtomicReference<Call?>(null)

  private var callCount = 0

  override fun initialize() {
    reactApplicationContext.addActivityEventListener(this)
    reactApplicationContext.addLifecycleEventListener(this)
  }

  override fun invalidate() {
    reactApplicationContext.removeActivityEventListener(this)
    reactApplicationContext.removeLifecycleEventListener(this)
    openCall.getAndSet(null)?.promise?.resolve(null)
  }

  override fun pickPhoneNumber(promise: Promise) {
    reactApplicationContext.runOnUiQueueThread { openPicker(promise) }
  }

  private fun openPicker(promise: Promise) {
    // A second press while the picker opens. The first call keeps its result.
    if (openCall.get() != null) {
      promise.resolve(null)
      return
    }

    val activity = reactApplicationContext.currentActivity
    if (activity == null) {
      promise.reject(E_CONTACTS_UNAVAILABLE, "There is no activity to open the contacts from.")
      return
    }

    // A new code for every call, so that a late result of an earlier call does not settle this one.
    val call = Call(promise, FIRST_REQUEST_CODE + callCount++ % REQUEST_CODE_COUNT)
    openCall.set(call)

    // Not asked first whether an app can open it: since Android 11 the system says no although the
    // picker opens.
    val intent = Intent(Intent.ACTION_PICK).setType(Phone.CONTENT_TYPE)
    try {
      activity.startActivityForResult(intent, call.requestCode)
    } catch (error: RuntimeException) {
      // ActivityNotFoundException: there is no contacts app. A RESULT_CANCELED still follows and
      // finds no call. SecurityException: the contacts app does not let this app in.
      if (openCall.compareAndSet(call, null)) {
        promise.reject(E_CONTACTS_UNAVAILABLE, "The contacts could not be opened.", error)
      }
    }
  }

  override fun onActivityResult(
      activity: Activity,
      requestCode: Int,
      resultCode: Int,
      data: Intent?
  ) {
    val call = openCall.get()
    if (call == null || call.requestCode != requestCode) return
    // Taken out before the row is read: onHostResume comes next and would settle it with null.
    if (!openCall.compareAndSet(call, null)) return

    if (resultCode == Activity.RESULT_OK) {
      reactApplicationContext.runOnNativeModulesQueueThread { settle(call.promise, data?.data) }
    } else {
      call.promise.resolve(null)
    }
  }

  private fun settle(promise: Promise, row: Uri?) {
    try {
      val number = row?.let(::readNumber)
      if (number != null) {
        promise.resolve(number)
      } else {
        promise.reject(E_CONTACTS_READ, "The picked entry has no number.")
      }
    } catch (error: RuntimeException) {
      promise.reject(E_CONTACTS_READ, "The picked number could not be read.", error)
    }
  }

  private fun readNumber(row: Uri): String? =
      reactApplicationContext.contentResolver
          .query(row, arrayOf(Phone.NUMBER), null, null, null)
          ?.use { if (it.moveToFirst()) it.getString(0) else null }

  /**
   * Android delivers a result before it resumes the activity. A call that is still open here gets
   * none, for example because the app was started again from the launcher.
   */
  override fun onHostResume() {
    openCall.getAndSet(null)?.promise?.resolve(null)
  }

  override fun onHostPause() = Unit

  override fun onHostDestroy() = Unit

  override fun onNewIntent(intent: Intent) = Unit

  private companion object {
    const val E_CONTACTS_UNAVAILABLE = "E_CONTACTS_UNAVAILABLE"
    const val E_CONTACTS_READ = "E_CONTACTS_READ"

    // Below 0x10000, where the codes of AndroidX begin.
    const val FIRST_REQUEST_CODE = 0x5254
    const val REQUEST_CODE_COUNT = 16
  }
}
